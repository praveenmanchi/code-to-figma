// Pure helpers that turn Figma REST payloads into the plugin's summary types.

import type { CollectionSummary, LibraryRole, ModeSummary } from '../../shared/types';
import type { LocalVariablesResponse, PostVariablesBody } from './restTypes';

type Loose = Readonly<Record<string, unknown>>;

function isObject(v: unknown): v is Loose {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);
const bool = (v: unknown): boolean | undefined => (typeof v === 'boolean' ? v : undefined);

function toMode(raw: unknown): ModeSummary | null {
  if (!isObject(raw)) return null;
  const id = str(raw.modeId);
  const name = str(raw.name);
  if (id === undefined || name === undefined) return null;
  const parentModeId = str(raw.parentModeId);
  return parentModeId === undefined ? { id, name } : { id, name, parentModeId };
}

function countOverrides(raw: unknown): number {
  if (!isObject(raw)) return 0;
  return Object.values(raw).reduce<number>((sum, modes) => sum + (isObject(modes) ? Object.keys(modes).length : 0), 0);
}

function withOptional<T extends object>(base: T, extras: Readonly<Record<string, unknown>>): T {
  const defined = Object.entries(extras).filter(([, v]) => v !== undefined);
  return { ...base, ...Object.fromEntries(defined) };
}

function toCollection(raw: unknown): CollectionSummary | null {
  if (!isObject(raw)) return null;
  const id = str(raw.id);
  const name = str(raw.name);
  if (id === undefined || name === undefined) return null;
  const modes = Array.isArray(raw.modes) ? raw.modes.map(toMode).filter((m): m is ModeSummary => m !== null) : [];
  const variableIds = Array.isArray(raw.variableIds) ? raw.variableIds.filter((v) => typeof v === 'string') : [];
  const parentId = str(raw.parentVariableCollectionId);
  const isExtension = bool(raw.isExtension) ?? parentId !== undefined;
  const base: CollectionSummary = { id, name, modes, variableCount: variableIds.length, isExtension };
  return withOptional(base, {
    key: str(raw.key),
    parentId,
    rootId: str(raw.rootVariableCollectionId),
    overrideCount: isExtension ? countOverrides(raw.variableOverrides) : undefined,
    remote: bool(raw.remote),
    hiddenFromPublishing: bool(raw.hiddenFromPublishing),
  });
}

const byName = (a: CollectionSummary, b: CollectionSummary): number => a.name.localeCompare(b.name) || a.id.localeCompare(b.id);

/** Orders roots (non-extensions) by name, each followed depth-first by its extensions; unreachable ones go last. */
function orderParentsFirst(all: readonly CollectionSummary[]): CollectionSummary[] {
  const ids = new Set(all.map((c) => c.id));
  const isRoot = (c: CollectionSummary): boolean => !c.isExtension || c.parentId === undefined;
  const childrenOf = (id: string): CollectionSummary[] => all.filter((c) => !isRoot(c) && c.parentId === id).sort(byName);
  const out: CollectionSummary[] = [];
  const seen = new Set<string>();
  const visit = (c: CollectionSummary): void => {
    if (seen.has(c.id)) return;
    seen.add(c.id);
    out.push(c);
    childrenOf(c.id).forEach(visit);
  };
  all.filter(isRoot).sort(byName).forEach(visit);
  all.filter((c) => !isRoot(c) && !ids.has(c.parentId ?? '')).sort(byName).forEach(visit);
  [...all].sort(byName).forEach(visit); // cycles
  return out;
}

export function summarizeLocalVariables(resp: LocalVariablesResponse): CollectionSummary[] {
  if (!isObject(resp) || !isObject(resp.meta)) return [];
  const raw = resp.meta.variableCollections;
  if (!isObject(raw)) return [];
  const collections = Object.values(raw)
    .map(toCollection)
    .filter((c): c is CollectionSummary => c !== null);
  return orderParentsFirst(collections);
}

const positive = (n: number): boolean => Number.isFinite(n) && n > 0;

export function inferRole(file: {
  componentCount: number;
  componentSetCount: number;
  collections: readonly CollectionSummary[];
}): LibraryRole {
  const hasComponents = positive(file.componentCount) || positive(file.componentSetCount);
  const hasVariables = file.collections.some((c) => c.remote !== true && c.variableCount > 0);
  if (hasComponents && hasVariables) return 'both';
  if (hasComponents) return 'components';
  if (hasVariables) return 'variables';
  return 'unknown';
}

export function buildCreateExtensionBody(parent: CollectionSummary, name: string): PostVariablesBody {
  const mapping = Object.fromEntries(parent.modes.map((m, i) => [m.id, `tmp_mode_${i}`]));
  return {
    variableCollections: [
      {
        action: 'CREATE',
        id: 'tmp_ext',
        name: name.trim(),
        parentVariableCollectionId: parent.id,
        initialModeIdToParentModeIdMapping: mapping,
      },
    ],
  };
}

export interface PlatformExtensionMatch {
  readonly parent: CollectionSummary;
  readonly platform: string;
  readonly extension?: CollectionSummary;
}

const escapeRegExp = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Whole-word, case-insensitive match: "Brand · iOS" mentions iOS, "Radios" does not. */
export function nameMentions(name: string, word: string): boolean {
  return new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(word)}($|[^\\p{L}\\p{N}])`, 'iu').test(name);
}

export function findPlatformExtensions(
  collections: readonly CollectionSummary[],
  platformNames: readonly string[] = ['iOS', 'Android'],
): PlatformExtensionMatch[] {
  const platforms = platformNames.map((p) => p.trim()).filter((p) => p !== '');
  const extensionsOf = (id: string): CollectionSummary[] => collections.filter((c) => c.isExtension && c.parentId === id);
  const parents = collections.filter((c) => !c.isExtension && (c.modes.length >= 2 || extensionsOf(c.id).length > 0));
  return parents.flatMap((parent) => {
    const exts = extensionsOf(parent.id);
    return platforms.map((platform) => ({
      parent,
      platform,
      extension: exts.find((e) => nameMentions(e.name, platform)),
    }));
  });
}
