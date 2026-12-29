// CSS `em` is relative to the element's own font-size (or the parent's, for font-size itself).
// Drafts keep `em` until finalisation, where it is resolved against the font-size draft of the same state / variant.
import type { SpecValue } from '../../../shared/spec';
import { toPx } from '../../units/dimension';
import type { PropDraft } from './props';

/** Used when no font-size is known (browser default); the result is marked lower-confidence. */
const DEFAULT_FONT_SIZE = 16;
const GUESSED_CONFIDENCE = 0.6;

const round4 = (v: number): number => Math.round(v * 10000) / 10000;

function sameVariant(a: PropDraft, b: PropDraft): boolean {
  const ka = JSON.stringify(Object.entries(a.variant ?? {}).sort());
  const kb = JSON.stringify(Object.entries(b.variant ?? {}).sort());
  return ka === kb;
}

function pxOf(d: PropDraft | undefined): number | undefined {
  const v = d?.value;
  return v?.type === 'number' && v.unit !== 'em' && v.unit !== '%' ? toPx({ value: v.value, unit: v.unit }) : undefined;
}

/** Font size in px for the draft's element: same state and variant first, then default state, then base variant. */
function fontSizeFor(drafts: readonly PropDraft[], d: PropDraft): number | undefined {
  const sizes = drafts.filter((s) => s.field === 'font-size' && pxOf(s) !== undefined);
  const state = d.state ?? 'default';
  const pick =
    [...sizes].reverse().find((s) => (s.state ?? 'default') === state && sameVariant(s, d)) ??
    [...sizes].reverse().find((s) => (s.state ?? 'default') === 'default' && sameVariant(s, d)) ??
    [...sizes].reverse().find((s) => (s.state ?? 'default') === 'default' && Object.keys(s.variant ?? {}).length === 0);
  return pxOf(pick);
}

function isEm(v: SpecValue | undefined): v is Extract<SpecValue, { type: 'number' }> {
  return v?.type === 'number' && v.unit === 'em';
}

/** Replaces every `em` value with px. font-size in em is relative to the (unknown) parent, so it uses 16 and lower confidence. */
export function resolveEmDrafts(drafts: readonly PropDraft[]): PropDraft[] {
  return drafts.map((d) => {
    if (!isEm(d.value)) return d;
    const base = d.field === 'font-size' ? undefined : fontSizeFor(drafts, d);
    const value: SpecValue = { type: 'number', value: round4(d.value.value * (base ?? DEFAULT_FONT_SIZE)), unit: 'px' };
    return base === undefined ? { ...d, value, confidence: Math.min(d.confidence ?? 1, GUESSED_CONFIDENCE) } : { ...d, value };
  });
}
