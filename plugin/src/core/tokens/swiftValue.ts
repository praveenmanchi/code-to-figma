// Static evaluation of Swift token initialiser expressions (numbers, Color/UIColor initialisers, references).
import type { ResolvedValue, TokenKind } from '../../shared/types';
import { displayP3ToSrgb, parseCssColor, type RGBA } from '../units/color';
import { aliasValue, colorValue, numberValue } from './common';

export interface SwiftValue {
  readonly kind: TokenKind;
  readonly value?: ResolvedValue;
}

const NUM = String.raw`[+-]?(?:\d+\.?\d*|\.\d+)`;
const NUMBER_RE = new RegExp(String.raw`^(?:CGFloat|Double|Float|Int)?\(?\s*(${NUM})\s*\)?$`);
const ARITH_RE = new RegExp(String.raw`^(${NUM})(?:\s*/\s*(${NUM}))?$`);
const COLOR_CTOR_RE = /^(?:SwiftUI\.)?(Color|UIColor|NSColor)\s*\(([\s\S]*)\)$/;
const NAMED_ARG_RE = /^\s*(?:named:\s*)?"([^"]*)"/;
const REF_RE = /^\.?([A-Z]\w*(?:\.\w+)+|\.\w+)$/;
const FONT_RE = /^(?:Font|UIFont)?\s*\.?(system|custom|largeTitle|title\d?|headline|subheadline|body|callout|footnote|caption\d?|systemFont|preferredFont)\b/;
const COLOR_TYPES = new Set(['Color', 'UIColor', 'NSColor']);

/** Evaluate `31/255`, `0.5`, `-1` style numeric arguments. */
function evalNumber(s: string): number | null {
  const m = ARITH_RE.exec(s.trim());
  if (!m) return null;
  const n = Number(m[1]);
  if (m[2] === undefined) return n;
  const d = Number(m[2]);
  return d === 0 ? null : n / d;
}

/** Split top-level `label: value` arguments. */
function parseArgs(body: string): Map<string, string> {
  const args = new Map<string, string>();
  let depth = 0;
  let start = 0;
  const parts: string[] = [];
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    else if (ch === ',' && depth === 0) {
      parts.push(body.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(body.slice(start));
  parts.forEach((p, idx) => {
    const m = /^\s*(\w+)\s*:\s*([\s\S]*)$/.exec(p);
    args.set(m ? m[1] : `#${idx}`, (m ? m[2] : p).trim());
  });
  return args;
}

function num(args: Map<string, string>, ...keys: string[]): number | null {
  for (const k of keys) {
    const v = args.get(k);
    if (v !== undefined) return evalNumber(v);
  }
  return null;
}

function hexColor(raw: string, alpha: number | null): RGBA | null {
  const s = raw.trim();
  let c: RGBA | null = null;
  if (/^0x[0-9a-f]{6}([0-9a-f]{2})?$/i.test(s)) c = parseCssColor(`#${s.slice(2)}`);
  else if (/^"#?[0-9a-f]+"$/i.test(s)) c = parseCssColor(`#${s.replace(/["#]/g, '')}`);
  if (!c) return null;
  return alpha === null ? c : { ...c, a: alpha };
}

function rgbColor(args: Map<string, string>, redKey: string): RGBA | null {
  const r = num(args, redKey);
  const g = num(args, 'green');
  const b = num(args, 'blue');
  if (r === null || g === null || b === null) return null;
  const a = args.has('opacity') || args.has('alpha') ? num(args, 'opacity', 'alpha') : 1;
  if (a === null) return null;
  const c = { r, g, b, a };
  return redKey === 'displayP3Red' ? displayP3ToSrgb(c) : c;
}

function colorFromArgs(body: string): RGBA | null {
  const args = parseArgs(body);
  const alpha = args.has('opacity') || args.has('alpha') ? num(args, 'opacity', 'alpha') : null;
  const hex = args.get('hex');
  if (hex !== undefined) return hexColor(hex, alpha);
  if (args.has('displayP3Red')) return rgbColor(args, 'displayP3Red');
  if (args.has('red')) return rgbColor(args, 'red');
  const w = num(args, 'white');
  return w === null ? null : { r: w, g: w, b: w, a: alpha ?? 1 };
}

function colorCtor(expr: string): SwiftValue | null {
  const m = COLOR_CTOR_RE.exec(expr);
  if (!m) return null;
  const named = NAMED_ARG_RE.exec(m[2]);
  if (named) return { kind: 'color', value: aliasValue(named[1]) };
  const c = colorFromArgs(m[2]);
  return { kind: 'color', value: c ? colorValue(c) : undefined };
}

function numericKind(name: string, type: string | undefined, n: number): TokenKind {
  if (/opacity|alpha/i.test(name) && n >= 0 && n <= 1) return 'opacity';
  return type === 'Font' ? 'typography' : 'dimension';
}

function referenceKind(ref: string, type: string | undefined): TokenKind {
  const head = ref.split('.')[0];
  if (COLOR_TYPES.has(head) || (type !== undefined && COLOR_TYPES.has(type))) return 'color';
  return type === 'CGFloat' ? 'dimension' : 'other';
}

/** Classify a Swift `static let` initialiser. Returns null for expressions that are not design tokens. */
export function evaluateSwiftExpression(expr: string, name: string, type?: string): SwiftValue | null {
  const e = expr.trim();
  const n = NUMBER_RE.exec(e);
  if (n) {
    const value = Number(n[1]);
    const kind = numericKind(name, type, value);
    return { kind, value: numberValue(value, kind === 'opacity' ? 'none' : 'pt') };
  }
  const color = colorCtor(e);
  if (color) return color;
  if (FONT_RE.test(e) || type === 'Font' || type === 'UIFont') return { kind: 'typography' };
  const ref = REF_RE.exec(e);
  if (ref) {
    const full = ref[1].startsWith('.') && type ? `${type}${ref[1]}` : ref[1].replace(/^\./, '');
    return { kind: referenceKind(full, type), value: aliasValue(full) };
  }
  return null;
}
