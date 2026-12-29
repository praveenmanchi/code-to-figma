// Picks the code and Figma properties that apply to one variant.
import type { FigmaComponentSpec, SpecField, SpecState, VariantProp, VariantSelection } from '../../shared/spec';
import { propGroup, squash } from '../match/synonyms';

export interface Variantful {
  readonly field: SpecField;
  readonly state: SpecState;
  readonly variant?: VariantSelection;
}

const STATE_WORDS: ReadonlySet<string> = new Set(['default', 'pressed', 'hover', 'focused', 'focus', 'disabled', 'selected', 'active']);

function lookup(selection: VariantSelection, key: string): string | undefined {
  const k = Object.keys(selection).find((s) => s.toLowerCase() === key.toLowerCase());
  return k === undefined ? undefined : selection[k];
}

function sameValue(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

/** Strict: every key of the prop's variant must be selected with the same value. Returns specificity or -1. */
function strictScore(variant: VariantSelection | undefined, selection: VariantSelection): number {
  const entries = Object.entries(variant ?? {});
  const ok = entries.every(([k, v]) => {
    const sel = lookup(selection, k);
    return sel !== undefined && sameValue(sel, v);
  });
  return ok ? entries.length : -1;
}

/** Cost of one variant key the selection says nothing about; small enough never to outweigh a matched key. */
const UNCONSTRAINED_PENALTY = 1e-3;

/**
 * Loose: keys absent from the selection (e.g. a Figma "State" prop) do not disqualify a prop, but each one costs a
 * little, so a variant without the extra key (State = Default) beats one that has it (State = Loading).
 * Returns specificity or -1.
 */
function looseScore(variant: VariantSelection | undefined, selection: VariantSelection): number {
  let score = 0;
  for (const [k, v] of Object.entries(variant ?? {})) {
    const sel = lookup(selection, k);
    if (sel === undefined) score -= UNCONSTRAINED_PENALTY;
    else if (sameValue(sel, v)) score += 1;
    else return -1; // a contradicting key disqualifies the variant, whatever the key order
  }
  return score;
}

function pickBest<T extends Variantful>(props: readonly T[], score: (p: T) => number): Map<string, T> {
  const best = new Map<string, { prop: T; score: number }>();
  for (const prop of props) {
    const s = score(prop);
    const key = `${prop.field}|${prop.state}`;
    const prev = best.get(key);
    if (s > -1 && (prev === undefined || s > prev.score)) best.set(key, { prop, score: s });
  }
  return new Map([...best].map(([k, v]) => [k, v.prop]));
}

/** Code props for a selection: the most specific prop per (field, state) whose variant is a subset of it. */
export function selectCodeProps<T extends Variantful>(props: readonly T[], selection: VariantSelection): Map<string, T> {
  return pickBest(props, (p) => strictScore(p.variant, selection));
}

function isStateProp(p: VariantProp): boolean {
  const g = propGroup(p.name);
  if (g === 'state' || g === 'enabled' || g === 'disabled' || squash(p.name) === 'interaction') return true;
  return p.values.length > 0 && p.values.some((v) => STATE_WORDS.has(squash(v)) && squash(v) !== 'default');
}

/** The Figma selection filled up with each non-state prop's default (or first) value. */
export function effectiveFigmaSelection(figma: FigmaComponentSpec, selection: VariantSelection): VariantSelection {
  const defaults = figma.variantProps.reduce<Readonly<Record<string, string>>>((acc, p) => {
    const value = p.defaultValue ?? p.values[0];
    return isStateProp(p) || value === undefined ? acc : { ...acc, [p.name]: value };
  }, {});
  return { ...defaults, ...selection };
}

/** Figma props for a selection: keys not in the selection are unconstrained; most matching keys wins. */
export function selectFigmaProps<T extends Variantful>(props: readonly T[], selection: VariantSelection): Map<string, T> {
  return pickBest(props, (p) => looseScore(p.variant, selection));
}
