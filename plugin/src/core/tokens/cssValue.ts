// Classification of CSS / SCSS custom-property values into token kinds and resolved values.
import type { ResolvedValue, TokenKind } from '../../shared/types';
import { parseCssColor } from '../units/color';
import { parseDimension } from '../units/dimension';
import { aliasValue, colorValue, numberValue, stringValue } from './common';

const VAR_RE = /^var\(\s*(--[\w-]+)\s*(?:,[\s\S]*)?\)$/;
const SCSS_REF_RE = /^\$[\w-]+$/;

const NAME_RULES: ReadonlyArray<readonly [RegExp, TokenKind]> = [
  [/(^|[-_$])(colou?r|bg|background|fill|stroke|surface|foreground|fg|tint)([-_]|$)/i, 'color'],
  [/(^|[-_$])(opacity|alpha)([-_]|$)/i, 'opacity'],
  [/(^|[-_$])(font|text|leading|tracking|line-height|letter-spacing|typography|type)([-_]|$)/i, 'typography'],
  [/(^|[-_$])(spacing|space|gap|size|radius|rounded|width|height|breakpoint|inset|padding|margin|z|container|blur|unit)([-_]|$)/i, 'dimension'],
  [/(^|[-_$])(shadow|ease|animate|duration|transition)([-_]|$)/i, 'other'],
  [/(^|[-_$])(brand|accent|primary|secondary|danger|success|warning|info|link)([-_]|$)/i, 'color'],
];

function nameKind(name: string): TokenKind | null {
  for (const [re, kind] of NAME_RULES) if (re.test(name)) return kind;
  return null;
}

/** Best-effort token kind from a custom-property / SCSS variable name; 'other' when unknown. */
export function cssKindForName(name: string): TokenKind {
  return nameKind(name) ?? 'other';
}

export interface Classified {
  readonly kind: TokenKind;
  readonly value?: ResolvedValue;
}

function aliasRef(raw: string): string | null {
  const v = VAR_RE.exec(raw);
  if (v) return v[1];
  return SCSS_REF_RE.test(raw) ? raw : null;
}

/** Classify a raw CSS value for the variable `name`. */
export function classifyCssValue(name: string, raw: string): Classified {
  const hinted = nameKind(name);
  const ref = aliasRef(raw);
  if (ref) return { kind: hinted ?? 'other', value: aliasValue(ref) };
  const dim = parseDimension(raw);
  if (dim) {
    const kind = hinted === null || hinted === 'color' || hinted === 'other' ? 'dimension' : hinted;
    return { kind, value: numberValue(dim.value, dim.unit) };
  }
  const color = parseCssColor(raw);
  if (color) return { kind: 'color', value: colorValue(color) };
  const kind = hinted ?? 'other';
  if (kind === 'typography' && !/[()]/.test(raw)) return { kind, value: stringValue(raw) };
  return { kind };
}
