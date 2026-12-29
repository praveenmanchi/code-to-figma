// Tailwind theme resolution: v4 @theme custom properties (--color-*, --radius-*, …), v3 config tokens
// (named like the utilities: `brand-primary`, `rounded-lg`, `text-sm`, …) and v4 defaults.
import type { SpecValue } from '../../../shared/spec';
import type { ResolvedValue } from '../../../shared/types';
import { parseCssColor } from '../../units/color';
import { parseDimension } from '../../units/dimension';
import { colorOf, num, px, scaleAlpha, str, toSpecColor, toSpecDimension } from './props';
import type { TokenLookup } from './tokenLookup';

export interface ThemeValue {
  readonly value?: SpecValue;
  readonly tokenRef?: string;
}

/** Tailwind v4 default radius scale (px). */
export const RADIUS_DEFAULTS: Readonly<Record<string, number>> = {
  none: 0, xs: 2, sm: 4, '': 4, md: 6, lg: 8, xl: 12, '2xl': 16, '3xl': 24, '4xl': 32,
};

/** Tailwind v4 default font sizes (px). */
export const TEXT_DEFAULTS: Readonly<Record<string, number>> = {
  xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30, '4xl': 36, '5xl': 48, '6xl': 60, '7xl': 72, '8xl': 96, '9xl': 128,
};

export const WEIGHT_DEFAULTS: Readonly<Record<string, number>> = {
  thin: 100, extralight: 200, light: 300, normal: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800, black: 900,
};

const LITERAL_COLORS: Readonly<Record<string, SpecValue>> = {
  white: colorOf({ r: 1, g: 1, b: 1, a: 1 }),
  black: colorOf({ r: 0, g: 0, b: 0, a: 1 }),
  transparent: colorOf({ r: 0, g: 0, b: 0, a: 0 }),
};

const DEFAULT_SPACING_PX = 4;
const NUMBER_RE = /^\d+(?:\.\d+)?$/;

interface TokenHit {
  readonly name: string;
  /** Resolved (non-alias) value. */
  readonly raw?: ResolvedValue;
  /** Source text of the token value. */
  readonly source: string;
}

function token(lookup: TokenLookup, names: readonly string[]): TokenHit | undefined {
  for (const name of names) {
    const hit = lookup.get(name);
    if (hit) return { name: hit.token.name, raw: hit.value, source: hit.token.rawValue };
  }
  return undefined;
}

/** `[44px]` / `[var(--x)]` / `(--x)` → inner text with `_` as spaces; undefined when not arbitrary. */
export function arbitrary(value: string): string | undefined {
  const sq = /^\[(.+)\]$/.exec(value);
  if (sq) return sq[1].replace(/_/g, ' ');
  const paren = /^\((--[\w-]+)\)$/.exec(value);
  return paren ? `var(${paren[1]})` : undefined;
}

function varName(expr: string): string | undefined {
  return /^var\(\s*(--[\w-]+)/.exec(expr.trim())?.[1];
}

/** Resolves a raw CSS value (var(), colour, dimension) through tokens. */
export function cssValue(expr: string, lookup: TokenLookup, kind: 'color' | 'dim' | 'any'): ThemeValue {
  const v = varName(expr);
  if (v) {
    const hit = lookup.get(v);
    const value = kind === 'dim' ? toSpecDimension(hit?.value) : kind === 'color' ? toSpecColor(hit?.value) : toSpecColor(hit?.value) ?? toSpecDimension(hit?.value);
    return { tokenRef: v, ...(value ? { value } : {}) };
  }
  if (kind !== 'dim') {
    const c = parseCssColor(expr.trim());
    if (c) return { value: colorOf(c) };
  }
  if (kind !== 'color') {
    const d = parseDimension(expr.trim());
    if (d && d.unit !== '%' && d.unit !== 'none') return { value: toSpecDimension({ type: 'number', ...d }) };
  }
  return {};
}

function splitOpacity(name: string): { base: string; factor: number } {
  const m = /^(.+?)\/(\d+(?:\.\d+)?|\[[\d.]+\])$/.exec(name);
  if (!m) return { base: name, factor: 1 };
  const raw = m[2].replace(/^\[|\]$/g, '');
  const n = Number(raw);
  return { base: m[1], factor: m[2].startsWith('[') ? n : n / 100 };
}

export function themeColor(name: string, lookup: TokenLookup): ThemeValue | undefined {
  const { base, factor } = splitOpacity(name);
  const arb = arbitrary(base);
  if (arb !== undefined) {
    const r = cssValue(arb, lookup, 'color');
    return r.value || r.tokenRef ? { ...r, value: scaleAlpha(r.value, factor) } : undefined;
  }
  if (LITERAL_COLORS[base]) return { value: scaleAlpha(LITERAL_COLORS[base], factor) };
  const hit = token(lookup, [`--color-${base}`, base]);
  if (hit && (hit.raw === undefined || hit.raw.type === 'color')) return { tokenRef: hit.name, value: scaleAlpha(toSpecColor(hit.raw), factor) };
  return undefined;
}

function spacingBase(lookup: TokenLookup): number {
  const base = toSpecDimension(lookup.get('--spacing')?.value);
  return base?.type === 'number' ? base.value : DEFAULT_SPACING_PX;
}

export function themeSpacing(name: string, lookup: TokenLookup): ThemeValue | undefined {
  const arb = arbitrary(name);
  if (arb !== undefined) {
    const r = cssValue(arb, lookup, 'dim');
    return r.value || r.tokenRef ? r : undefined;
  }
  if (name === 'px') return { value: px(1) };
  if (name === '0') return { value: px(0) };
  const hit = token(lookup, [`--spacing-${name}`, `spacing-${name}`]);
  if (hit) return { tokenRef: hit.name, value: toSpecDimension(hit.raw) };
  return NUMBER_RE.test(name) ? { value: px(Number(name) * spacingBase(lookup)) } : undefined;
}

export function themeRadius(name: string, lookup: TokenLookup): ThemeValue | 'pill' | undefined {
  if (name === 'full') return 'pill';
  const arb = arbitrary(name);
  if (arb !== undefined) return cssValue(arb, lookup, 'dim');
  const hit = token(lookup, name === '' ? ['--radius', 'rounded'] : [`--radius-${name}`, `rounded-${name}`]);
  if (hit) return { tokenRef: hit.name, value: toSpecDimension(hit.raw) };
  const d = RADIUS_DEFAULTS[name];
  return d === undefined ? undefined : { value: px(d) };
}

export function themeFontSize(name: string, lookup: TokenLookup): ThemeValue | undefined {
  const hit = token(lookup, [`--text-${name}`, `text-${name}`]);
  if (hit && hit.raw?.type !== 'color') return { tokenRef: hit.name, value: toSpecDimension(hit.raw) };
  const d = TEXT_DEFAULTS[name];
  return d === undefined ? undefined : { value: px(d) };
}

export function themeFontWeight(name: string, lookup: TokenLookup): ThemeValue | undefined {
  const hit = token(lookup, [`--font-weight-${name}`]);
  if (hit?.raw?.type === 'number') return { tokenRef: hit.name, value: num(hit.raw.value) };
  const d = WEIGHT_DEFAULTS[name];
  return d === undefined ? undefined : { value: num(d) };
}

export function themeFontFamily(name: string, lookup: TokenLookup): ThemeValue | undefined {
  const hit = token(lookup, [`--font-${name}`, `font-${name}`]);
  if (!hit) return undefined;
  const raw = hit.raw?.type === 'string' ? hit.raw.value : hit.source;
  const first = raw?.split(',')[0]?.trim().replace(/^["']|["']$/g, '');
  return { tokenRef: hit.name, ...(first ? { value: str(first) } : {}) };
}
