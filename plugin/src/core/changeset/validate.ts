// Defensive validation of a change set loaded from JSON (exported file, CI, clipboard).
import { PLATFORMS, type Platform } from '../../shared/types';
import { SPEC_FIELDS, type ChangeOp, type ChangeSet, type CompareTarget, type SpecField, type VariableValue } from '../../shared/spec';

export type ParseResult = { readonly ok: true; readonly changeSet: ChangeSet } | { readonly ok: false; readonly error: string };

type Loose = Readonly<Record<string, unknown>>;

class InvalidChangeSet extends Error {}

const fail = (message: string): never => {
  throw new InvalidChangeSet(message);
};
const isObject = (v: unknown): v is Loose => typeof v === 'object' && v !== null && !Array.isArray(v);
const isFiniteNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function obj(v: unknown, where: string): Loose {
  return isObject(v) ? v : fail(`${where} must be an object`);
}
function str(v: unknown, where: string): string {
  return typeof v === 'string' && v !== '' ? v : fail(`${where} must be a non-empty string`);
}
function optStr(v: unknown, where: string): string | undefined {
  return v === undefined ? undefined : str(v, where);
}
function strArray(v: unknown, where: string): string[] {
  return Array.isArray(v) ? v.map((x, i) => str(x, `${where}[${i}]`)) : fail(`${where} must be an array`);
}
function oneOf<T extends string>(v: unknown, allowed: readonly T[], where: string): T {
  return allowed.find((a) => a === v) ?? fail(`${where} must be one of ${allowed.join(', ')}`);
}
function unit(v: unknown, where: string): number {
  return isFiniteNumber(v) && v >= 0 && v <= 1 ? v : fail(`${where} must be a number from 0 to 1`);
}
function defined<T extends object>(o: T): T {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;
}

export function parseValue(v: unknown, where: string): VariableValue {
  const o = obj(v, where);
  switch (o.type) {
    case 'color':
      return { type: 'color', r: unit(o.r, `${where}.r`), g: unit(o.g, `${where}.g`), b: unit(o.b, `${where}.b`), a: unit(o.a, `${where}.a`) };
    case 'number': return { type: 'number', value: isFiniteNumber(o.value) ? o.value : fail(`${where}.value must be a number`) };
    case 'string': return { type: 'string', value: typeof o.value === 'string' ? o.value : fail(`${where}.value must be a string`) };
    case 'boolean': return { type: 'boolean', value: typeof o.value === 'boolean' ? o.value : fail(`${where}.value must be a boolean`) };
    case 'alias': return { type: 'alias', id: str(o.id, `${where}.id`) };
    default: return fail(`${where}.type is not a known value type`);
  }
}

function parseNewMode(v: unknown, where: string): CompareTarget['newMode'] {
  if (v === undefined) return undefined;
  const o = obj(v, where);
  return { tempId: str(o.tempId, `${where}.tempId`), name: str(o.name, `${where}.name`) };
}

function parseTarget(v: unknown, where: string): CompareTarget {
  const o = obj(v, where);
  const scope = obj(o.scope, `${where}.scope`);
  const scopes = ['all-brands', 'this-brand'] as const;
  return defined({
    brandCollectionId: str(o.brandCollectionId, `${where}.brandCollectionId`),
    brandModeId: str(o.brandModeId, `${where}.brandModeId`),
    brandModeName: str(o.brandModeName, `${where}.brandModeName`),
    newMode: parseNewMode(o.newMode, `${where}.newMode`),
    platform: oneOf<Platform>(o.platform, PLATFORMS, `${where}.platform`),
    extensionCollectionId: optStr(o.extensionCollectionId, `${where}.extensionCollectionId`),
    createExtensionName: optStr(o.createExtensionName, `${where}.createExtensionName`),
    scope: { dimensions: oneOf(scope.dimensions, scopes, `${where}.scope.dimensions`), colors: oneOf(scope.colors, scopes, `${where}.scope.colors`) },
  });
}

/** `targets`, or the single `target` of files exported before one change set could cover several modes. */
function parseTargets(o: Loose): CompareTarget[] {
  if (o.targets === undefined) return [parseTarget(o.target, 'target')];
  return Array.isArray(o.targets) ? o.targets.map((t, i) => parseTarget(t, `targets[${i}]`)) : fail('targets must be an array');
}

function parseValues(v: unknown, where: string): Record<string, VariableValue> {
  return Object.fromEntries(Object.entries(obj(v, where)).map(([mode, value]) => [mode, parseValue(value, `${where}.${mode}`)]));
}

/** The optional field of a value write (it decides the opacity scale). */
function parseField(v: unknown, where: string): { field?: SpecField } {
  return v === undefined ? {} : { field: oneOf<SpecField>(v, SPEC_FIELDS, `${where}.field`) };
}

function parseOp(v: unknown, i: number): ChangeOp {
  const w = `ops[${i}]`;
  const o = obj(v, w);
  switch (o.op) {
    case 'create-extension':
      return { op: 'create-extension', tempId: str(o.tempId, `${w}.tempId`), parentCollectionId: str(o.parentCollectionId, `${w}.parentCollectionId`), name: str(o.name, `${w}.name`) };
    case 'create-mode':
      return { op: 'create-mode', tempId: str(o.tempId, `${w}.tempId`), collectionId: str(o.collectionId, `${w}.collectionId`), name: str(o.name, `${w}.name`), copyFromModeId: str(o.copyFromModeId, `${w}.copyFromModeId`) };
    case 'create-variable':
      return {
        op: 'create-variable', tempId: str(o.tempId, `${w}.tempId`), name: str(o.name, `${w}.name`), collectionId: str(o.collectionId, `${w}.collectionId`),
        resolvedType: oneOf(o.resolvedType, ['COLOR', 'FLOAT', 'STRING', 'BOOLEAN'] as const, `${w}.resolvedType`),
        scopes: strArray(o.scopes, `${w}.scopes`), values: parseValues(o.values, `${w}.values`),
      };
    case 'set-override':
      return { op: 'set-override', variableId: str(o.variableId, `${w}.variableId`), collectionId: str(o.collectionId, `${w}.collectionId`), parentModeIds: strArray(o.parentModeIds, `${w}.parentModeIds`), value: parseValue(o.value, `${w}.value`), ...parseField(o.field, w) };
    case 'set-value':
      return { op: 'set-value', variableId: str(o.variableId, `${w}.variableId`), modeIds: strArray(o.modeIds, `${w}.modeIds`), value: parseValue(o.value, `${w}.value`), ...parseField(o.field, w) };
    case 'bind':
      return { op: 'bind', nodeId: str(o.nodeId, `${w}.nodeId`), field: oneOf<SpecField>(o.field, SPEC_FIELDS, `${w}.field`), variableId: str(o.variableId, `${w}.variableId`) };
    case 'set-code-syntax':
      return { op: 'set-code-syntax', variableId: str(o.variableId, `${w}.variableId`), platform: oneOf(o.platform, ['WEB', 'ANDROID', 'iOS'] as const, `${w}.platform`), value: str(o.value, `${w}.value`) };
    default:
      return fail(`${w}.op is not a known operation`);
  }
}

function parseObject(o: Loose): ChangeSet {
  if (o.version !== 1) fail('Unsupported change set version (expected 1)');
  if (!Array.isArray(o.ops)) fail('ops must be an array');
  return defined({
    version: 1 as const,
    createdAt: str(o.createdAt, 'createdAt'),
    fileKey: optStr(o.fileKey, 'fileKey'),
    fileName: typeof o.fileName === 'string' ? o.fileName : fail('fileName must be a string'),
    targets: parseTargets(o),
    pairs: strArray(o.pairs, 'pairs'),
    ops: (o.ops as readonly unknown[]).map(parseOp),
  });
}

/** Accepts a JSON string or an already-parsed value; returns only known fields. */
export function parseChangeSet(json: unknown): ParseResult {
  try {
    const raw: unknown = typeof json === 'string' ? JSON.parse(json) : json;
    return { ok: true, changeSet: parseObject(obj(raw, 'Change set')) };
  } catch (err: unknown) {
    if (err instanceof InvalidChangeSet) return { ok: false, error: err.message };
    return { ok: false, error: `Not valid JSON: ${err instanceof Error ? err.message : String(err)}` };
  }
}
