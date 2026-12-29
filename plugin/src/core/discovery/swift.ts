import type { DiscoveredComponent, SourceFile, Stack } from '../../shared/types';
import { normalizeComponentName } from './group';
import { blankSwiftNoise } from './swiftLexer';
import { createLineLookup, findMatchingBrace, unique } from './text';

const DECL_RE = /\b(struct|class)\s+([A-Z]\w*)\s*(?:<[^>{]*(?:<[^>{]*>[^>{]*)*>)?\s*:\s*([^{]*)\{/g;
const UIKIT_BASES: ReadonlySet<string> = new Set([
  'UIView',
  'UIControl',
  'UIButton',
  'UILabel',
  'UITextField',
  'UITextView',
  'UITableViewCell',
  'UICollectionViewCell',
  'UISwitch',
  'UISlider',
  'UIImageView',
  'UIStackView',
]);
const VARIANT_ENUM_NAMES = 'Style|Variant|Size|Kind|Appearance|State|Tone|Intent';
const NESTED_ENUM_RE = new RegExp(`\\benum\\s+(${VARIANT_ENUM_NAMES})\\b[^{]*\\{`, 'g');
const SKIPPED_MEMBERS: ReadonlySet<string> = new Set(['init', 'custom', 'system']);

interface Match {
  readonly index: number;
  readonly ref: string;
}

interface SwiftContext {
  readonly src: string;
  readonly code: string;
}

function classifyDecl(kind: string, conformances: string): Stack | null {
  const list = conformances
    .split(/\bwhere\b/)[0]
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (kind === 'struct') return list.some((s) => s === 'View' || s === 'SwiftUI.View') ? 'swiftui' : null;
  const base = list[0] ?? '';
  if (/Controller$/.test(base)) return null;
  return UIKIT_BASES.has(base) || /^[A-Z]\w*View$/.test(base) ? 'uikit' : null;
}

function enumCases(code: string, braceIdx: number): string[] {
  let body = code.slice(braceIdx + 1, findMatchingBrace(code, braceIdx));
  let previous = '';
  while (previous !== body) {
    previous = body;
    body = body.replace(/\([^()]*\)/g, '');
  }
  const names: string[] = [];
  for (const m of body.matchAll(/\bcase\s+([^\n;{}]+)/g)) {
    for (const part of m[1].split(',')) {
      const ident = /^\s*([A-Za-z_]\w*)/.exec(part);
      if (ident) names.push(ident[1]);
    }
  }
  return names;
}

function enumHints(code: string, re: RegExp, keyGroup: number): string[] {
  const hints: string[] = [];
  for (const m of code.matchAll(re)) {
    const key = m[keyGroup].toLowerCase();
    const braceIdx = (m.index ?? 0) + m[0].length - 1;
    hints.push(...enumCases(code, braceIdx).map((c) => `${key}=${c}`));
  }
  return hints;
}

function regexRefs(code: string, re: RegExp, build: (m: RegExpMatchArray) => string | null): Match[] {
  const out: Match[] = [];
  for (const m of code.matchAll(re)) {
    const ref = build(m);
    if (ref) out.push({ index: m.index ?? 0, ref });
  }
  return out;
}

function stringRefs(ctx: SwiftContext, body: string, offset: number): Match[] {
  const read = (m: RegExpMatchArray): string => {
    const start = offset + (m.index ?? 0) + m[0].length - 1 - m[1].length;
    return ctx.src.slice(start, start + m[1].length);
  };
  return [
    ...regexRefs(body, /\bColor\(\s*"([^"\n]*)"/g, (m) => `Color("${read(m)}")`),
    ...regexRefs(body, /\bUIColor\(\s*named:\s*"([^"\n]*)"/g, (m) => `UIColor(named: "${read(m)}")`),
  ];
}

function tokenRefs(ctx: SwiftContext, start: number, end: number): string[] {
  const body = ctx.code.slice(start, end);
  const member = (prefix: string, name: string): string | null =>
    SKIPPED_MEMBERS.has(name) ? null : `${prefix}.${name}`;
  const matches = [
    ...regexRefs(body, /\b(Color|UIColor)\.([a-z]\w*)/g, (m) => member(m[1], m[2])),
    ...regexRefs(
      body,
      /\.(?:foregroundColor|foregroundStyle|background|tint|fill|stroke|accentColor|border)\(\s*\.([a-z]\w*)/g,
      (m) => (/Material$/.test(m[1]) ? null : `Color.${m[1]}`),
    ),
    ...regexRefs(body, /\.font\(\s*\.([a-z]\w*)/g, (m) => `Font.${m[1]}`),
    ...regexRefs(
      body,
      /\b(Spacing|Space|Radius|Radii|CornerRadius|Sizing|Typography|Font|AppFont|Fonts|Theme|Tokens)\.([a-z]\w*)/g,
      (m) => member(m[1], m[2]),
    ),
    ...stringRefs(ctx, body, start),
  ];
  return unique([...matches].sort((a, b) => a.index - b.index).map((m) => m.ref));
}

function outsideEnumHints(code: string, name: string): string[] {
  const re = new RegExp(`\\benum\\s+${name}(${VARIANT_ENUM_NAMES})\\b[^{]*\\{`, 'g');
  return enumHints(code, re, 1);
}

/** Finds SwiftUI views and UIKit view subclasses in a Swift file. Never throws. */
export function discoverSwiftComponents(file: SourceFile): DiscoveredComponent[] {
  const ctx: SwiftContext = { src: file.content, code: blankSwiftNoise(file.content) };
  const lineAt = createLineLookup(ctx.code);
  const out: DiscoveredComponent[] = [];
  for (const m of ctx.code.matchAll(DECL_RE)) {
    const stack = classifyDecl(m[1], m[3]);
    if (!stack) continue;
    const name = m[2];
    const braceIdx = (m.index ?? 0) + m[0].length - 1;
    const end = findMatchingBrace(ctx.code, braceIdx);
    const body = ctx.code.slice(braceIdx, end + 1);
    out.push({
      name,
      key: normalizeComponentName(name),
      platform: 'ios',
      stack,
      file: file.path,
      line: lineAt(m.index ?? 0),
      variantHints: unique([...enumHints(body, NESTED_ENUM_RE, 1), ...outsideEnumHints(ctx.code, name)]),
      tokenRefs: tokenRefs(ctx, braceIdx, end + 1),
    });
  }
  return out;
}
