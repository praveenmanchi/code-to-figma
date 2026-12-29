// Android `res/values*/*.xml` resource reader: colors, dimens, typed items and styles.
import type { CodeToken, ResolvedValue, SourceFile, TokenKind, TokenSourceFormat } from '../../shared/types';
import { parseAndroidColor } from '../units/color';
import { parseDimension } from '../units/dimension';
import { aliasValue, colorValue, numberValue, stringValue } from './common';
import { parseXml, type XmlElement } from './xml';

const FRAMEWORK_COLORS: Readonly<Record<string, string>> = {
  '@android:color/white': '#FFFFFFFF',
  '@android:color/black': '#FF000000',
  '@android:color/transparent': '#00000000',
};

const REF_RE = /^@(?:\+)?(color|dimen)\/([\w.]+)$/;

/** Resource qualifiers from the `values-…` folder in a path, e.g. `values-night-v31` → ["night", "v31"]. */
export function androidQualifiers(path: string): string[] {
  const folder = path.split('/').find((seg) => /^values(-|$)/.test(seg));
  if (!folder) return [];
  return folder.split('-').slice(1).filter((q) => q !== '');
}

function isRef(raw: string): boolean {
  return raw.startsWith('@');
}

function colorFromRaw(raw: string): ResolvedValue | undefined {
  if (isRef(raw)) return aliasValue(raw);
  const c = parseAndroidColor(raw);
  return c ? colorValue(c) : undefined;
}

function dimenFromRaw(raw: string, format: string | undefined): ResolvedValue | undefined {
  if (isRef(raw)) return aliasValue(raw);
  const d = parseDimension(raw, format === 'float' ? 'none' : 'px');
  if (!d) return undefined;
  if (d.unit !== 'none' && format === 'float') return undefined;
  return numberValue(d.value, d.unit);
}

function resourceType(el: XmlElement): 'color' | 'dimen' | 'style' | null {
  if (el.name === 'color' || el.name === 'dimen' || el.name === 'style') return el.name;
  if (el.name === 'item' && (el.attrs.type === 'color' || el.attrs.type === 'dimen')) return el.attrs.type;
  return null;
}

interface Built {
  readonly kind: TokenKind;
  readonly source: TokenSourceFormat;
  readonly rawValue: string;
  readonly value?: ResolvedValue;
}

function implicitParent(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : '';
}

function buildEntry(type: 'color' | 'dimen' | 'style', el: XmlElement): Built {
  if (type === 'style') {
    const parent = el.attrs.parent ?? implicitParent(el.attrs.name);
    return { kind: 'other', source: 'android-styles', rawValue: parent, value: parent ? stringValue(parent) : undefined };
  }
  if (type === 'color') return { kind: 'color', source: 'android-colors', rawValue: el.text, value: colorFromRaw(el.text) };
  return { kind: 'dimension', source: 'android-dimens', rawValue: el.text, value: dimenFromRaw(el.text, el.attrs.format) };
}

/** Parse an Android values resource file into tokens. Never throws; non-`<resources>` files yield []. */
export function parseAndroidValues(file: SourceFile): CodeToken[] {
  const root = parseXml(file.content);
  if (!root || root.name !== 'resources') return [];
  const qualifiers = androidQualifiers(file.path);
  const tokens: CodeToken[] = [];
  for (const el of root.children) {
    const type = resourceType(el);
    const name = el.attrs.name;
    if (!type || !name) continue;
    const built = buildEntry(type, el);
    tokens.push({ name, platform: 'android', file: file.path, line: el.line, qualifiers, ...built });
  }
  return tokens;
}

function sameQualifiers(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((q, i) => q === b[i]);
}

function kindForType(type: string): TokenKind {
  return type === 'color' ? 'color' : 'dimension';
}

type Lookup = (ref: string, qualifiers: readonly string[]) => CodeToken | ResolvedValue | undefined;

function makeLookup(tokens: readonly CodeToken[]): Lookup {
  const byKey = new Map<string, CodeToken[]>();
  for (const t of tokens) {
    if (t.kind !== 'color' && t.kind !== 'dimension') continue;
    const key = `${t.kind}/${t.name}`;
    byKey.set(key, [...(byKey.get(key) ?? []), t]);
  }
  return (ref, qualifiers) => {
    const framework = FRAMEWORK_COLORS[ref];
    if (framework) return colorFromRaw(framework);
    const m = REF_RE.exec(ref);
    if (!m) return undefined;
    const candidates = byKey.get(`${kindForType(m[1])}/${m[2]}`) ?? [];
    return (
      candidates.find((c) => sameQualifiers(c.qualifiers, qualifiers)) ??
      candidates.find((c) => c.qualifiers.length === 0) ??
      candidates[0]
    );
  };
}

function resolveOne(token: CodeToken, lookup: Lookup): ResolvedValue | undefined {
  const seen = new Set<string>();
  let current: ResolvedValue | undefined = token.value;
  while (current?.type === 'alias') {
    if (seen.has(current.ref)) return undefined;
    seen.add(current.ref);
    const hit = lookup(current.ref, token.qualifiers);
    if (!hit) return undefined;
    current = 'type' in hit ? hit : hit.value;
  }
  return current;
}

/** Resolve `@color/x` / `@dimen/x` alias chains (cycle-safe). Unresolvable aliases are returned unchanged. */
export function resolveAndroidAliases(tokens: readonly CodeToken[]): CodeToken[] {
  const lookup = makeLookup(tokens);
  return tokens.map((t) => {
    if (t.value?.type !== 'alias') return t;
    const value = resolveOne(t, lookup);
    return value ? { ...t, value } : t;
  });
}
