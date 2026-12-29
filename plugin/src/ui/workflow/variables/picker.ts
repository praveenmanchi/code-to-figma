// Library variables offered for a cell, closest to the code value first (pure).
import { valuesEqual } from '../../../core/recommend/fields';
import { deltaE2000 } from '../../../core/units/color';
import { findCollection, findVariable, rawValue } from '../../../core/variables/resolve';
import type { CompareTarget, SpecField, VariableCatalog, VariableInfo, VariableType, VariableValue } from '../../../shared/spec';
import type { PickerList, PickerVariable } from './types';
import { fitsRow, resolveTargetOf, shownVariable } from './values';

const MAX_CLOSEST = 3;
/** Alpha counts as much as a large colour difference. */
const ALPHA_WEIGHT = 100;

export interface PickerQuery {
  readonly field: SpecField;
  readonly type: VariableType;
  readonly target: CompareTarget;
  /** The code value, in variable units. */
  readonly code?: VariableValue;
  /** The variable being edited: it cannot point at itself, also not through others. */
  readonly ownId?: string;
  /** Name of the current value, so "radius/md" is preferred over "space/3" for the same number. */
  readonly currentName?: string;
}

interface Ranked {
  readonly item: PickerVariable;
  readonly distance: number;
  readonly penalty: number;
}

function distanceOf(a: VariableValue | undefined, b: VariableValue | undefined): number {
  if (!a || !b) return Infinity;
  if (a.type === 'color' && b.type === 'color') return deltaE2000(a, b) + Math.abs(a.a - b.a) * ALPHA_WEIGHT;
  if (a.type === 'number' && b.type === 'number') return Math.abs(a.value - b.value);
  return valuesEqual(a, b) ? 0 : Infinity;
}

const byName = (a: Ranked, b: Ranked): number => a.item.name.localeCompare(b.item.name, undefined, { numeric: true });
const familyOf = (name: string | undefined): string | undefined => name?.split('/')[0];

function rank(catalog: VariableCatalog, variable: VariableInfo, q: PickerQuery): Ranked {
  const shown = shownVariable(catalog, variable, q.field, q.target);
  const sameFamily = familyOf(variable.name) === familyOf(q.currentName);
  const component = variable.collectionId === q.target.brandCollectionId;
  return {
    item: {
      id: variable.id,
      name: variable.name,
      collection: findCollection(catalog, variable.collectionId)?.name ?? '',
      text: shown.text,
      ...(shown.swatch ? { swatch: shown.swatch } : {}),
      exact: q.code !== undefined && shown.value !== undefined && valuesEqual(shown.value, q.code),
    },
    distance: distanceOf(shown.value, q.code),
    penalty: (sameFamily ? 0 : 1) + (component ? 2 : 0),
  };
}

/** Whether a variable is `ownId`, or an alias that ends up there: pointing `ownId` at it would make a circle. */
export function pointsAt(catalog: VariableCatalog, variable: VariableInfo | undefined, ownId: string | undefined, mode: CompareTarget): boolean {
  const target = resolveTargetOf(mode);
  // Step by step: a chain that ends in an unknown variable can still lead back.
  const leadsBack = (current: VariableInfo | undefined, seen: readonly string[]): boolean => {
    if (!current || seen.includes(current.id)) return false;
    if (current.id === ownId) return true;
    const { value } = rawValue(catalog, current, target);
    return value?.type === 'alias' && (value.id === ownId || leadsBack(findVariable(catalog, value.id), [...seen, current.id]));
  };
  return ownId !== undefined && leadsBack(variable, []);
}

const byDistance = (a: Ranked, b: Ranked): number => a.distance - b.distance || a.penalty - b.penalty || byName(a, b);

/** The library variable that has exactly the code value; the first one pickerList would offer. */
export function exactVariable(catalog: VariableCatalog, q: PickerQuery): PickerVariable | undefined {
  const { code } = q;
  if (!code) return undefined;
  const equal = catalog.variables.filter((v) => {
    if (!fitsRow(v, q.field, q.type)) return false;
    const { value } = shownVariable(catalog, v, q.field, q.target);
    return value !== undefined && valuesEqual(value, code) && !pointsAt(catalog, v, q.ownId, q.target);
  });
  return equal.map((v) => rank(catalog, v, q)).sort(byDistance)[0]?.item;
}

export function pickerList(catalog: VariableCatalog, q: PickerQuery): PickerList {
  const ranked = catalog.variables.filter((v) => fitsRow(v, q.field, q.type) && !pointsAt(catalog, v, q.ownId, q.target)).map((v) => rank(catalog, v, q));
  const closest = ranked.filter((r) => Number.isFinite(r.distance)).sort(byDistance);
  return { closest: closest.slice(0, MAX_CLOSEST).map((r) => r.item), all: [...ranked].sort(byName).map((r) => r.item) };
}
