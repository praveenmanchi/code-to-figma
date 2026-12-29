// Pure: REST GET /v1/files/:key/variables/local → VariableCatalog (values, aliases, extension overrides).
import type { CodeSyntaxPlatform, VariableCatalog, VariableInfo, VariableType, VariableValue } from '../../shared/spec';
import type { LocalVariablesResponse, RestVariable } from './restTypes';
import { summarizeLocalVariables } from './summaries';

type Loose = Readonly<Record<string, unknown>>;

const isObject = (v: unknown): v is Loose => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const TYPES: ReadonlySet<string> = new Set<VariableType>(['COLOR', 'FLOAT', 'STRING', 'BOOLEAN']);
const PLATFORMS: readonly CodeSyntaxPlatform[] = ['WEB', 'ANDROID', 'iOS'];

/** Converts a REST / Plugin API variable value. Aliases win over the resolved type; mismatched shapes return undefined. */
export function toVariableValue(raw: unknown, type?: VariableType): VariableValue | undefined {
  if (isObject(raw) && raw.type === 'VARIABLE_ALIAS' && typeof raw.id === 'string') return { type: 'alias', id: raw.id };
  if (isObject(raw) && isNum(raw.r) && isNum(raw.g) && isNum(raw.b) && (type === undefined || type === 'COLOR')) {
    return { type: 'color', r: raw.r, g: raw.g, b: raw.b, a: isNum(raw.a) ? raw.a : 1 };
  }
  if (isNum(raw) && (type === undefined || type === 'FLOAT')) return { type: 'number', value: raw };
  if (typeof raw === 'string' && (type === undefined || type === 'STRING')) return { type: 'string', value: raw };
  if (typeof raw === 'boolean' && (type === undefined || type === 'BOOLEAN')) return { type: 'boolean', value: raw };
  return undefined;
}

/** Maps every convertible entry of a modeId → raw value record. */
export function toValuesByMode(raw: unknown, type?: VariableType): Record<string, VariableValue> {
  if (!isObject(raw)) return {};
  const entries = Object.entries(raw)
    .map(([modeId, value]) => [modeId, toVariableValue(value, type)] as const)
    .filter((e): e is readonly [string, VariableValue] => e[1] !== undefined);
  return Object.fromEntries(entries);
}

export function toCodeSyntax(raw: unknown): Partial<Record<CodeSyntaxPlatform, string>> {
  if (!isObject(raw)) return {};
  const entries = PLATFORMS.filter((p) => typeof raw[p] === 'string').map((p) => [p, raw[p] as string] as const);
  return Object.fromEntries(entries);
}

function toVariable(raw: RestVariable): VariableInfo | null {
  if (!isObject(raw)) return null;
  const { id, name, variableCollectionId, resolvedType } = raw;
  if (typeof id !== 'string' || typeof name !== 'string' || typeof variableCollectionId !== 'string') return null;
  if (typeof resolvedType !== 'string' || !TYPES.has(resolvedType)) return null;
  const type = resolvedType as VariableType;
  const scopes = Array.isArray(raw.scopes) ? raw.scopes.filter((s): s is string => typeof s === 'string') : [];
  return {
    id,
    ...(typeof raw.key === 'string' ? { key: raw.key } : {}),
    name,
    collectionId: variableCollectionId,
    resolvedType: type,
    scopes,
    codeSyntax: toCodeSyntax(raw.codeSyntax),
    valuesByMode: toValuesByMode(raw.valuesByMode, type),
    ...(raw.remote === true ? { remote: true } : {}),
  };
}

type Overrides = VariableCatalog['overrides'];

function overridesOf(resp: LocalVariablesResponse, variables: readonly VariableInfo[]): Overrides {
  const typeOf = new Map(variables.map((v) => [v.id, v.resolvedType]));
  const collections = isObject(resp.meta.variableCollections) ? Object.values(resp.meta.variableCollections) : [];
  const entries = collections
    .filter((c) => isObject(c) && typeof c.id === 'string' && isObject(c.variableOverrides))
    .map((c) => {
      const perVariable = Object.entries(c.variableOverrides ?? {})
        .map(([variableId, byMode]) => [variableId, toValuesByMode(byMode, typeOf.get(variableId))] as const)
        .filter(([, byMode]) => Object.keys(byMode).length > 0);
      return [c.id, Object.fromEntries(perVariable)] as const;
    })
    .filter(([, perVariable]) => Object.keys(perVariable).length > 0);
  return Object.fromEntries(entries);
}

/** Builds a catalog from the REST local-variables payload. Malformed variables are skipped, never thrown on. */
export function catalogFromRest(resp: LocalVariablesResponse): VariableCatalog {
  if (!isObject(resp) || !isObject(resp.meta)) return { collections: [], variables: [], overrides: {} };
  const rawVars = isObject(resp.meta.variables) ? Object.values(resp.meta.variables) : [];
  const variables = rawVars.map(toVariable).filter((v): v is VariableInfo => v !== null);
  return { collections: summarizeLocalVariables(resp), variables, overrides: overridesOf(resp, variables) };
}
