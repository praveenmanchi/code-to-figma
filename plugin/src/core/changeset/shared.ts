// Slots that get (re)bound: every link of the layer property shares one variable and writes its own mode of it.
import { findCollection, findVariable } from '../variables/resolve';
import { valuesEqual } from '../recommend/fields';
import { figmaSeedValue, valueFitsType } from '../recommend/writable';
import { noteShown } from './appearance';
import { addConflict, claim } from './claims';
import { addBind, addCode, addWrite, reject, rowId, writeProblem, type NewVariable, type PlannedRow, type State } from './accumulator';
import { storedValue, writeModes, type Destination } from './destination';
import { entryValue, type Choice, type Slot, type SlotEntry } from './slots';
import type { NewVariableSpec, VariableValue } from '../../shared/spec';

type Outcome = Pick<PlannedRow, 'effect' | 'value' | 'was' | 'problem'>;

/** The value the layer shows now, as the base value of the new variable. */
function literalSeed(slot: Slot, spec: NewVariableSpec): VariableValue | undefined {
  return slot.entries.map((e) => figmaSeedValue(e.diff, spec.resolvedType)).find((v) => v !== undefined);
}

/**
 * Seed per existing mode. A layer that is bound already (to a variable of another collection) can show another value
 * in every mode, so it is read per mode; an unbound layer has one literal value.
 */
function seedsFor(state: State, slot: Slot, spec: NewVariableSpec, dest: Destination, modes: readonly string[]): Map<string, VariableValue> {
  const base = literalSeed(slot, spec) ?? spec.value;
  const diff = slot.entries.find((e) => e.diff?.figma?.variable)?.diff;
  const bound = diff?.figma?.variable ? findVariable(state.catalog, diff.figma.variable.id) : undefined;
  return new Map(modes.map((modeId) => {
    const now = bound && diff ? storedValue(state.catalog, { ...dest, target: { ...dest.target, extensionCollectionId: undefined } }, bound, diff.field, modeId) : undefined;
    return [modeId, now && valueFitsType(now, spec.resolvedType) ? now : base];
  }));
}

/** Suffixes the name when another mapping of this change set already creates a variable called that. */
function freeName(state: State, spec: NewVariableSpec): string {
  const taken = new Set([
    ...state.created.filter((v) => v.spec.collectionId === spec.collectionId).map((v) => v.spec.name.toLowerCase()),
    ...state.catalog.variables.filter((v) => v.collectionId === spec.collectionId).map((v) => v.name.toLowerCase()),
  ]);
  if (!taken.has(spec.name.toLowerCase())) return spec.name;
  let n = 2;
  while (taken.has(`${spec.name}-${n}`.toLowerCase())) n += 1;
  return `${spec.name}-${n}`;
}

function newVariableFor(state: State, slot: Slot, spec: NewVariableSpec, dest: Destination): NewVariable {
  const known = state.created.find((v) => v.mappingId === slot.mappingId && v.spec.collectionId === spec.collectionId && v.wantedName.toLowerCase() === spec.name.toLowerCase());
  const collectionModes = findCollection(state.catalog, spec.collectionId)?.modes.map((m) => m.id) ?? [];
  const modes = collectionModes.length > 0 ? collectionModes : dest.baseModes;
  const variable: NewVariable = known ?? {
    tempId: `tmp:var:${state.created.length + 1}`,
    spec: { ...spec, name: freeName(state, spec) },
    mappingId: slot.mappingId,
    wantedName: spec.name,
    modes,
    seeds: seedsFor(state, slot, spec, dest, modes),
    values: new Map(),
  };
  if (!known) state.created.push(variable);
  // Two layers sharing the variable must agree on the value of the modes no code fills in.
  slot.entries.filter((e) => e.diff?.figma && !e.diff.figma.variable).forEach((e) => {
    const seed = figmaSeedValue(e.diff, spec.resolvedType);
    if (seed) state.ledger = claim(state.ledger, { slot: 'seed', variableId: variable.tempId, modeIds: modes, value: seed }).ledger;
  });
  return variable;
}

const seedOf = (variable: NewVariable, dest: Destination): VariableValue => variable.seeds.get(dest.target.brandModeId) ?? variable.spec.value;

function fillNew(state: State, slot: Slot, entry: SlotEntry, variable: NewVariable): Outcome {
  const { dest, rec } = entry;
  const wanted = entryValue(entry, variable.spec, state.catalog);
  if (wanted.kind === 'problem') {
    reject(state, entry.pair, rec.diffId, variable.tempId, wanted.reason);
    return { effect: 'blocked', problem: wanted.reason };
  }
  const seed = seedOf(variable, dest);
  if (wanted.kind === 'none') return { effect: 'seed', value: seed };
  const modes = writeModes(dest, rec.scope);
  if (dest.extId !== undefined) {
    // The base keeps the seed; the extension needs its own value when that differs or was itself taken from code.
    const inherited = valuesEqual(seed, wanted.value) && literalSeed(slot, variable.spec) !== undefined;
    if (!inherited) return { effect: addWrite(state, dest, variable.tempId, modes, wanted.value), value: wanted.value };
    state.expectations.push({ dest, variableId: variable.tempId, field: entry.diff?.field ?? 'background', value: wanted.value });
    return { effect: 'holds', value: wanted.value };
  }
  const { ledger, freeModes, conflicted } = claim(state.ledger, { slot: dest.slot, variableId: variable.tempId, modeIds: modes, value: wanted.value });
  state.ledger = ledger;
  freeModes.forEach((m) => variable.values.set(m, wanted.value));
  return { effect: conflicted ? 'conflict' : 'write', value: wanted.value };
}

function fillExisting(state: State, entry: SlotEntry, variableId: string): Outcome {
  const { dest, rec, diff } = entry;
  const variable = findVariable(state.catalog, variableId);
  if (!variable || !diff) return { effect: 'none' };
  const wanted = entryValue(entry, variable, state.catalog);
  if (wanted.kind === 'none') return { effect: 'none' };
  const blocked = (reason: string): Outcome => {
    reject(state, entry.pair, rec.diffId, variableId, reason);
    return { effect: 'blocked', problem: reason };
  };
  if (wanted.kind === 'problem') return blocked(wanted.reason);
  const { value } = wanted;
  const stale = writeModes(dest, rec.scope).filter((modeId) => {
    const now = storedValue(state.catalog, dest, variable, diff.field, modeId);
    return now === undefined || !valuesEqual(now, value);
  });
  const problem = stale.length > 0 ? writeProblem(state, dest, variableId, value) : undefined;
  if (problem) return blocked(`${problem}, so it can't hold its own value for this mode`);
  state.expectations.push({ dest, variableId, field: diff.field, value });
  if (stale.length === 0) return { effect: 'holds', value };
  const was = storedValue(state.catalog, dest, variable, diff.field);
  return { effect: addWrite(state, dest, variableId, stale, value, diff.field), value, ...(was ? { was } : {}) };
}

/** True when the row's own action already says what happens. */
function isOwnChoice(entry: SlotEntry, choice: Choice): boolean {
  if (entry.role !== 'write') return false;
  return choice.kind === 'bind'
    ? entry.rec.action === 'bind' && entry.rec.targetVariable?.id === choice.ref.id
    : entry.rec.action === 'create-variable';
}

function noteRivals(state: State, slot: Slot, choice: Choice, variableId: string): void {
  if (choice.rivals.length === 0) return;
  const property = slot.entries.find((e) => e.diff)?.diff?.label;
  const conflicts = addConflict(state.ledger.conflicts, {
    kind: 'binding', variableId, modeIds: [], values: [{ type: 'alias', id: variableId }, ...choice.rivals], ...(property ? { property } : {}),
  });
  state.ledger = { ...state.ledger, conflicts };
}

function variableOf(state: State, slot: Slot, choice: Choice, dest: Destination): { variable: NonNullable<PlannedRow['variable']>; created?: NewVariable } {
  if (choice.kind === 'bind') return { variable: { id: choice.ref.id, name: choice.ref.name, isNew: false } };
  const created = newVariableFor(state, slot, choice.spec, dest);
  return { variable: { id: created.tempId, name: created.spec.name, isNew: true }, created };
}

/** Binds the layer to the chosen variable and gives every participating link its own value in its own mode. */
export function applySharedSlot(state: State, slot: Slot, choice: Choice): void {
  const first = slot.entries.find((e) => e.role === 'write' && e.diff);
  if (!first?.diff) return;
  const { variable, created } = variableOf(state, slot, choice, first.dest);
  noteRivals(state, slot, choice, variable.id);
  const binds = addBind(state, first.diff, variable.id);
  if (!created && binds) noteShown(state, slot, first.dest, variable.id);
  slot.entries.forEach((entry) => {
    const outcome = created ? fillNew(state, slot, entry, created) : fillExisting(state, entry, variable.id);
    if (entry.role !== 'out') addCode(state, entry.dest, variable.id, entry.rec.codeSyntax);
    const { pairId } = entry.pair;
    const { diffId } = entry.rec;
    state.rows.push({ id: rowId(pairId, diffId), pairId, diffId, ...outcome, variable, binds, shared: !isOwnChoice(entry, choice) });
  });
}
