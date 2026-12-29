// Resolves Swift / SwiftUI / UIKit value expressions (dimensions, colours, fonts) to SpecValues.
import type { SpecValue } from '../../../shared/spec';
import { parseCssColor } from '../../units/color';
import { argValue, innerCall, parseArgs } from './swiftSource';
import { colorOf, FONT_WEIGHTS, num, px, scaleAlpha, toSpecColor, toSpecDimension } from './props';
import type { ResolvedToken, TokenLookup } from './tokenLookup';

export interface ValueResult {
  readonly value?: SpecValue;
  readonly tokenRef?: string;
  readonly confidence?: number;
}

export interface FontResult {
  readonly size?: ValueResult;
  readonly weight?: number;
  readonly family?: string;
  readonly confidence: number;
}

const NUMBER_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;
const PATH_RE = /^\.?[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*$/;
const LITERAL_COLORS: Readonly<Record<string, SpecValue>> = {
  white: colorOf({ r: 1, g: 1, b: 1, a: 1 }),
  black: colorOf({ r: 0, g: 0, b: 0, a: 1 }),
  clear: colorOf({ r: 0, g: 0, b: 0, a: 0 }),
};

/** Apple text-style defaults at the Large content size: [size, weight]. */
export const APPLE_TEXT_STYLES: Readonly<Record<string, readonly [number, number]>> = {
  largeTitle: [34, 400],
  title: [28, 400],
  title2: [22, 400],
  title3: [20, 400],
  headline: [17, 600],
  subheadline: [15, 400],
  body: [17, 400],
  callout: [16, 400],
  footnote: [13, 400],
  caption: [12, 400],
  caption1: [12, 400],
  caption2: [11, 400],
};

export const SYSTEM_FONT_FAMILY = 'SF Pro';
const SYSTEM_FONT_CONFIDENCE = 0.9;

function stripCasts(expr: string): string {
  const t = expr.trim();
  const m = /^(?:CGFloat|Double|Float|Int)\s*\(([\s\S]*)\)$/.exec(t);
  return m ? m[1].trim() : t;
}

function lookupFirst(lookup: TokenLookup, names: readonly string[]): ResolvedToken | undefined {
  for (const name of names) {
    const hit = lookup.get(name);
    if (hit) return hit;
  }
  return undefined;
}

/** Number literal or token path (`Spacing.lg`) → px. */
export function swiftDimension(expr: string, lookup: TokenLookup): ValueResult {
  const e = stripCasts(expr);
  if (NUMBER_RE.test(e)) return { value: px(Number(e)) };
  if (!PATH_RE.test(e)) return {};
  const path = e.replace(/^\.|^Self\./, '');
  const hit = lookup.get(path);
  if (!hit) return { tokenRef: path };
  return { tokenRef: hit.token.name, value: toSpecDimension(hit.value) };
}

export function swiftNumber(expr: string): number | undefined {
  const e = stripCasts(expr);
  return NUMBER_RE.test(e) ? Number(e) : undefined;
}

function splitOpacity(expr: string): { base: string; factor: number } {
  const m = /^([\s\S]+?)\.opacity\(\s*([\d.]+)\s*\)$/.exec(expr.trim());
  if (!m) return { base: expr.trim(), factor: 1 };
  const f = Number(m[2]);
  return { base: m[1].trim(), factor: Number.isFinite(f) ? f : 1 };
}

function namedAsset(base: string): string | undefined {
  const m = /^(?:Color|UIColor)\s*\(\s*(?:named\s*:\s*)?"([^"]+)"/.exec(base);
  return m ? m[1] : undefined;
}

function componentColor(base: string): SpecValue | undefined {
  const inner = /^(?:Color|UIColor)\s*\(([\s\S]*)\)$/.exec(base)?.[1];
  if (!inner) return undefined;
  const args = parseArgs(inner);
  const hex = argValue(args, 'hex');
  if (hex !== undefined) {
    const h = hex.replace(/^"|"$/g, '').replace(/^0x/i, '#').replace(/^(?!#)/, '#');
    const c = parseCssColor(h);
    return c ? colorOf(c) : undefined;
  }
  const [r, g, b] = ['red', 'green', 'blue'].map((k) => swiftNumber(argValue(args, k) ?? ''));
  if (r === undefined || g === undefined || b === undefined) return undefined;
  const a = swiftNumber(argValue(args, 'opacity') ?? argValue(args, 'alpha') ?? '1') ?? 1;
  return colorOf({ r, g, b, a });
}

function colorPath(base: string, lookup: TokenLookup): ValueResult | undefined {
  if (!PATH_RE.test(base)) return undefined;
  const leaf = base.replace(/^\.|^(?:Color|UIColor|SwiftUI\.Color)\./, '');
  const literal = LITERAL_COLORS[leaf];
  if (literal && !leaf.includes('.')) return { value: literal };
  const candidates = base.startsWith('.') ? [`Color.${leaf}`, `UIColor.${leaf}`, leaf] : [base, `Color.${leaf}`, `UIColor.${leaf}`, leaf];
  const hit = lookupFirst(lookup, candidates);
  if (!hit) return { tokenRef: base.startsWith('.') ? undefined : base };
  return { tokenRef: hit.token.name, value: toSpecColor(hit.value) };
}

/** Colour literal, asset (`Color("X")`, `UIColor(named:)`), token path or component initialiser. */
export function swiftColor(expr: string, lookup: TokenLookup): ValueResult {
  const { base, factor } = splitOpacity(expr.replace(/\.cgColor$/, ''));
  const asset = namedAsset(base);
  if (asset !== undefined) {
    const value = toSpecColor(lookup.get(asset)?.value);
    return { tokenRef: asset, value: scaleAlpha(value, factor) };
  }
  const literal = componentColor(base);
  if (literal) return { value: scaleAlpha(literal, factor) };
  const wrapped = /^Color\s*\(\s*(?:uiColor\s*:\s*)?([\s\S]+)\)$/.exec(base);
  const path = colorPath(wrapped ? wrapped[1].trim() : base, lookup);
  if (!path) return {};
  return { ...path, value: scaleAlpha(path.value, factor) };
}

export function weightOf(expr: string | undefined): number | undefined {
  if (!expr) return undefined;
  const key = expr.trim().replace(/^(?:Font\.Weight|UIFont\.Weight)?\./, '').toLowerCase();
  return FONT_WEIGHTS[key];
}

function chainedWeight(expr: string): number | undefined {
  if (/\.bold\(\s*\)/.test(expr)) return 700;
  return weightOf(innerCall(expr, 'weight'));
}

function systemFont(argsText: string, lookup: TokenLookup, sizeLabel: string): FontResult {
  const args = parseArgs(argsText);
  const size = argValue(args, sizeLabel);
  return {
    size: size !== undefined ? swiftDimension(size, lookup) : undefined,
    weight: weightOf(argValue(args, 'weight')) ?? (size !== undefined ? 400 : undefined),
    family: SYSTEM_FONT_FAMILY,
    confidence: SYSTEM_FONT_CONFIDENCE,
  };
}

function customFont(argsText: string, lookup: TokenLookup): FontResult | undefined {
  const args = parseArgs(argsText);
  const nameArg = argValue(args, 'name') ?? args.find((a) => !a.label)?.value;
  const family = nameArg ? /^"([^"]+)"$/.exec(nameArg)?.[1] : undefined;
  const size = argValue(args, 'size');
  if (!family && size === undefined) return undefined;
  return { size: size !== undefined ? swiftDimension(size, lookup) : undefined, family, confidence: 1 };
}

function textStyleFont(expr: string): FontResult | undefined {
  const m = /^(?:Font|UIFont\.TextStyle)?\.?([A-Za-z0-9]+)/.exec(expr.replace(/^Font\./, '.'));
  const styleName = /preferredFont\(\s*forTextStyle\s*:\s*\.(\w+)/.exec(expr)?.[1] ?? m?.[1];
  const style = styleName ? APPLE_TEXT_STYLES[styleName] : undefined;
  if (!style) return undefined;
  return {
    size: { value: px(style[0]) },
    weight: chainedWeight(expr) ?? style[1],
    family: SYSTEM_FONT_FAMILY,
    confidence: SYSTEM_FONT_CONFIDENCE,
  };
}

/** SwiftUI `Font` / UIKit `UIFont` expressions. Returns undefined for tokens or unknown fonts. */
export function swiftFont(expr: string, lookup: TokenLookup): FontResult | undefined {
  const e = expr.trim();
  const system = innerCall(e, 'system');
  if (system !== undefined && /^(?:Font)?\.system\b/.test(e)) {
    const r = systemFont(system, lookup, 'size');
    return { ...r, weight: chainedWeight(e.slice(e.indexOf(system) + system.length)) ?? r.weight };
  }
  const uiSystem = /(?:systemFont|monospacedDigitSystemFont)\s*\(([\s\S]*)\)/.exec(e);
  if (uiSystem) return systemFont(uiSystem[1], lookup, 'ofSize');
  const bold = /boldSystemFont\s*\(\s*ofSize\s*:\s*([^)]+)\)/.exec(e);
  if (bold) return { size: swiftDimension(bold[1], lookup), weight: 700, family: SYSTEM_FONT_FAMILY, confidence: SYSTEM_FONT_CONFIDENCE };
  const custom = innerCall(e, 'custom') ?? (/^UIFont\s*\(/.test(e) ? innerCall(e, 'UIFont') : undefined);
  if (custom !== undefined) return customFont(custom, lookup);
  return textStyleFont(e);
}

export function opacityValue(expr: string): SpecValue | undefined {
  const n = swiftNumber(expr);
  return n === undefined ? undefined : num(n);
}
