// Pure change-set builder: selected recommendations of every link → ordered, deduplicated ChangeOps.
// Order: create-extension → create-mode → create-variable → set-override / set-value → bind → set-code-syntax.
// Rows are planned per Figma layer property over all links (rule 8), never link by link.
import { findVariable } from '../variables/resolve';
import { valuesEqual } from '../recommend/fields';
import { addCode, addWrite, newState, reject, rowId, writeProblem, type BuildRejection, type PlannedRow, type State } from './accumulator';
import { applyAppearance } from './appearance';
import { addConflict, type BuildConflict } from './claims';
import { destinationOf, storedValue, valueAfter, writeModes, type Destination } from './destination';
import { applySharedSlot } from './shared';
import { chooseVariable, entryValue, groupSlots, type BuildPair, type Slot, type SlotEntry } from './slots';
import type { ChangeOp, ChangeSet, CompareTarget, VariableCatalog, VariableValue } from '../../shared/spec';

export type { BuildConflict, ConflictKind } from './claims';
export type { BuildRejection, PlannedRow, RowEffect } from './accumulator';
export type { BuildPair } from './slots';
export { rowId as plannedRowId } from './accumulator';
export { conflictMessage, summarizeChangeSet, type ChangeSummaryItem, type ChangeSummaryKind } from './summary';

export const EXTENSION_TEMP_ID = 'tmp:ext';

export interface BuildInput {
  readonly catalog: VariableCatalog;
  readonly fileName: string;
  readonly fileKey?: string;
  readonly now: string;
  readonly pairs: readonly BuildPair[];
}

export interface BuildResult {
  readonly changeSet: ChangeSet;
  readonly conflicts: readonly BuildConflict[];
  readonly rejected: readonly BuildRejection[];
  /** What happens to each row, one per recommendation, in slot order. */
  readonly rows: readonly PlannedRow[];
}

type CreateExtension = Extract<ChangeOp, { op: 'create-extension' }>;
type CreateMode = Extract<ChangeOp, { op: 'create-mode' }>;

const uniqueBy = <T>(items: readonly T[], key: (item: T) => string): T[] => items.filter((item, i) => items.findIndex((o) => key(o) === key(item)) === i);

/** Extensions the targets ask to create (old change sets only), one per parent and name. */
function extensionOps(targets: readonly CompareTarget[]): CreateExtension[] {
  const wanted = targets.flatMap((t) => (t.createExtensionName !== undefined && !t.extensionCollectionId ? [{ parentCollectionId: t.brandCollectionId, name: t.createExtensionName }] : []));
  return uniqueBy(wanted, (w) => `${w.parentCollectionId}|${w.name}`)
    .map((w, i) => ({ op: 'create-extension', tempId: i === 0 ? EXTENSION_TEMP_ID : `${EXTENSION_TEMP_ID}:${i + 1}`, ...w }));
}

/** Every new mode a link is represented by; it is created even when all its values equal the baseline's. */
function modeOps(targets: readonly CompareTarget[]): CreateMode[] {
  const ops = targets.flatMap((t): CreateMode[] => (t.newMode ? [{ op: 'create-mode', tempId: t.newMode.tempId, collectionId: t.brandCollectionId, name: t.newMode.name, copyFromModeId: t.brandModeId }] : []));
  return uniqueBy(ops, (o) => o.tempId);
}

function valueToWrite(entry: SlotEntry): { readonly variableId: string; readonly value: VariableValue } | undefined {
  const { rec, role } = entry;
  if (role !== 'write' || !rec.variable) return undefined;
  if (rec.action === 'override' && rec.value) return { variableId: rec.variable.id, value: rec.value };
  if (rec.action === 'alias' && rec.targetVariable) return { variableId: rec.variable.id, value: { type: 'alias', id: rec.targetVariable.id } };
  return undefined;
}

/** A matching row writes nothing, but relies on the bound variable keeping its value. */
function expectMatch(state: State, entry: SlotEntry): void {
  const variable = entry.diff?.figma?.variable ? findVariable(state.catalog, entry.diff.figma.variable.id) : undefined;
  if (!variable || !entry.diff || entry.role !== 'follow' || entry.diff.status !== 'match') return;
  const wanted = entryValue(entry, variable, state.catalog);
  if (wanted.kind !== 'value') return;
  // "Match" has a tolerance: a value that stays as it is stays a match.
  const now = storedValue(state.catalog, entry.dest, variable, entry.diff.field);
  state.expectations.push({ dest: entry.dest, variableId: variable.id, field: entry.diff.field, value: now ?? wanted.value });
}

/** The slot keeps its variable: each link writes to its own mode of it. */
function applyOwnRow(state: State, entry: SlotEntry): void {
  const { pair, rec, dest, diff } = entry;
  const ref = rec.variable ?? diff?.figma?.variable;
  const row = { id: rowId(pair.pairId, rec.diffId), pairId: pair.pairId, diffId: rec.diffId, binds: false, shared: false, ...(ref ? { variable: { id: ref.id, name: ref.name, isNew: false } } : {}) };
  const write = valueToWrite(entry);
  if (!write) {
    expectMatch(state, entry);
    return void state.rows.push({ ...row, effect: 'none' });
  }
  const problem = writeProblem(state, dest, write.variableId, write.value);
  if (problem) {
    reject(state, pair, rec.diffId, write.variableId, problem);
    return void state.rows.push({ ...row, effect: 'blocked', problem });
  }
  const effect = addWrite(state, dest, write.variableId, writeModes(dest, rec.scope), write.value, diff?.field);
  addCode(state, dest, write.variableId, rec.codeSyntax);
  if (write.value.type === 'alias' && rec.value && diff) state.expectations.push({ dest, variableId: write.variableId, field: diff.field, value: rec.value });
  state.rows.push({ ...row, effect, value: write.value });
}

function applySlot(state: State, slot: Slot): void {
  const choice = chooseVariable(slot, state.catalog);
  if (choice) applySharedSlot(state, slot, choice);
  else slot.entries.forEach((entry) => applyOwnRow(state, entry));
}

/** Rows that rely on a value another row changes (directly or through an alias) are contradictions too. */
function checkExpectations(state: State): void {
  state.expectations.forEach(({ dest, variableId, field, value }) => {
    const after = valueAfter(state.catalog, state.ledger, dest, variableId, field);
    if (after === undefined || valuesEqual(after, value)) return;
    const conflicts = addConflict(state.ledger.conflicts, { kind: 'value', variableId, modeIds: [dest.ownMode], values: [after, value] });
    state.ledger = { ...state.ledger, conflicts };
  });
}

/**
 * Ops of the new variables. Existing modes go into the create op; every new mode of the collection gets its own
 * set-value, so a mode that can't be created does not take the variable down with it.
 */
function createOps(state: State, modes: readonly CreateMode[]): { creates: ChangeOp[]; modeWrites: ChangeOp[] } {
  const creates = state.created.map((v): ChangeOp => ({
    op: 'create-variable', tempId: v.tempId, name: v.spec.name, collectionId: v.spec.collectionId, resolvedType: v.spec.resolvedType, scopes: v.spec.scopes,
    values: Object.fromEntries(v.modes.map((m) => [m, v.values.get(m) ?? v.seeds.get(m) ?? v.spec.value])),
  }));
  const modeWrites = state.created.flatMap((v) => modes.filter((m) => m.collectionId === v.spec.collectionId).map((m): ChangeOp => ({
    op: 'set-value', variableId: v.tempId, modeIds: [m.tempId], value: v.values.get(m.tempId) ?? v.seeds.get(m.copyFromModeId) ?? v.spec.value,
  })));
  return { creates, modeWrites };
}

export function buildChangeSet(input: BuildInput): BuildResult {
  const targets = uniqueBy(input.pairs.map((p) => p.target), (t) => JSON.stringify([
    t.brandCollectionId, t.brandModeId, t.newMode?.tempId, t.platform, t.extensionCollectionId, t.createExtensionName, t.scope.dimensions, t.scope.colors,
  ]));
  const extensions = extensionOps(targets);
  const modes = modeOps(targets);
  const destOf = ({ target }: BuildPair): Destination => destinationOf(
    target, input.catalog, extensions.find((e) => e.parentCollectionId === target.brandCollectionId && e.name === target.createExtensionName)?.tempId,
  );
  const state = newState(input.catalog);
  groupSlots(input.pairs, destOf).forEach((slot) => applySlot(state, slot));
  checkExpectations(state);
  const rows = applyAppearance(state);
  const usedExtensions = extensions.filter((e) => state.writes.some((w) => w.op === 'set-override' && w.collectionId === e.tempId));
  const { creates, modeWrites } = createOps(state, modes);
  const changeSet: ChangeSet = {
    version: 1,
    createdAt: input.now,
    ...(input.fileKey !== undefined ? { fileKey: input.fileKey } : {}),
    fileName: input.fileName,
    targets,
    pairs: input.pairs.map((p) => p.pairId),
    ops: [...usedExtensions, ...modes, ...creates, ...modeWrites, ...state.writes, ...state.binds, ...state.codes],
  };
  return { changeSet, conflicts: state.ledger.conflicts, rejected: state.rejected, rows };
}

/**
 * What applying will do, by row id (`${pairId}|${diffId}`): the variable the links of a mapping really share, and the
 * value each mode ends up with. The same run as buildChangeSet, so the table can't disagree with the change set.
 */
export function previewRows(catalog: VariableCatalog, pairs: readonly BuildPair[]): ReadonlyMap<string, PlannedRow> {
  return new Map(buildChangeSet({ catalog, pairs, fileName: '', now: '' }).rows.map((r) => [r.id, r]));
}
