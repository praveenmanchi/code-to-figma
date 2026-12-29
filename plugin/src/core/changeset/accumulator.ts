// Accumulator for buildChangeSet: value writes, layer bindings, code syntax and per-row outcomes.
import { findVariable } from '../variables/resolve';
import { brandWriteProblem, valueFitsType } from '../recommend/writable';
import { claim, emptyLedger, type Ledger } from './claims';
import { storedValue, type Destination } from './destination';
import type { BuildPair } from './slots';
import type { ChangeOp, NewVariableSpec, PropertyDiff, SpecField, VariableCatalog, VariableValue } from '../../shared/spec';

/** A write that was dropped because Figma would reject it (and fail the whole atomic POST). */
export interface BuildRejection {
  readonly pairId: string;
  readonly diffId: string;
  readonly variableId: string;
  readonly reason: string;
}

/**
 * What happens to one row's mode: 'write' = its value is written; 'holds' = the variable already has it;
 * 'seed' = the new variable gets the current Figma value there; 'conflict' = another row wrote a different value first;
 * 'blocked' = Figma would reject the write; 'changed' = nothing is written for this row, but its layer gets bound to a
 * variable that shows another value in its mode; 'none' = nothing happens in this row's mode.
 */
export type RowEffect = 'write' | 'holds' | 'seed' | 'conflict' | 'blocked' | 'changed' | 'none';

/** What applying the change set does for one row of the mapping table. */
export interface PlannedRow {
  /** `${pairId}|${diffId}`. */
  readonly id: string;
  readonly pairId: string;
  readonly diffId: string;
  readonly effect: RowEffect;
  /** The variable the layer property uses after apply (a temp id while it is new). */
  readonly variable?: { readonly id: string; readonly name: string; readonly isNew: boolean };
  /** Value of the row's mode after apply, for 'write', 'holds', 'seed' and 'changed' (0–1 for opacity; may be an alias). */
  readonly value?: VariableValue;
  /** Value that is replaced: what the shared variable holds now ('write'), or what the layer shows now ('changed'). */
  readonly was?: VariableValue;
  /** The layer gets (re)bound to `variable`. */
  readonly binds: boolean;
  /** The variable was settled by another link's row, not by this row's own action. */
  readonly shared: boolean;
  /** Why the row is blocked. */
  readonly problem?: string;
}

type Op<K extends ChangeOp['op']> = Extract<ChangeOp, { op: K }>;

/** A variable to create; its values are collected first because several links fill in their own mode. */
export interface NewVariable {
  readonly tempId: string;
  readonly spec: NewVariableSpec;
  readonly mappingId: string;
  /** The name asked for; `spec.name` may carry a suffix. */
  readonly wantedName: string;
  /** Existing modes of its collection. */
  readonly modes: readonly string[];
  readonly seeds: ReadonlyMap<string, VariableValue>;
  /** Mode id (existing or temp) → code value. */
  readonly values: Map<string, VariableValue>;
}

/** The link's row relies on the variable holding this value, although it writes nothing itself. */
export interface Expectation {
  readonly dest: Destination;
  readonly variableId: string;
  readonly field: SpecField;
  readonly value: VariableValue;
}

/** What the layer shows now in a mode without a code value; binding it to an existing variable may change that. */
export interface Shown {
  readonly dest: Destination;
  readonly variableId: string;
  readonly field: SpecField;
  readonly property: string;
  readonly now: VariableValue;
  /** Row of the link; absent for a mode that no link uses. */
  readonly rowId?: string;
}

/** Local accumulator; never escapes buildChangeSet. */
export interface State {
  readonly catalog: VariableCatalog;
  ledger: Ledger;
  readonly created: NewVariable[];
  readonly writes: (Op<'set-override'> | Op<'set-value'>)[];
  readonly binds: Op<'bind'>[];
  readonly codes: Op<'set-code-syntax'>[];
  readonly rejected: BuildRejection[];
  readonly expectations: Expectation[];
  readonly shown: Shown[];
  readonly rows: PlannedRow[];
}

export function newState(catalog: VariableCatalog): State {
  return { catalog, ledger: emptyLedger(), created: [], writes: [], binds: [], codes: [], rejected: [], expectations: [], shown: [], rows: [] };
}

export const rowId = (pairId: string, diffId: string): string => `${pairId}|${diffId}`;

export function reject(state: State, pair: BuildPair, diffId: string, variableId: string, reason: string): void {
  state.rejected.push({ pairId: pair.pairId, diffId, variableId, reason });
}

/** Why a write to a variable would be rejected by Figma, or undefined when it is valid. Temp ids are always valid. */
export function writeProblem(state: State, dest: Destination, variableId: string, value: VariableValue): string | undefined {
  if (variableId.startsWith('tmp:')) return undefined;
  const variable = findVariable(state.catalog, variableId);
  const problem = brandWriteProblem(state.catalog, dest.target, variable);
  if (problem || !variable) return problem ?? 'unknown variable';
  return valueFitsType(value, variable.resolvedType) ? undefined : `${variable.name} is ${variable.resolvedType}; a ${value.type} value can't be written`;
}

/** Writes a value to modes of the destination, except those another row already wrote. */
export function addWrite(state: State, dest: Destination, variableId: string, modes: readonly string[], value: VariableValue, field?: SpecField): 'write' | 'conflict' {
  const alias = value.type === 'alias' && field ? findVariable(state.catalog, value.id) : undefined;
  const resolved = alias && field ? storedValue(state.catalog, dest, alias, field) : undefined;
  const { ledger, freeModes, conflicted } = claim(state.ledger, { slot: dest.slot, variableId, modeIds: modes, value, resolved });
  state.ledger = ledger;
  if (freeModes.length > 0) {
    const scale = field === 'opacity' && value.type === 'number' ? { field } : {};
    state.writes.push(
      dest.extId
        ? { op: 'set-override', variableId, collectionId: dest.extId, parentModeIds: freeModes, value, ...scale }
        : { op: 'set-value', variableId, modeIds: freeModes, value, ...scale },
    );
  }
  return conflicted ? 'conflict' : 'write';
}

/** Binds the layer once; returns false when the property has no layer. */
export function addBind(state: State, diff: PropertyDiff, variableId: string): boolean {
  const nodeId = diff.figma?.nodeId;
  if (!nodeId) return false;
  if (!state.binds.some((b) => b.nodeId === nodeId && b.field === diff.field)) {
    state.binds.push({ op: 'bind', nodeId, field: diff.field, variableId });
  }
  return true;
}

export function addCode(state: State, dest: Destination, variableId: string, syntax: string | undefined): void {
  const value = syntax?.trim();
  if (!value) return;
  if (findVariable(state.catalog, variableId)?.codeSyntax[dest.platform] === value) return;
  const { ledger, freeModes } = claim(state.ledger, { slot: 'code', variableId, modeIds: [dest.platform], value: { type: 'string', value } });
  state.ledger = ledger;
  if (freeModes.length > 0) state.codes.push({ op: 'set-code-syntax', variableId, platform: dest.platform, value });
}
