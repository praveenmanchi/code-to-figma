// Applies a change set to the mock catalog (dev bridge, tests), so a second audit sees the created modes and new values.
import type { ApplyResult, ChangeOp, ChangeSet, VariableCatalog, VariableInfo, VariableValue } from '../../shared/spec';
import type { CollectionSummary } from '../../shared/types';

type Ids = Readonly<Record<string, string>>;
type Op<K extends ChangeOp['op']> = Extract<ChangeOp, { op: K }>;

interface Applied {
  readonly catalog: VariableCatalog;
  /** temp id → real id. */
  readonly ids: Ids;
}

const real = (ids: Ids, id: string): string => ids[id] ?? id;
const realValue = (ids: Ids, value: VariableValue): VariableValue => (value.type === 'alias' ? { ...value, id: real(ids, value.id) } : value);

const mapVariables = (catalog: VariableCatalog, update: (v: VariableInfo) => VariableInfo): VariableCatalog => ({ ...catalog, variables: catalog.variables.map(update) });

/** An extension with a mirrored mode per parent mode. */
export function extensionOf(parent: CollectionSummary | undefined, id: string, name: string, parentId: string): CollectionSummary {
  return {
    id, name, isExtension: true, parentId, variableCount: 0, overrideCount: 0,
    modes: (parent?.modes ?? []).map((m, i) => ({ id: `${id}:${i}`, name: m.name, parentModeId: m.id })),
  };
}

function createExtension({ catalog, ids }: Applied, op: Op<'create-extension'>, id: string): Applied {
  const parent = catalog.collections.find((c) => c.id === op.parentCollectionId);
  return { catalog: { ...catalog, collections: [...catalog.collections, extensionOf(parent, id, op.name, op.parentCollectionId)] }, ids: { ...ids, [op.tempId]: id } };
}

/** Adds the mode with a copy of every value of `copyFromModeId`; extensions of the collection get the mirrored mode. */
function createMode({ catalog, ids }: Applied, op: Op<'create-mode'>, id: string): Applied {
  const collectionId = real(ids, op.collectionId);
  const from = real(ids, op.copyFromModeId);
  const collections = catalog.collections.map((c) => {
    if (c.id === collectionId) return { ...c, modes: [...c.modes, { id, name: op.name }] };
    return c.parentId === collectionId ? { ...c, modes: [...c.modes, { id: `${c.id}:${id}`, name: op.name, parentModeId: id }] } : c;
  });
  const next = mapVariables({ ...catalog, collections }, (v) => {
    const value = v.valuesByMode[from];
    return v.collectionId === collectionId && value ? { ...v, valuesByMode: { ...v.valuesByMode, [id]: value } } : v;
  });
  return { catalog: next, ids: { ...ids, [op.tempId]: id } };
}

function createVariable({ catalog, ids }: Applied, op: Op<'create-variable'>, id: string): Applied {
  const valuesByMode = Object.fromEntries(Object.entries(op.values).map(([mode, value]) => [real(ids, mode), realValue(ids, value)]));
  const created: VariableInfo = { id, name: op.name, collectionId: real(ids, op.collectionId), resolvedType: op.resolvedType, scopes: op.scopes, codeSyntax: {}, valuesByMode };
  return { catalog: { ...catalog, variables: [...catalog.variables, created] }, ids: { ...ids, [op.tempId]: id } };
}

function setOverride(catalog: VariableCatalog, op: Op<'set-override'>, ids: Ids): VariableCatalog {
  const extId = real(ids, op.collectionId);
  const varId = real(ids, op.variableId);
  const parents = op.parentModeIds.map((m) => real(ids, m));
  const modes = (catalog.collections.find((c) => c.id === extId)?.modes ?? []).filter((m) => m.parentModeId !== undefined && parents.includes(m.parentModeId));
  const written = Object.fromEntries(modes.map((m) => [m.id, realValue(ids, op.value)]));
  const extension = catalog.overrides[extId] ?? {};
  return { ...catalog, overrides: { ...catalog.overrides, [extId]: { ...extension, [varId]: { ...extension[varId], ...written } } } };
}

function setValue(catalog: VariableCatalog, op: Op<'set-value'>, ids: Ids): VariableCatalog {
  const varId = real(ids, op.variableId);
  const written = Object.fromEntries(op.modeIds.map((m) => [real(ids, m), realValue(ids, op.value)]));
  return mapVariables(catalog, (v) => (v.id === varId ? { ...v, valuesByMode: { ...v.valuesByMode, ...written } } : v));
}

function setCodeSyntax(catalog: VariableCatalog, op: Op<'set-code-syntax'>, ids: Ids): VariableCatalog {
  const varId = real(ids, op.variableId);
  return mapVariables(catalog, (v) => (v.id === varId ? { ...v, codeSyntax: { ...v.codeSyntax, [op.platform]: op.value } } : v));
}

/** `serial` keeps ids of several applies apart. */
function applyOp(acc: Applied, op: ChangeOp, serial: string): Applied {
  switch (op.op) {
    case 'create-extension':
      return createExtension(acc, op, `VariableCollectionId:9:${serial}`);
    case 'create-mode':
      return createMode(acc, op, `9:${serial}`);
    case 'create-variable':
      return createVariable(acc, op, `VariableID:new:${serial}`);
    case 'set-override':
      return { ...acc, catalog: setOverride(acc.catalog, op, acc.ids) };
    case 'set-value':
      return { ...acc, catalog: setValue(acc.catalog, op, acc.ids) };
    case 'set-code-syntax':
      return { ...acc, catalog: setCodeSyntax(acc.catalog, op, acc.ids) };
    case 'bind':
      return acc; // Bindings live on layers, not in the catalog; see mockBindings.ts.
  }
}

/** Everything the catalog holds: extensions, modes, variables, values, overrides and code syntax. */
export function applyToCatalog(catalog: VariableCatalog, cs: ChangeSet): { catalog: VariableCatalog; result: ApplyResult } {
  const base = catalog.collections.length + catalog.variables.length + catalog.collections.reduce((n, c) => n + c.modes.length, 0);
  const out = cs.ops.reduce<Applied>((acc, op, i) => applyOp(acc, op, String(base + i)), { catalog, ids: {} });
  return { catalog: out.catalog, result: { applied: cs.ops.length, skipped: [], createdIds: out.ids } };
}
