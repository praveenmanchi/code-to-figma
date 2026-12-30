// Turning choices into edits, and edits into a change set (pure).
import { valuesEqual } from '../../../core/recommend/fields';
import { uniqueName } from '../../../core/recommend/naming';
import { findVariable } from '../../../core/variables/resolve';
import type { ChangeOp, ChangeSet, CompareTarget, VariableCatalog, VariableInfo, VariableValue } from '../../../shared/spec';
import { targetModeKey, targetModeName } from '../target';
import { needKey } from './clashes';
import { fillsOf, modeIdOf, modesFor, newValueIn, newVariables } from './fills';
import { pickerList } from './picker';
import type { PickerQuery } from './picker';
import { cellId, withPending } from './pending';
import type { Edits } from './pending';
import type { FilledValue, ModeColumn, ShownValue, VariableCell, VariableEdit, VariableRow, VariablesView } from './types';
import { variantKeyOf } from './variants';
import { shownPlain, shownVariable, slotType } from './values';

export const NEW_VARIABLE_PREFIX = 'tmp:var:';

export function queryFor(row: VariableRow, cell: VariableCell, column: Pick<ModeColumn, 'target'>, catalog: VariableCatalog): PickerQuery | undefined {
  const type = slotType(row.slot, catalog);
  if (!type) return undefined;
  return {
    field: row.field, type, target: column.target,
    ...(cell.wanted ? { code: cell.wanted } : {}),
    ...(row.slot.kind === 'existing' ? { ownId: row.slot.variableId } : {}),
    ...(cell.before?.name !== undefined ? { currentName: cell.before.name } : {}),
  };
}

/** Values are the same when both point at the same variable, or both are the same plain value. */
export function sameShown(a: ShownValue | undefined, b: ShownValue): boolean {
  if (!a || a.id !== b.id) return false;
  return a.id !== undefined || (a.value !== undefined && b.value !== undefined && valuesEqual(a.value, b.value));
}

export const withoutEdit = (edits: Edits, key: string): Edits => Object.fromEntries(Object.entries(edits).filter(([k]) => k !== key));

/** Going back to the current value removes the edit. */
function put(edits: Edits, view: VariablesView, row: VariableRow, cell: VariableCell, column: ModeColumn, after: ShownValue, write: VariableValue): Edits {
  if (sameShown(cell.before, after)) return withoutEdit(edits, cell.key);
  const edit: VariableEdit = {
    key: cell.key, slot: row.slot, target: column.target, modeName: targetModeName(column.target), label: row.label, field: row.field, state: row.state, variantKey: variantKeyOf(view.variant),
    ...(cell.before ? { before: cell.before } : {}), after, write,
  };
  return { ...edits, [cell.key]: edit };
}

const columnFor = (view: VariablesView, cell: VariableCell): ModeColumn | undefined => view.columns.find((c) => c.id === cell.columnId);

export function editVariable(edits: Edits, view: VariablesView, row: VariableRow, cell: VariableCell, variableId: string, catalog: VariableCatalog): Edits {
  const column = columnFor(view, cell);
  const variable = findVariable(catalog, variableId);
  if (!column || !variable || row.problem || cell.problem) return edits;
  return put(edits, view, row, cell, column, shownVariable(catalog, variable, row.field, column.target), { type: 'alias', id: variable.id });
}

export function editValue(edits: Edits, view: VariablesView, row: VariableRow, cell: VariableCell, value: VariableValue): Edits {
  const column = columnFor(view, cell);
  return !column || row.problem || cell.problem ? edits : put(edits, view, row, cell, column, shownPlain(value), value);
}

interface Matching {
  readonly edits: Edits;
  /** The property that decided a cell (cellId). Another one that uses the same variable cannot take it over. */
  readonly decided: ReadonlyMap<string, string>;
}

/** Cells whose variable is right for one of the properties that use it. */
const settledCells = ({ rows }: VariablesView): ReadonlySet<string> => new Set(rows.flatMap((r) => r.cells.filter((c) => c.status === 'match').map(cellId)));

function matchOnce(from: Matching, view: VariablesView, catalog: VariableCatalog, keep: ReadonlySet<string>): Matching {
  const settled = settledCells(view);
  return view.rows.reduce((acc, row) => row.cells.reduce((inner, cell): Matching => {
    const id = cellId(cell);
    const column = columnFor(view, cell);
    if (cell.status !== 'differs' || !cell.wanted || !column || keep.has(id) || settled.has(id)) return inner;
    if ((inner.decided.get(id) ?? row.key) !== row.key) return inner;
    const query = queryFor(row, cell, column, catalog);
    const exact = query ? pickerList(withPending(catalog, inner.edits, column.target), query).closest.find((o) => o.exact) : undefined;
    return {
      edits: exact ? editVariable(inner.edits, view, row, cell, exact.id, catalog) : editValue(inner.edits, view, row, cell, cell.wanted),
      decided: new Map([...inner.decided, [id, row.key]]),
    };
  }, acc), from);
}

/** Matches only these properties (needKey) again, once. */
export function rematch(edits: Edits, view: VariablesView, catalog: VariableCatalog, only: ReadonlySet<string>): Edits {
  const rows = view.rows.map((r) => ({ ...r, cells: r.cells.filter((c) => only.has(needKey(r, c))) }));
  return matchOnce({ edits, decided: new Map() }, { ...view, rows }, catalog, new Set()).edits;
}

const MAX_PASSES = 4;

/**
 * Every value that differs gets the library variable with exactly the code value, else the code value itself.
 * `keep`: cells (cellId) to leave alone, because their variable is right for another variant.
 * `rebuild` shows the result: a value can point at a variable that the same pass changes, so what differs then is matched again.
 */
export function matchAll(edits: Edits, view: VariablesView, catalog: VariableCatalog, rebuild?: (edits: Edits) => VariablesView | undefined, keep: ReadonlySet<string> = new Set()): Edits {
  const improve = (before: Matching, seen: VariablesView, pass: number): Edits => {
    const next = matchOnce(before, seen, catalog, keep);
    const result = rebuild?.(next.edits);
    if (!result || result.counts.differs === 0 || pass >= MAX_PASSES) return next.edits;
    if (pass > 1 && result.counts.differs >= seen.counts.differs) return before.edits;
    return improve(next, result, pass + 1);
  };
  return improve({ edits, decided: new Map() }, view, 1);
}

function uniqueTargets(edits: readonly VariableEdit[]): CompareTarget[] {
  return [...new Map(edits.map((e) => [targetModeKey(e.target), e.target])).values()];
}

function createModes(targets: readonly CompareTarget[]): ChangeOp[] {
  return targets.flatMap((t): ChangeOp[] => (t.newMode
    ? [{ op: 'create-mode', tempId: t.newMode.tempId, collectionId: t.brandCollectionId, name: t.newMode.name, copyFromModeId: t.brandModeId }]
    : []));
}

/** Names not used in the collection, nor twice among the new variables themselves. */
function freeNames(edits: readonly VariableEdit[], catalog: VariableCatalog): ReadonlyMap<string, string> {
  return edits.reduce<{ names: ReadonlyMap<string, string>; catalog: VariableCatalog }>((acc, { slot, target }) => {
    if (slot.kind !== 'new') return acc;
    const collectionId = target.brandCollectionId;
    const name = uniqueName(acc.catalog, collectionId, slot.name);
    const taken: VariableInfo = { id: slot.key, name, collectionId, resolvedType: slot.resolvedType, scopes: [], codeSyntax: {}, valuesByMode: {} };
    return { names: new Map([...acc.names, [slot.key, name]]), catalog: { ...acc.catalog, variables: [...acc.catalog.variables, taken] } };
  }, { names: new Map(), catalog }).names;
}

/** New variables with a value for every mode of the collection: what the layer shows today, the edit, or what fills the rest. */
function createVariables(edits: readonly VariableEdit[], ids: ReadonlyMap<string, string>, catalog: VariableCatalog, fills: readonly FilledValue[]): ChangeOp[] {
  const first = newVariables(edits);
  const names = freeNames(first, catalog);
  const valueIn = newValueIn(edits, fills);
  return first.flatMap((e): ChangeOp[] => {
    const { slot, target } = e;
    if (slot.kind !== 'new') return [];
    const tempId = ids.get(slot.key) ?? slot.key;
    return [
      {
        op: 'create-variable', tempId, name: names.get(slot.key) ?? slot.name, collectionId: target.brandCollectionId, resolvedType: slot.resolvedType, scopes: slot.scopes,
        values: Object.fromEntries(modesFor(e, edits, catalog).map(({ id }) => [id, valueIn(e, id)])),
      },
      ...(slot.nodeId ? [{ op: 'bind' as const, nodeId: slot.nodeId, field: slot.field, variableId: tempId }] : []),
    ];
  });
}

function writeOp(e: VariableEdit, ids: ReadonlyMap<string, string>): ChangeOp {
  const variableId = e.slot.kind === 'existing' ? e.slot.variableId : ids.get(e.slot.key) ?? e.slot.key;
  const common = { variableId, value: e.write, ...(e.field === 'opacity' ? { field: e.field } : {}) };
  return e.target.extensionCollectionId
    ? { op: 'set-override', collectionId: e.target.extensionCollectionId, parentModeIds: [modeIdOf(e.target)], ...common }
    : { op: 'set-value', modeIds: [modeIdOf(e.target)], ...common };
}

export interface ChangeSetInput {
  readonly edits: readonly VariableEdit[];
  readonly catalog: VariableCatalog;
  readonly fileName: string;
  readonly fileKey?: string;
  readonly pairs: readonly string[];
  readonly createdAt: string;
  /** What the update dialog showed for the modes that were not edited. */
  readonly fills?: readonly FilledValue[];
}

export function changeSetOf({ edits, catalog, fills = fillsOf(edits, catalog), fileName, fileKey, pairs, createdAt }: ChangeSetInput): ChangeSet {
  const newSlots = [...new Set(edits.filter((e) => e.slot.kind === 'new').map((e) => e.slot.key))];
  const ids = new Map(newSlots.map((key, i) => [key, `${NEW_VARIABLE_PREFIX}${i + 1}`]));
  const targets = uniqueTargets(edits);
  const created = createVariables(edits, ids, catalog, fills);
  return {
    version: 1, createdAt, fileName, ...(fileKey ? { fileKey } : {}), targets, pairs,
    // Same order as core/changeset/build: modes, variables, values, then bindings.
    ops: [...createModes(targets), ...created.filter((o) => o.op !== 'bind'), ...edits.map((e) => writeOp(e, ids)), ...created.filter((o) => o.op === 'bind')],
  };
}
