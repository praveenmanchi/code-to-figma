// Per-mode claim ledger used to deduplicate value writes and detect conflicts while building a change set.
import { valuesEqual } from '../recommend/fields';
import type { VariableValue } from '../../shared/spec';

/**
 * 'binding' = rows of one layer property ask for different variables; 'appearance' = binding a layer to an existing
 * variable changes what it shows in modes without a code value; the others ask for different values.
 */
export type ConflictKind = 'value' | 'code-syntax' | 'binding' | 'appearance';

export interface BuildConflict {
  readonly kind: ConflictKind;
  /** The variable written, or (binding) the variable that was chosen for the layer property. */
  readonly variableId: string;
  /** Modes that got contradicting values (temp ids for new modes); code-syntax platforms; empty for 'binding'. */
  readonly modeIds: readonly string[];
  /** Distinct values that were requested; the first one won. 'binding': one alias per requested variable. 'appearance': [after, now]. */
  readonly values: readonly VariableValue[];
  /** 'binding' and 'appearance': the property it is about, e.g. "Corner radius". */
  readonly property?: string;
}

interface Claimed {
  /** As it is written (may be an alias). */
  readonly value: VariableValue;
  /** What it comes down to; equals `value` unless that is an alias. */
  readonly resolved: VariableValue;
}

export interface Ledger {
  /** `${slot}|${variableId}|${modeId}` → value already written. */
  readonly claims: ReadonlyMap<string, Claimed>;
  readonly conflicts: readonly BuildConflict[];
}

export interface ClaimRequest {
  /** 'base', an extension id, 'code' or 'seed': claims of different slots never meet. */
  readonly slot: string;
  readonly variableId: string;
  readonly modeIds: readonly string[];
  readonly value: VariableValue;
  /** The concrete value behind an alias, so an alias and a literal with the same outcome do not conflict. */
  readonly resolved?: VariableValue;
}

export interface ClaimResult {
  readonly ledger: Ledger;
  /** Modes not written yet: the op should be emitted for these only (empty = drop the op). */
  readonly freeModes: readonly string[];
  /** Another value was already claimed for at least one of the modes. */
  readonly conflicted: boolean;
}

export const emptyLedger = (): Ledger => ({ claims: new Map(), conflicts: [] });

const keyOf = (slot: string, variableId: string, modeId: string): string => `${slot}|${variableId}|${modeId}`;

export function claimedValue(ledger: Ledger, slot: string, variableId: string, modeId: string): VariableValue | undefined {
  return ledger.claims.get(keyOf(slot, variableId, modeId))?.value;
}

const unique = <T>(items: readonly T[]): T[] => [...new Set(items)];

/** True when the two can be one entry with the modes of both. */
function mergeable(a: BuildConflict, b: BuildConflict): boolean {
  if (a.kind !== b.kind || a.kind === 'binding' || a.variableId !== b.variableId) return false;
  const compared = a.kind === 'appearance' ? a.values : a.values.slice(0, 1);
  return a.property === b.property && compared.length > 0 && compared.every((v, i) => b.values[i] !== undefined && valuesEqual(v, b.values[i]));
}

/** Adds a contradiction to the entry with the same variable and winning value, or as a new entry. */
export function addConflict(conflicts: readonly BuildConflict[], next: BuildConflict): readonly BuildConflict[] {
  const existing = conflicts.find((c) => mergeable(c, next));
  if (!existing) return [...conflicts, next];
  const added = next.values.filter((v) => !existing.values.some((e) => valuesEqual(e, v)));
  const merged: BuildConflict = { ...existing, modeIds: unique([...existing.modeIds, ...next.modeIds]), values: [...existing.values, ...added] };
  return conflicts.map((c) => (c === existing ? merged : c));
}

/** Claims (slot, variable, modes) for a value. Same value = duplicate (dropped), different value = conflict (first wins). */
export function claim(ledger: Ledger, request: ClaimRequest): ClaimResult {
  const { slot, variableId, value } = request;
  const resolved = request.resolved ?? value;
  const claims = new Map(ledger.claims);
  let conflicts = ledger.conflicts;
  const freeModes: string[] = [];
  for (const modeId of new Set(request.modeIds)) {
    const key = keyOf(slot, variableId, modeId);
    const prior = claims.get(key);
    if (prior === undefined) {
      claims.set(key, { value, resolved });
      freeModes.push(modeId);
    } else if (!valuesEqual(prior.resolved, resolved)) {
      conflicts = addConflict(conflicts, { kind: slot === 'code' ? 'code-syntax' : 'value', variableId, modeIds: [modeId], values: [prior.value, value] });
    }
  }
  return { ledger: { claims, conflicts }, freeModes, conflicted: conflicts !== ledger.conflicts };
}
