// ChangeSet → body for POST /v1/files/:key/variables (REST path, Enterprise).
import { opacityBoundIds, opacityToVariable, writesOpacityScale } from '../figma/opacityScale';
import { buildCreateExtensionBody } from '../figma/summaries';
import { extensionModeFor, findCollection, findVariable } from '../variables/resolve';
import type {
  PostVariableChange,
  PostVariableCollectionChange,
  PostVariableModeChange,
  PostVariableModeValue,
  PostVariablesBody,
} from '../figma/restTypes';
import { valueFitsType } from '../recommend/writable';
import type { ChangeOp, ChangeSet, CodeSyntaxPlatform, VariableCatalog, VariableType, VariableValue } from '../../shared/spec';

export interface RestSkip {
  readonly index: number;
  readonly reason: string;
}

export interface RestConversion {
  readonly body: PostVariablesBody;
  readonly skipped: readonly RestSkip[];
}

export const BIND_SKIP_REASON = 'Layer bindings need the plugin running in the library file';
const REMOTE_REASON = "Remote (library) variables can't be written from this file";

/** Local accumulator; never escapes toRestBody. */
interface Acc {
  readonly collections: PostVariableCollectionChange[];
  readonly modes: PostVariableModeChange[];
  readonly variables: PostVariableChange[];
  readonly values: PostVariableModeValue[];
  /** Raw baseline values of new modes; a later write to the same variable and mode replaces its copy. */
  readonly copies: PostVariableModeValue[];
  /** temp mode id → collection it is created in. */
  readonly tempModes: Map<string, string>;
  readonly skipped: RestSkip[];
  /** temp extension id → (parent mode id → temp mode id). */
  readonly extModes: Map<string, Readonly<Record<string, string>>>;
  /** temp extension id → parent collection id. */
  readonly extParents: Map<string, string>;
  /** temp variable id → owning collection and type. */
  readonly tempVars: Map<string, Owner>;
  /** Variables (real or temp) the change set binds to layer opacity: their values go in on 0–100. */
  readonly opacityIds: ReadonlySet<string>;
}

interface Owner {
  readonly collectionId: string;
  readonly resolvedType: VariableType;
  readonly scopes: readonly string[];
}

/** REST JSON for a change-set value; `opacity` puts a 0–1 number on the 0–100 opacity-variable scale. */
export function toRestValue(value: VariableValue, opacity = false): unknown {
  switch (value.type) {
    case 'color': return { r: value.r, g: value.g, b: value.b, a: value.a };
    case 'alias': return { type: 'VARIABLE_ALIAS', id: value.id };
    case 'number': return opacity ? opacityToVariable(value.value) : value.value;
    default: return value.value;
  }
}

/** Same rule as main/apply: bound to opacity in this change set, or a FLOAT variable scoped to OPACITY. */
function restValueFor(acc: Acc, catalog: VariableCatalog, variableId: string, value: VariableValue): unknown {
  return toRestValue(value, writesOpacityScale(variableId, acc.opacityIds, ownerOf(acc, catalog, variableId)));
}

/** Reason the variable can't be written, or undefined when it can (known local or created in this body). */
function variableProblem(acc: Acc, catalog: VariableCatalog, id: string): string | undefined {
  if (acc.tempVars.has(id)) return undefined;
  const variable = findVariable(catalog, id);
  if (!variable) return `Unknown variable ${id}`;
  return variable.remote || findCollection(catalog, variable.collectionId)?.remote ? REMOTE_REASON : undefined;
}

function createExtension(acc: Acc, catalog: VariableCatalog, op: Extract<ChangeOp, { op: 'create-extension' }>, index: number): void {
  const parent = findCollection(catalog, op.parentCollectionId);
  if (!parent) return void acc.skipped.push({ index, reason: `Parent collection ${op.parentCollectionId} not found` });
  if (parent.remote) return void acc.skipped.push({ index, reason: "Remote (library) collections can't be extended from this file" });
  const change = buildCreateExtensionBody(parent, op.name).variableCollections?.[0];
  if (!change) return void acc.skipped.push({ index, reason: 'Could not build the extension request' });
  const mapping = Object.fromEntries(Object.entries(change.initialModeIdToParentModeIdMapping ?? {}).map(([parentMode, temp]) => [parentMode, `${op.tempId}:${temp}`]));
  acc.collections.push({ ...change, id: op.tempId, initialModeIdToParentModeIdMapping: mapping });
  acc.extModes.set(op.tempId, mapping);
  acc.extParents.set(op.tempId, op.parentCollectionId);
}

/**
 * A new mode plus the baseline value of every variable of the collection. The values are the ones Figma stores, so they
 * go back unconverted (opacity is on 0–100 already) and aliases stay aliases.
 */
function createMode(acc: Acc, catalog: VariableCatalog, op: Extract<ChangeOp, { op: 'create-mode' }>, index: number): void {
  const skip = (reason: string): void => void acc.skipped.push({ index, reason });
  const collection = findCollection(catalog, op.collectionId);
  if (!collection) return skip(`Collection ${op.collectionId} not found`);
  if (collection.remote) return skip(REMOTE_REASON);
  if (collection.isExtension) return skip(`${collection.name} is an extended collection; new modes can only be created in a base collection`);
  if (!collection.modes.some((m) => m.id === op.copyFromModeId)) return skip(`Mode ${op.copyFromModeId} is not a mode of ${collection.name}`);
  if (collection.modes.some((m) => m.name === op.name)) return skip(`${collection.name} already has a mode named “${op.name}”`);
  const owned = catalog.variables.filter((v) => v.collectionId === op.collectionId);
  const empty = owned.find((v) => v.valuesByMode[op.copyFromModeId] === undefined);
  if (empty) return skip(`${empty.name} has no value to copy into the new mode`);
  acc.modes.push({ action: 'CREATE', id: op.tempId, name: op.name, variableCollectionId: op.collectionId });
  acc.tempModes.set(op.tempId, op.collectionId);
  owned.forEach((v) => acc.copies.push({ variableId: v.id, modeId: op.tempId, value: toRestValue(v.valuesByMode[op.copyFromModeId]) }));
}

/** Why a base value can't go into a mode, or undefined when it can. */
function modeProblem(acc: Acc, catalog: VariableCatalog, collectionId: string, modeId: string): string | undefined {
  const created = acc.tempModes.get(modeId);
  if (created === collectionId) return undefined;
  if (created === undefined && modeId.startsWith('tmp:')) return 'The new mode it is written to can’t be created';
  const modes = findCollection(catalog, collectionId)?.modes;
  return modes && !modes.some((m) => m.id === modeId) ? `Mode ${modeId} is not a mode of the variable's collection` : undefined;
}

function firstModeProblem(acc: Acc, catalog: VariableCatalog, collectionId: string, modeIds: readonly string[]): string | undefined {
  return modeIds.map((m) => modeProblem(acc, catalog, collectionId, m)).find((p) => p !== undefined);
}

function createVariable(acc: Acc, catalog: VariableCatalog, op: Extract<ChangeOp, { op: 'create-variable' }>, index: number): void {
  const collection = findCollection(catalog, op.collectionId);
  if (!collection) return void acc.skipped.push({ index, reason: `Collection ${op.collectionId} not found` });
  if (collection.remote) return void acc.skipped.push({ index, reason: REMOTE_REASON });
  const problem = firstModeProblem(acc, catalog, op.collectionId, Object.keys(op.values));
  if (problem) return void acc.skipped.push({ index, reason: problem });
  acc.variables.push({ action: 'CREATE', id: op.tempId, name: op.name, variableCollectionId: op.collectionId, resolvedType: op.resolvedType, scopes: op.scopes });
  acc.tempVars.set(op.tempId, { collectionId: op.collectionId, resolvedType: op.resolvedType, scopes: op.scopes });
  Object.entries(op.values).forEach(([modeId, value]) => acc.values.push({ variableId: op.tempId, modeId, value: restValueFor(acc, catalog, op.tempId, value) }));
}

function ownerOf(acc: Acc, catalog: VariableCatalog, id: string): Owner | undefined {
  return acc.tempVars.get(id) ?? findVariable(catalog, id);
}

/** Figma rejects a value whose type differs from the variable's, or a write into modes of another collection. */
function shapeProblem(owner: Owner | undefined, value: VariableValue, collectionId: string | undefined, what: string): string | undefined {
  if (!owner) return undefined;
  if (!valueFitsType(value, owner.resolvedType)) return `A ${value.type} value can't be written to a ${owner.resolvedType} variable`;
  if (collectionId !== undefined && owner.collectionId !== collectionId) return `The variable belongs to ${owner.collectionId}, not ${what}`;
  return undefined;
}

function setOverride(acc: Acc, catalog: VariableCatalog, op: Extract<ChangeOp, { op: 'set-override' }>, index: number): void {
  const parent = acc.extParents.get(op.collectionId) ?? findCollection(catalog, op.collectionId)?.parentId;
  const owner = ownerOf(acc, catalog, op.variableId);
  const problem = variableProblem(acc, catalog, op.variableId) ?? shapeProblem(owner, op.value, parent, `the parent of ${op.collectionId}`);
  if (problem) return void acc.skipped.push({ index, reason: problem });
  const temp = acc.extModes.get(op.collectionId);
  const modeIds = op.parentModeIds.map((p) => (temp ? temp[p] : extensionModeFor(catalog, op.collectionId, p))).filter((m): m is string => m !== undefined);
  if (modeIds.length === 0) return void acc.skipped.push({ index, reason: `No mode of ${op.collectionId} inherits from the requested brand modes` });
  const value = restValueFor(acc, catalog, op.variableId, op.value);
  modeIds.forEach((modeId) => acc.values.push({ variableId: op.variableId, modeId, value }));
}

function setValue(acc: Acc, catalog: VariableCatalog, op: Extract<ChangeOp, { op: 'set-value' }>, index: number): void {
  const owner = ownerOf(acc, catalog, op.variableId);
  const problem = variableProblem(acc, catalog, op.variableId)
    ?? shapeProblem(owner, op.value, undefined, '')
    ?? (owner ? firstModeProblem(acc, catalog, owner.collectionId, op.modeIds) : undefined);
  if (problem) return void acc.skipped.push({ index, reason: problem });
  const value = restValueFor(acc, catalog, op.variableId, op.value);
  op.modeIds.forEach((modeId) => acc.values.push({ variableId: op.variableId, modeId, value }));
}

function setCodeSyntax(acc: Acc, catalog: VariableCatalog, op: Extract<ChangeOp, { op: 'set-code-syntax' }>, index: number): void {
  const problem = variableProblem(acc, catalog, op.variableId);
  if (problem) return void acc.skipped.push({ index, reason: problem });
  const at = acc.variables.findIndex((v) => v.id === op.variableId);
  const existing = at >= 0 ? acc.variables[at] : undefined;
  const codeSyntax: Partial<Record<CodeSyntaxPlatform, string>> = { ...existing?.codeSyntax, [op.platform]: op.value };
  if (existing) acc.variables.splice(at, 1, { ...existing, codeSyntax });
  else acc.variables.push({ action: 'UPDATE', id: op.variableId, codeSyntax });
}

function convert(acc: Acc, catalog: VariableCatalog, op: ChangeOp, index: number): void {
  switch (op.op) {
    case 'create-extension': return createExtension(acc, catalog, op, index);
    case 'create-mode': return createMode(acc, catalog, op, index);
    case 'create-variable': return createVariable(acc, catalog, op, index);
    case 'set-override': return setOverride(acc, catalog, op, index);
    case 'set-value': return setValue(acc, catalog, op, index);
    case 'set-code-syntax': return setCodeSyntax(acc, catalog, op, index);
    default: acc.skipped.push({ index, reason: BIND_SKIP_REASON });
  }
}

const slotOf = (v: PostVariableModeValue): string => `${v.variableId}|${v.modeId}`;

/** Copies first, without the ones a real write replaces (one entry per variable and new mode). */
function allValues(acc: Acc): PostVariableModeValue[] {
  const written = new Set(acc.values.map(slotOf));
  return [...acc.copies.filter((c) => !written.has(slotOf(c))), ...acc.values];
}

export function toRestBody(cs: ChangeSet, catalog: VariableCatalog): RestConversion {
  const acc: Acc = { collections: [], modes: [], copies: [], tempModes: new Map(), variables: [], values: [], skipped: [], extModes: new Map(), extParents: new Map(), tempVars: new Map(), opacityIds: opacityBoundIds(cs.ops) };
  cs.ops.forEach((op, index) => convert(acc, catalog, op, index));
  const values = allValues(acc);
  const body: PostVariablesBody = {
    ...(acc.collections.length > 0 ? { variableCollections: acc.collections } : {}),
    ...(acc.modes.length > 0 ? { variableModes: acc.modes } : {}),
    ...(acc.variables.length > 0 ? { variables: acc.variables } : {}),
    ...(values.length > 0 ? { variableModeValues: values } : {}),
  };
  return { body, skipped: acc.skipped };
}
