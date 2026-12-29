// Modes without a code value keep the Figma value (CONTRACTS.md). A new variable is seeded for that; an existing one may be
// shared and is never written silently, so binding to it can change what those modes show. That is reported here.
import { findVariable } from '../variables/resolve';
import { valuesEqual } from '../recommend/fields';
import { figmaSeedValue } from '../recommend/writable';
import { rowId, type PlannedRow, type Shown, type State } from './accumulator';
import { addConflict } from './claims';
import { storedValue, valueAfter, type Destination } from './destination';
import { entryValue, type Slot } from './slots';
import type { VariableInfo, VariableValue } from '../../shared/spec';

/** The same collection view, for a mode no link of the slot uses. */
function atMode(dest: Destination, modeId: string): Destination {
  const { newMode: _newMode, ...target } = dest.target;
  return { ...dest, ownMode: modeId, target: { ...target, brandModeId: modeId } };
}

/** What the layer shows in a mode without a link; undefined when that can't be known (its variable is not in the catalog). */
function shownInMode(state: State, slot: Slot, dest: Destination, into: VariableInfo): VariableValue | undefined {
  const diff = slot.entries.find((e) => e.diff?.figma)?.diff;
  const ref = diff?.figma?.variable;
  if (!diff || !ref) return figmaSeedValue(diff, into.resolvedType);
  const bound = findVariable(state.catalog, ref.id);
  return bound ? storedValue(state.catalog, dest, bound, diff.field) : undefined;
}

/** Remembers what the layer shows now in every mode this slot writes no code value for. */
export function noteShown(state: State, slot: Slot, dest: Destination, variableId: string): void {
  const into = findVariable(state.catalog, variableId);
  const diff = slot.entries.find((e) => e.diff)?.diff;
  if (!into || !diff) return;
  const base = { variableId, field: diff.field, property: diff.label };
  slot.entries.forEach((entry) => {
    const now = figmaSeedValue(entry.diff, into.resolvedType);
    if (!now || entryValue(entry, into, state.catalog).kind !== 'none') return;
    state.shown.push({ ...base, dest: entry.dest, now, rowId: rowId(entry.pair.pairId, entry.rec.diffId) });
  });
  const linked = new Set(slot.entries.map((e) => e.dest.ownMode));
  dest.baseModes.filter((m) => !linked.has(m)).forEach((modeId) => {
    const at = atMode(dest, modeId);
    const now = shownInMode(state, slot, at, into);
    if (now) state.shown.push({ ...base, dest: at, now });
  });
}

function changeOf(state: State, { dest, variableId, field, now }: Shown): VariableValue | undefined {
  const after = valueAfter(state.catalog, state.ledger, dest, variableId, field);
  return after && !valuesEqual(after, now) ? after : undefined;
}

/** Once every write is known: adds a conflict per changed mode and returns the rows with the changed ones marked. */
export function applyAppearance(state: State): PlannedRow[] {
  const changed = new Map<string, Pick<PlannedRow, 'effect' | 'value' | 'was'>>();
  state.shown.forEach((shown) => {
    const after = changeOf(state, shown);
    if (!after) return;
    const conflict = { kind: 'appearance' as const, variableId: shown.variableId, modeIds: [shown.dest.ownMode], values: [after, shown.now], property: shown.property };
    state.ledger = { ...state.ledger, conflicts: addConflict(state.ledger.conflicts, conflict) };
    if (shown.rowId !== undefined) changed.set(shown.rowId, { effect: 'changed', value: after, was: shown.now });
  });
  return state.rows.map((row) => ({ ...row, ...changed.get(row.id) }));
}
