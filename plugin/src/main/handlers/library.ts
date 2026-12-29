// Reads the current file's library contents (components + variable collections) and creates extended collections.
import type { CollectionSummary, FigmaComponentSummary, LocalLibrarySummary, ModeSummary } from '../../shared/types';
import { errorMessage } from '../router';

/** Structural view of VariableCollection / ExtendedVariableCollection (both satisfy it). */
export interface CollectionLike {
  readonly id: string;
  readonly key?: string;
  readonly name: string;
  readonly modes: ReadonlyArray<{ readonly modeId: string; readonly name: string; readonly parentModeId?: string }>;
  readonly variableIds: readonly string[];
  readonly isExtension?: boolean;
  readonly remote?: boolean;
  readonly hiddenFromPublishing?: boolean;
  readonly parentVariableCollectionId?: string;
  readonly rootVariableCollectionId?: string;
  readonly variableOverrides?: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
}

export const ENTERPRISE_REQUIRED_MESSAGE = 'Extended collections need a Figma Enterprise plan.';
export const LOCAL_COLLECTION_MESSAGE =
  "This collection can't be extended from this file. Make sure its library is published and enabled here, then try again.";

function toModeSummary(mode: CollectionLike['modes'][number]): ModeSummary {
  return mode.parentModeId !== undefined
    ? { id: mode.modeId, name: mode.name, parentModeId: mode.parentModeId }
    : { id: mode.modeId, name: mode.name };
}

function countOverrides(overrides: CollectionLike['variableOverrides']): number {
  if (!overrides) return 0;
  return Object.values(overrides).reduce((sum, byMode) => sum + Object.keys(byMode ?? {}).length, 0);
}

export function toCollectionSummary(c: CollectionLike): CollectionSummary {
  const isExtension = c.isExtension === true;
  return {
    id: c.id,
    ...(c.key !== undefined ? { key: c.key } : {}),
    name: c.name,
    modes: c.modes.map(toModeSummary),
    variableCount: c.variableIds.length,
    isExtension,
    ...(c.parentVariableCollectionId !== undefined ? { parentId: c.parentVariableCollectionId } : {}),
    ...(c.rootVariableCollectionId !== undefined ? { rootId: c.rootVariableCollectionId } : {}),
    ...(isExtension ? { overrideCount: countOverrides(c.variableOverrides) } : {}),
    ...(c.remote !== undefined ? { remote: c.remote } : {}),
    ...(c.hiddenFromPublishing !== undefined ? { hiddenFromPublishing: c.hiddenFromPublishing } : {}),
  };
}

/** Orders collections so every parent precedes its extensions (stable otherwise). */
function parentsFirst(collections: readonly CollectionSummary[]): CollectionSummary[] {
  const byId = new Map(collections.map((c) => [c.id, c]));
  const depth = (c: CollectionSummary, seen: Set<string> = new Set()): number => {
    if (!c.parentId || seen.has(c.id)) return 0;
    const parent = byId.get(c.parentId);
    return parent ? 1 + depth(parent, new Set([...seen, c.id])) : 1;
  };
  return collections
    .map((c, index) => ({ c, index, d: depth(c) }))
    .sort((a, b) => a.d - b.d || a.index - b.index)
    .map((e) => e.c);
}

export function friendlyExtendError(error: unknown): string {
  const message = errorMessage(error);
  if (/outside of enterprise plan|enterprise/i.test(message)) return ENTERPRISE_REQUIRED_MESSAGE;
  if (/\blocal\b/i.test(message)) return LOCAL_COLLECTION_MESSAGE;
  return `Could not create the extension: ${message}`;
}

interface ExtendableCollection {
  readonly remote: boolean;
  readonly key: string;
  extend(name: string): ExtendedVariableCollection;
}

/**
 * Extends a collection. extend() only works on local collections; a library (remote) collection is extended
 * by key with extendLibraryCollectionByKeyAsync.
 */
export async function extendCollection(parent: ExtendableCollection, name: string): Promise<ExtendedVariableCollection> {
  if (parent.remote) return figma.variables.extendLibraryCollectionByKeyAsync(parent.key, name);
  return parent.extend(name);
}

interface ComponentNodeLike {
  readonly id: string;
  readonly type: string;
  readonly name: string;
  readonly key?: string;
  readonly description?: string;
  readonly parent?: { readonly type: string } | null;
}

/** Component sets plus components that are not variants of a set (names only, for the coverage check). */
export function toComponentList(nodes: readonly ComponentNodeLike[], fileKey: string): FigmaComponentSummary[] {
  return nodes
    .filter((n) => n.type === 'COMPONENT_SET' || (n.type === 'COMPONENT' && n.parent?.type !== 'COMPONENT_SET'))
    .map((n) => ({
      key: n.key ?? n.id,
      name: n.name,
      nodeId: n.id,
      fileKey,
      ...(n.type === 'COMPONENT_SET' ? { setName: n.name } : {}),
      ...(n.description ? { description: n.description } : {}),
    }));
}

async function localSummary(): Promise<LocalLibrarySummary> {
  await figma.loadAllPagesAsync();
  const nodes = figma.root.findAllWithCriteria({ types: ['COMPONENT', 'COMPONENT_SET'] });
  const componentSetCount = nodes.filter((n) => n.type === 'COMPONENT_SET').length;
  const componentCount = nodes.filter((n) => n.type === 'COMPONENT' && n.parent?.type !== 'COMPONENT_SET').length;
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  const fileKey = figma.fileKey;
  return {
    fileName: figma.root.name,
    ...(fileKey ? { fileKey } : {}),
    componentCount,
    componentSetCount,
    collections: parentsFirst(collections.map((c) => toCollectionSummary(c))),
    components: toComponentList(nodes as readonly ComponentNodeLike[], fileKey ?? 'local'),
  };
}

async function createExtension(parentId: string, name: string): Promise<CollectionSummary> {
  if (typeof parentId !== 'string' || parentId.length === 0) throw new Error('Choose a collection to extend.');
  const trimmed = typeof name === 'string' ? name.trim() : '';
  if (trimmed.length === 0) throw new Error('Enter a name for the extension.');
  const parent = await figma.variables.getVariableCollectionByIdAsync(parentId);
  if (!parent) throw new Error('Collection not found. It may have been deleted.');
  try {
    const summary = toCollectionSummary(await extendCollection(parent, trimmed));
    figma.commitUndo();
    return summary;
  } catch (error: unknown) {
    throw new Error(friendlyExtendError(error));
  }
}

export function createLibraryHandlers(): {
  localSummary(): Promise<LocalLibrarySummary>;
  createExtension(parentId: string, name: string): Promise<CollectionSummary>;
} {
  return { localSummary, createExtension };
}
