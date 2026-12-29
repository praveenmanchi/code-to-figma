// Pure variant picking shared by library mode (main/inspect/render) and REST mode (ui/services/figmaData).
import type { VariantSelection } from '../../shared/spec';
import { isStateProp, mapStateValue } from './stateValues';

const norm = (s: string): string => s.trim().toLowerCase();

function valueMatches(own: string, wanted: string): boolean {
  const a = mapStateValue(own);
  const b = mapStateValue(wanted);
  return a !== undefined && b !== undefined ? a === b : norm(own) === norm(wanted);
}

/** The variant's own value for a wanted prop: same name, or any state prop when the wanted prop is a state prop. */
function ownValue(own: VariantSelection, wantedKey: string): string | undefined {
  const exact = Object.entries(own).find(([k]) => norm(k) === norm(wantedKey));
  if (exact) return exact[1];
  if (!isStateProp(wantedKey)) return undefined;
  return Object.entries(own).find(([k]) => isStateProp(k))?.[1];
}

/** True when the selection agrees with every wanted prop it has (state values compared as SpecStates). */
export function selectionMatches(own: VariantSelection, wanted: VariantSelection): boolean {
  return Object.entries(wanted).every(([k, v]) => {
    const mine = ownValue(own, k);
    return mine === undefined || valueMatches(mine, v);
  });
}

/**
 * First variant whose selection matches `wanted`, or undefined when none does (callers pick their own fallback,
 * normally the set's default variant). Wanted props the set does not have are ignored; when none is left, undefined.
 * "State: Pressed" matches "State=Active", "Status=Pressed" or "Interaction=Pressed".
 */
export function pickVariantSelection<T>(variants: readonly T[], selectionOf: (variant: T) => VariantSelection, wanted: VariantSelection | undefined): T | undefined {
  if (!wanted) return undefined;
  const selections = variants.map(selectionOf);
  // Only props the set actually has can pick a variant; otherwise every variant "matches" and the first would win.
  const known = Object.entries(wanted).filter(([k]) => selections.some((s) => ownValue(s, k) !== undefined));
  if (known.length === 0) return undefined;
  const effective: VariantSelection = Object.fromEntries(known);
  const index = selections.findIndex((s) => selectionMatches(s, effective));
  return index < 0 ? undefined : variants[index];
}
