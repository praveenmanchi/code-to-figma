// Builds a VariableCatalog from the Plugin API: local collections + variables, extension overrides,
// and remote (library) variables bound in an inspected component.
import { toCodeSyntax, toValuesByMode } from '../../core/figma/catalogFromRest';
import { toColorProfile } from '../../core/figma/colorProfile';
import type { VariableCatalog, VariableInfo, VariableType, VariableValue } from '../../shared/spec';
import type { CollectionSummary } from '../../shared/types';
import { toCollectionSummary } from '../handlers/library';
import type { CollectionLike } from '../handlers/library';
import { isObject } from './nodeSnapshot';
import type { Loose } from './nodeSnapshot';

const TYPES: ReadonlySet<string> = new Set<VariableType>(['COLOR', 'FLOAT', 'STRING', 'BOOLEAN']);

/** Plugin API Variable → VariableInfo. EASING / TIMING and malformed variables return null. */
export function toVariableInfo(raw: unknown, remote = false): VariableInfo | null {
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
    ...(remote || raw.remote === true ? { remote: true } : {}),
  };
}

type PerVariable = Readonly<Record<string, Readonly<Record<string, VariableValue>>>>;

function fromVariableOverrides(raw: Loose, types: ReadonlyMap<string, VariableType>): PerVariable {
  const overrides = isObject(raw.variableOverrides) ? raw.variableOverrides : {};
  const entries = Object.entries(overrides)
    .map(([variableId, byMode]) => [variableId, toValuesByMode(byMode, types.get(variableId))] as const)
    .filter(([, byMode]) => Object.keys(byMode).length > 0);
  return Object.fromEntries(entries);
}

const sameValue = (a: VariableValue | undefined, b: VariableValue): boolean => JSON.stringify(a) === JSON.stringify(b);

/** Variables that do not belong to the extension's parent make the API throw: treat as "no values". */
async function safeInherited(variable: Loose, ext: Loose): Promise<unknown> {
  try {
    return await (variable.valuesByModeForCollectionAsync as (c: unknown) => Promise<unknown>)(ext);
  } catch {
    return undefined;
  }
}

/** Older builds without `variableOverrides`: diff valuesByModeForCollectionAsync against the parent values. */
async function fromInheritedValues(ext: Loose, summary: CollectionSummary, variables: readonly Loose[]): Promise<PerVariable> {
  const parentOf = new Map(summary.modes.map((m) => [m.id, m.parentModeId]));
  const entries = await Promise.all(
    variables.map(async (v) => {
      const info = toVariableInfo(v);
      if (!info || typeof v.valuesByModeForCollectionAsync !== 'function') return null;
      const values = toValuesByMode(await safeInherited(v, ext), info.resolvedType);
      const changed = Object.entries(values).filter(([modeId, value]) => {
        const parentMode = parentOf.get(modeId);
        return parentMode !== undefined && !sameValue(info.valuesByMode[parentMode], value);
      });
      return changed.length > 0 ? ([info.id, Object.fromEntries(changed)] as const) : null;
    }),
  );
  return Object.fromEntries(entries.filter((e): e is NonNullable<typeof e> => e !== null));
}

async function overridesFor(collections: readonly Loose[], variables: readonly Loose[]): Promise<VariableCatalog['overrides']> {
  const types = new Map(variables.map((v) => toVariableInfo(v)).filter((v): v is VariableInfo => v !== null).map((v) => [v.id, v.resolvedType]));
  const entries = await Promise.all(
    collections
      .filter((c) => c.isExtension === true)
      .map(async (c) => {
        const summary = toCollectionSummary(c as unknown as CollectionLike);
        const per = 'variableOverrides' in c ? fromVariableOverrides(c, types) : await fromInheritedValues(c, summary, variables);
        return [summary.id, per] as const;
      }),
  );
  return Object.fromEntries(entries.filter(([, per]) => Object.keys(per).length > 0));
}

/** A library that cannot be read must not keep the local variables from loading. */
const orNull = <T>(lookup: Promise<T>): Promise<T | null> => lookup.catch(() => null);

async function remoteVariables(ids: readonly string[], known: ReadonlySet<string>): Promise<VariableInfo[]> {
  const missing = [...new Set(ids)].filter((id) => !known.has(id));
  const found = await Promise.all(missing.map(async (id) => toVariableInfo(await orNull(figma.variables.getVariableByIdAsync(id)), true)));
  return found.filter((v): v is VariableInfo => v !== null);
}

async function remoteCollections(vars: readonly VariableInfo[], known: ReadonlySet<string>): Promise<CollectionSummary[]> {
  const ids = [...new Set(vars.map((v) => v.collectionId))].filter((id) => !known.has(id));
  const found = await Promise.all(ids.map((id) => orNull(figma.variables.getVariableCollectionByIdAsync(id))));
  return found
    .filter((c): c is VariableCollection => c !== null && c !== undefined)
    .map((c) => ({ ...toCollectionSummary(c as unknown as CollectionLike), remote: true }));
}

/** Local collections, variables and extension overrides, plus the document colour profile. */
export async function buildLocalCatalog(): Promise<VariableCatalog> {
  const rawCollections = (await figma.variables.getLocalVariableCollectionsAsync()) as unknown as Loose[];
  const rawVariables = (await figma.variables.getLocalVariablesAsync()) as unknown as Loose[];
  const colorProfile = toColorProfile((figma.root as { readonly documentColorProfile?: unknown }).documentColorProfile);
  return {
    collections: rawCollections.map((c) => toCollectionSummary(c as unknown as CollectionLike)),
    variables: rawVariables.map((v) => toVariableInfo(v)).filter((v): v is VariableInfo => v !== null),
    overrides: await overridesFor(rawCollections, rawVariables),
    ...(colorProfile !== undefined ? { colorProfile } : {}),
  };
}

/** Adds any `extraVariableIds` that are not in the catalog (fetched by id and flagged remote), with their collections. */
export async function withRemoteVariables(local: VariableCatalog, extraVariableIds: readonly string[]): Promise<VariableCatalog> {
  const remote = await remoteVariables(extraVariableIds, new Set(local.variables.map((v) => v.id)));
  if (remote.length === 0) return local;
  const extraCollections = await remoteCollections(remote, new Set(local.collections.map((c) => c.id)));
  return { ...local, collections: [...local.collections, ...extraCollections], variables: [...local.variables, ...remote] };
}

/** Libraries can alias other libraries; deeper chains than this are not followed. */
const MAX_ALIAS_LEVELS = 8;

function aliasedIds({ variables, overrides }: VariableCatalog): string[] {
  const own = variables.map((v) => v.valuesByMode);
  const values = [...own, ...Object.values(overrides).flatMap((byVariable) => Object.values(byVariable))].flatMap((byMode) => Object.values(byMode));
  return values.flatMap((v) => (v.type === 'alias' ? [v.id] : []));
}

/** Adds the library variables that the values point at, so that aliases into other files can be shown and compared. */
export async function withAliasedVariables(catalog: VariableCatalog, levels = MAX_ALIAS_LEVELS): Promise<VariableCatalog> {
  if (levels === 0) return catalog;
  const next = await withRemoteVariables(catalog, aliasedIds(catalog));
  return next.variables.length === catalog.variables.length ? catalog : withAliasedVariables(next, levels - 1);
}

/** Local catalog plus any `extraVariableIds` that are not local (fetched by id and flagged remote). */
export async function buildVariableCatalog(extraVariableIds: readonly string[] = []): Promise<VariableCatalog> {
  return withRemoteVariables(await buildLocalCatalog(), extraVariableIds);
}
