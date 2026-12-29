// Temp-id bookkeeping for a change set: which ids an op depends on, and substituting real ids. Pure.
import type { ChangeOp, VariableValue } from '../../shared/spec';

export const TEMP_PREFIX = 'tmp:';

type CreateOp = Extract<ChangeOp, { op: 'create-extension' | 'create-mode' | 'create-variable' }>;

/** Ops that create something and declare a temp id for it. */
export function isCreateOp(op: ChangeOp): op is CreateOp {
  return op.op === 'create-extension' || op.op === 'create-mode' || op.op === 'create-variable';
}

/** Every temp id declared by a create op in the change set. */
export function declaredTempIds(ops: readonly ChangeOp[]): ReadonlySet<string> {
  return new Set(
    ops.flatMap((op) => (isCreateOp(op) ? [op.tempId] : [])),
  );
}

export function isTempId(id: string, declared: ReadonlySet<string>): boolean {
  return declared.has(id) || id.startsWith(TEMP_PREFIX);
}

const valueIds = (value: VariableValue): string[] => (value.type === 'alias' ? [value.id] : []);

/** Ids (collections, modes, variables, alias targets) an op reads. Node ids are excluded: they are never temp. */
export function referencedIds(op: ChangeOp): string[] {
  switch (op.op) {
    case 'create-extension':
      return [op.parentCollectionId];
    case 'create-mode':
      return [op.collectionId, op.copyFromModeId];
    case 'create-variable':
      return [op.collectionId, ...Object.keys(op.values), ...Object.values(op.values).flatMap(valueIds)];
    case 'set-override':
      return [op.variableId, op.collectionId, ...op.parentModeIds, ...valueIds(op.value)];
    case 'set-value':
      return [op.variableId, ...op.modeIds, ...valueIds(op.value)];
    case 'bind':
    case 'set-code-syntax':
      return [op.variableId];
  }
}

/** The first temp id the op depends on that has not been created (yet, or because its op failed). */
export function missingDependency(
  op: ChangeOp,
  created: Readonly<Record<string, string>>,
  declared: ReadonlySet<string>,
): string | undefined {
  return referencedIds(op).find((id) => isTempId(id, declared) && created[id] === undefined);
}

function swapValue(value: VariableValue, map: (id: string) => string): VariableValue {
  return value.type === 'alias' ? { type: 'alias', id: map(value.id) } : value;
}

function mapValues(
  values: Readonly<Record<string, VariableValue>>,
  map: (id: string) => string,
): Record<string, VariableValue> {
  return Object.fromEntries(Object.entries(values).map(([mode, v]) => [map(mode), swapValue(v, map)]));
}

/** Returns a copy of the op with every created temp id replaced by its real id. */
export function substituteIds(op: ChangeOp, created: Readonly<Record<string, string>>): ChangeOp {
  const map = (id: string): string => created[id] ?? id;
  switch (op.op) {
    case 'create-extension':
      return { ...op, parentCollectionId: map(op.parentCollectionId) };
    case 'create-mode':
      return { ...op, collectionId: map(op.collectionId), copyFromModeId: map(op.copyFromModeId) };
    case 'create-variable':
      return { ...op, collectionId: map(op.collectionId), values: mapValues(op.values, map) };
    case 'set-override':
      return { ...op, variableId: map(op.variableId), collectionId: map(op.collectionId), parentModeIds: op.parentModeIds.map(map), value: swapValue(op.value, map) };
    case 'set-value':
      return { ...op, variableId: map(op.variableId), modeIds: op.modeIds.map(map), value: swapValue(op.value, map) };
    case 'bind':
    case 'set-code-syntax':
      return { ...op, variableId: map(op.variableId) };
  }
}
