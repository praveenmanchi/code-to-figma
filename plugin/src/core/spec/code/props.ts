// Draft properties produced by the platform extractors, and the shared finalisation step
// (pill radius resolution, SpecProp construction, last-wins de-duplication).
import type { SpecField, SpecProp, SpecState, SpecValue, VariantProp, VariantSelection } from '../../../shared/spec';
import type { ResolvedValue } from '../../../shared/types';
import type { RGBA } from '../../units/color';
import { toPx } from '../../units/dimension';
import { resolveEmDrafts } from './emResolve';

export interface PropDraft {
  readonly field: SpecField;
  readonly raw: string;
  readonly line: number;
  readonly value?: SpecValue;
  readonly tokenRef?: string;
  readonly state?: SpecState;
  readonly variant?: VariantSelection;
  readonly confidence?: number;
  /** Source file when it differs from the component file (styles, selectors, CSS). */
  readonly file?: string;
  /** Radius = height / 2 (Capsule, rounded-full); resolved by finalizeDrafts. */
  readonly pill?: boolean;
}

export interface ExtractResult {
  readonly variantProps: readonly VariantProp[];
  readonly drafts: readonly PropDraft[];
  /** Radius used for a pill when no height is known (undefined = leave unresolved). */
  readonly pillFallback?: number;
}

export const EMPTY_RESULT: ExtractResult = { variantProps: [], drafts: [] };

export const PILL_CONFIDENCE = 0.8;

export function round4(v: number): number {
  return Math.round(v * 10000) / 10000;
}

export function px(n: number): SpecValue {
  return { type: 'number', value: round4(n), unit: 'px' };
}

export function num(n: number): SpecValue {
  return { type: 'number', value: round4(n), unit: 'none' };
}

export function str(s: string): SpecValue {
  return { type: 'string', value: s };
}

export function colorOf(c: RGBA): SpecValue {
  return { type: 'color', r: round4(c.r), g: round4(c.g), b: round4(c.b), a: round4(c.a) };
}

/** Multiplies a colour's alpha; other values pass through unchanged. */
export function scaleAlpha(v: SpecValue | undefined, factor: number): SpecValue | undefined {
  if (!v || v.type !== 'color' || factor === 1) return v;
  return { ...v, a: round4(v.a * factor) };
}

/** Converts a token value to a px dimension (pt = dp = sp = px, rem × 16). `em` is kept for finalizeDrafts. Percentages are not comparable. */
export function toSpecDimension(v: ResolvedValue | undefined): SpecValue | undefined {
  if (!v || v.type !== 'number' || v.unit === '%') return undefined;
  if (v.unit === 'em') return { type: 'number', value: round4(v.value), unit: 'em' };
  return px(toPx(v));
}

export function toSpecColor(v: ResolvedValue | undefined): SpecValue | undefined {
  return v && v.type === 'color' ? colorOf(v) : undefined;
}

export function variantKey(v?: VariantSelection): string {
  if (!v) return '';
  return Object.keys(v)
    .sort()
    .map((k) => `${k}=${v[k]}`)
    .join(',');
}

function draftKey(d: PropDraft): string {
  return `${d.field}|${d.state ?? 'default'}|${variantKey(d.variant)}`;
}

function heightFor(drafts: readonly PropDraft[], pill: PropDraft): number | undefined {
  const isHeight = (d: PropDraft): boolean =>
    (d.field === 'height' || d.field === 'min-height') && (d.state ?? 'default') === 'default' && d.value?.type === 'number';
  const candidates = drafts.filter(isHeight);
  const key = variantKey(pill.variant);
  const pick =
    [...candidates].reverse().find((d) => d.field === 'height' && variantKey(d.variant) === key) ??
    [...candidates].reverse().find((d) => d.field === 'height' && variantKey(d.variant) === '') ??
    [...candidates].reverse().find((d) => d.field === 'height') ??
    [...candidates].reverse().find((d) => d.field === 'min-height');
  return pick?.value?.type === 'number' ? pick.value.value : undefined;
}

function resolvePill(drafts: readonly PropDraft[], d: PropDraft, fallback: number | undefined): PropDraft {
  const h = heightFor(drafts, d);
  if (h !== undefined) return { ...d, value: px(h / 2), confidence: Math.min(d.confidence ?? 1, PILL_CONFIDENCE) };
  return fallback === undefined ? d : { ...d, value: px(fallback) };
}

export function makeProp(file: string, d: PropDraft): SpecProp {
  const hasVariant = d.variant !== undefined && Object.keys(d.variant).length > 0;
  return {
    field: d.field,
    state: d.state ?? 'default',
    ...(hasVariant ? { variant: d.variant } : {}),
    raw: d.raw,
    ...(d.tokenRef ? { tokenRef: d.tokenRef } : {}),
    ...(d.value ? { value: d.value } : {}),
    file: d.file ?? file,
    line: d.line,
    confidence: round4(Math.max(0, Math.min(1, d.confidence ?? 1))),
  };
}

/** Keeps the last draft for each (field, state, variant); order follows the surviving drafts. */
export function dedupeLastWins(drafts: readonly PropDraft[]): PropDraft[] {
  const last = new Map<string, number>();
  drafts.forEach((d, i) => last.set(draftKey(d), i));
  return drafts.filter((d, i) => last.get(draftKey(d)) === i);
}

/** Resolves pills, de-duplicates and converts drafts into SpecProps. */
export function finalizeDrafts(file: string, drafts: readonly PropDraft[], pillFallback?: number): SpecProp[] {
  const sized = resolveEmDrafts(drafts);
  const resolved = sized.map((d) => (d.pill ? resolvePill(sized, d, pillFallback) : d));
  return dedupeLastWins(resolved).map((d) => makeProp(file, d));
}

/** CSS / Apple / Material font-weight keywords (canonical table lives in core/units). */
export { FONT_WEIGHTS } from '../../units/fontWeight';
