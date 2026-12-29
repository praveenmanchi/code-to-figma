// Pure variable resolution against a VariableCatalog: aliases, brand modes and platform-extension overrides.
import type { VariableCatalog, VariableInfo, VariableValue } from '../../shared/spec';
import type { CollectionSummary } from '../../shared/types';

/** Where to read a value: a base-collection mode, optionally through an extension of that collection. */
export interface ResolveTarget {
  /** Brand (base) collection mode id. */
  readonly modeId: string;
  /** Platform extension whose overrides win over base values. */
  readonly extensionCollectionId?: string;
}

export interface Resolved {
  readonly value: Exclude<VariableValue, { type: 'alias' }>;
  /** Variable ids walked, first = the requested one. */
  readonly chain: readonly string[];
  /** True when the final value came from an extension override. */
  readonly overridden: boolean;
}

const MAX_DEPTH = 16;

/** Lists of variables are never changed in place, so each is only gone through once. */
const byId = new WeakMap<readonly VariableInfo[], ReadonlyMap<string, VariableInfo>>();

export function findVariable(catalog: VariableCatalog, id: string): VariableInfo | undefined {
  const known = byId.get(catalog.variables) ?? new Map([...catalog.variables].reverse().map((v) => [v.id, v]));
  byId.set(catalog.variables, known);
  return known.get(id);
}

export function findCollection(catalog: VariableCatalog, id: string): CollectionSummary | undefined {
  return catalog.collections.find((c) => c.id === id);
}

/** Extension mode id that inherits from the given parent (brand) mode. */
export function extensionModeFor(catalog: VariableCatalog, extensionId: string, parentModeId: string): string | undefined {
  return findCollection(catalog, extensionId)?.modes.find((m) => m.parentModeId === parentModeId)?.id;
}

/** Raw value of a variable for a base mode, honouring an extension override when one exists. */
export function rawValue(catalog: VariableCatalog, variable: VariableInfo, target: ResolveTarget): { value?: VariableValue; overridden: boolean } {
  if (target.extensionCollectionId) {
    const extMode = extensionModeFor(catalog, target.extensionCollectionId, target.modeId);
    const override = extMode ? catalog.overrides[target.extensionCollectionId]?.[variable.id]?.[extMode] : undefined;
    if (override) return { value: override, overridden: true };
  }
  const own = variable.valuesByMode[target.modeId];
  if (own) return { value: own, overridden: false };
  // A variable from another collection (e.g. Primitives) has its own modes: use its first mode.
  const first = findCollection(catalog, variable.collectionId)?.modes[0]?.id;
  const fallback = first ? variable.valuesByMode[first] : Object.values(variable.valuesByMode)[0];
  return { value: fallback, overridden: false };
}

/** Follows aliases until a concrete value. Returns undefined for unknown ids, missing values or cycles. */
export function resolveVariable(catalog: VariableCatalog, id: string, target: ResolveTarget): Resolved | undefined {
  const chain: string[] = [];
  let currentId = id;
  let overridden = false;
  for (let depth = 0; depth < MAX_DEPTH; depth++) {
    if (chain.includes(currentId)) return undefined;
    chain.push(currentId);
    const variable = findVariable(catalog, currentId);
    if (!variable) return undefined;
    const raw = rawValue(catalog, variable, target);
    overridden = overridden || raw.overridden;
    if (!raw.value) return undefined;
    if (raw.value.type !== 'alias') return { value: raw.value, chain, overridden };
    currentId = raw.value.id;
  }
  return undefined;
}
