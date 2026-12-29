// UIKit property assignments and calls → property drafts.
import type { SpecField, SpecState } from '../../../shared/spec';
import { type PropDraft } from './props';
import { argValue, parseArgs, type SwiftSource } from './swiftSource';
import { opacityValue, swiftColor, swiftDimension, swiftFont, type ValueResult } from './swiftValues';
import { fontDrafts } from './swiftui';
import type { TokenLookup } from './tokenLookup';

interface Match {
  readonly offset: number;
  readonly raw: string;
  /** Capture groups read from the original text. */
  readonly groups: readonly string[];
}

type Rule = {
  readonly re: RegExp;
  readonly build: (m: Match, lookup: TokenLookup, line: number) => PropDraft[];
};

const UI_STATES: Readonly<Record<string, SpecState>> = {
  normal: 'default',
  highlighted: 'pressed',
  disabled: 'disabled',
  selected: 'selected',
  focused: 'focused',
};

function draft(field: SpecField, r: ValueResult, raw: string, line: number, state?: SpecState): PropDraft {
  return {
    field,
    raw,
    line,
    ...(r.value ? { value: r.value } : {}),
    ...(r.tokenRef ? { tokenRef: r.tokenRef } : {}),
    ...(state && state !== 'default' ? { state } : {}),
  };
}

const dim =
  (field: SpecField) =>
  (m: Match, lookup: TokenLookup, line: number): PropDraft[] => [draft(field, swiftDimension(m.groups[0], lookup), m.raw, line)];

const color =
  (field: SpecField) =>
  (m: Match, lookup: TokenLookup, line: number): PropDraft[] => [draft(field, swiftColor(m.groups[0], lookup), m.raw, line)];

function anchor(m: Match, lookup: TokenLookup, line: number): PropDraft[] {
  const [axis, relation, value] = m.groups;
  if (axis === 'width' && relation !== 'equalToConstant') return [];
  const field: SpecField = axis === 'width' ? 'width' : relation === 'equalToConstant' ? 'height' : 'min-height';
  return [draft(field, swiftDimension(value, lookup), m.raw, line)];
}

function insets(m: Match, lookup: TokenLookup, line: number): PropDraft[] {
  const args = parseArgs(m.groups[0]);
  const x = argValue(args, 'left') ?? argValue(args, 'leading');
  const y = argValue(args, 'top');
  return [
    ...(x !== undefined ? [draft('padding-x', swiftDimension(x, lookup), m.raw, line)] : []),
    ...(y !== undefined ? [draft('padding-y', swiftDimension(y, lookup), m.raw, line)] : []),
  ];
}

function titleColor(m: Match, lookup: TokenLookup, line: number): PropDraft[] {
  const state = UI_STATES[m.groups[1]];
  return state ? [draft('foreground', swiftColor(m.groups[0], lookup), m.raw, line, state)] : [];
}

function alpha(m: Match, _lookup: TokenLookup, line: number): PropDraft[] {
  const v = opacityValue(m.groups[0]);
  return v ? [{ field: 'opacity', raw: m.raw, line, value: v }] : [];
}

const VALUE = '([^\\n;]+)';

/** Order matters only for readability; every rule runs over the body. */
const RULES: readonly Rule[] = [
  { re: new RegExp(`\\blayer\\.cornerRadius\\s*=\\s*${VALUE}`, 'g'), build: dim('radius') },
  { re: new RegExp(`\\blayer\\.borderWidth\\s*=\\s*${VALUE}`, 'g'), build: dim('border-width') },
  { re: new RegExp(`\\blayer\\.borderColor\\s*=\\s*${VALUE}`, 'g'), build: color('border-color') },
  { re: new RegExp(`(?:\\bbaseB|\\bb)ackgroundColor\\s*=\\s*${VALUE}`, 'g'), build: color('background') },
  { re: new RegExp(`(?:\\btextColor|\\bbaseForegroundColor)\\s*=\\s*${VALUE}`, 'g'), build: color('foreground') },
  {
    re: /\b(height|width)Anchor\.constraint\(\s*(equalToConstant|greaterThanOrEqualToConstant)\s*:\s*([^)]+)\)/g,
    build: anchor,
  },
  { re: /\bsetTitleColor\(\s*(.+?)\s*,\s*for\s*:\s*\.(\w+)\s*\)/g, build: titleColor },
  { re: new RegExp(`(?<![\\w.])(?:self\\.)?alpha\\s*=\\s*${VALUE}`, 'g'), build: alpha },
  { re: /\b(?:contentEdgeInsets|contentInsets)\s*=\s*(?:UIEdgeInsets|NSDirectionalEdgeInsets)\(([^)]*)\)/g, build: insets },
];

function fontRule(src: SwiftSource, lookup: TokenLookup): PropDraft[] {
  const re = new RegExp(`\\bfont\\s*=\\s*${VALUE}`, 'g');
  const out: PropDraft[] = [];
  const body = src.code.slice(0, src.end);
  re.lastIndex = src.start;
  for (let m = re.exec(body); m; m = re.exec(body)) {
    const valueStart = m.index + m[0].length - m[1].length;
    const value = src.text.slice(valueStart, valueStart + m[1].trimEnd().length).trim();
    const raw = src.text.slice(m.index, m.index + m[0].trimEnd().length).trim();
    out.push(...fontDrafts(swiftFont(value, lookup), raw, src.lineAt(m.index)));
  }
  return out;
}

function groupsFromOriginal(src: SwiftSource, m: RegExpExecArray): string[] {
  const full = src.text.slice(m.index, m.index + m[0].length);
  // Groups are located in the blanked match and read back from the same offsets in the original text.
  let cursor = 0;
  return m.slice(1).map((g) => {
    const at = m[0].indexOf(g, cursor);
    cursor = at + g.length;
    const lead = g.length - g.trimStart().length;
    return full.slice(at + lead, at + lead + g.trim().length);
  });
}

function runRule(src: SwiftSource, rule: Rule, lookup: TokenLookup): Array<{ offset: number; drafts: PropDraft[] }> {
  const re = new RegExp(rule.re.source, rule.re.flags);
  const body = src.code.slice(0, src.end);
  re.lastIndex = src.start;
  const out: Array<{ offset: number; drafts: PropDraft[] }> = [];
  for (let m = re.exec(body); m; m = re.exec(body)) {
    const match: Match = { offset: m.index, raw: src.text.slice(m.index, m.index + m[0].trimEnd().length).trim(), groups: groupsFromOriginal(src, m) };
    out.push({ offset: m.index, drafts: rule.build(match, lookup, src.lineAt(m.index)) });
  }
  return out;
}

/** UIKit drafts in source order. Strings are blanked in `src.code`, so values are read from `src.text`. */
export function uiKitDrafts(src: SwiftSource, lookup: TokenLookup): PropDraft[] {
  const found = RULES.flatMap((rule) => runRule(src, rule, lookup));
  const ordered = [...found].sort((a, b) => a.offset - b.offset).flatMap((f) => f.drafts);
  return [...ordered, ...fontRule(src, lookup)];
}
