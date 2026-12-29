// What is remembered between two runs of the plugin: the list of code folders (the same in every Figma file), and per Figma
// file the modes, the linked components and the values not updated yet. Pure; stored values are checked when they are read.
import { withoutSource } from '../../core/mapping';
import type { KnownComponents, SourceModes } from '../../core/mapping';
import type { ComponentMapping, ModeChoice } from '../../shared/spec';
import { PLATFORMS } from '../../shared/types';
import type { CodeSourceInfo, ConnectionMode, LibraryFile, Platform, SourceId } from '../../shared/types';
import { folderOf } from './model';
import type { AppState, CodeSource, SavedEdits } from './model';
import { pack, unpack } from './packed';

const VERSION = 1;
export const SOURCES_KEY = 'c2f.sources';

export interface SavedFolder {
  readonly label: string;
  /** ISO date-time of the copy; absent when the folder could not be kept. */
  readonly savedAt?: string;
  /** Characters of the copy. */
  readonly size?: number;
}

export interface SavedSource extends CodeSourceInfo {
  readonly folder?: SavedFolder;
}

export interface FileSetup {
  /** The Figma files this one is compared with: another Figma file can use others. */
  readonly connection: ConnectionMode;
  readonly libraries: readonly LibraryFile[];
  readonly variablesFileKey?: string;
  readonly modeCollectionId?: string;
  readonly sourceModes: SourceModes;
  readonly mappings: readonly ComponentMapping[];
  readonly knownComponents: KnownComponents;
  readonly edits: SavedEdits;
  /** What each code folder was, by id: its label and folder name. An id can be given to another folder later. */
  readonly folders: Readonly<Record<SourceId, readonly string[]>>;
  /** Component that was open. */
  readonly openId?: string;
}

type Fields = Readonly<Record<string, unknown>>;
const isFields = (v: unknown): v is Fields => typeof v === 'object' && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === 'string';
const pick = <T>(v: unknown, is: (x: unknown) => x is T): Record<string, T> =>
  (isFields(v) ? Object.fromEntries(Object.entries(v).filter((e): e is [string, T] => is(e[1]))) : {});

export const sourcesToStore = (sources: readonly SavedSource[]): unknown => ({ version: VERSION, sources });
/** Compressed: a large library has hundreds of linked components, and many Figma files share the 5 MB. */
export const setupToStore = (setup: FileSetup): string => pack({ version: VERSION, ...setup });

function parseSource(v: unknown): SavedSource[] {
  if (!isFields(v) || !isText(v.id) || !isText(v.label) || !PLATFORMS.includes(v.platform as Platform)) return [];
  const { folder } = v;
  const saved = isFields(folder) && isText(folder.label) ? { folder: { label: folder.label, ...(isText(folder.savedAt) ? { savedAt: folder.savedAt } : {}), ...(typeof folder.size === 'number' ? { size: folder.size } : {}) } } : {};
  return [{ id: v.id, platform: v.platform as Platform, label: v.label, ...saved }];
}

export function parseSources(v: unknown): SavedSource[] | undefined {
  return isFields(v) && v.version === VERSION && Array.isArray(v.sources) ? v.sources.flatMap(parseSource) : undefined;
}

/**
 * The stored list with only the changes made here (`base` → `own`): other Figma files can have added, changed or removed
 * folders since. What was not changed here stays as it is stored.
 */
export function mergeSources(base: readonly SavedSource[], own: readonly SavedSource[], stored: readonly SavedSource[]): SavedSource[] {
  const find = (list: readonly SavedSource[], id: SourceId): SavedSource | undefined => list.find((s) => s.id === id);
  const merged = own.flatMap((s) => {
    const before = find(base, s.id);
    if (!before || JSON.stringify(before) !== JSON.stringify(s)) return [s];
    return stored.filter((o) => o.id === s.id);
  });
  return [...merged, ...stored.filter((s) => !find(base, s.id) && !find(own, s.id))];
}

const isMode = (v: unknown): v is ModeChoice => isFields(v) && isText(v.collectionId) && ((v.kind === 'existing' && isText(v.modeId)) || (v.kind === 'new' && isText(v.name)));
const isLink = (v: unknown): boolean => isFields(v) && isText(v.id) && isText(v.sourceId) && isFields(v.component) && isText(v.component.name) && isText(v.component.file)
  && Array.isArray(v.variantMap) && (v.mode === undefined || isMode(v.mode));
const isMapping = (v: unknown): v is ComponentMapping => isFields(v) && isText(v.id) && isText(v.name) && typeof v.selected === 'boolean' && Array.isArray(v.links) && v.links.every(isLink)
  && (v.figma === undefined || (isFields(v.figma) && isText(v.figma.key) && isText(v.figma.name)));
const isLibrary = (v: unknown): v is LibraryFile => isFields(v) && isText(v.key) && isText(v.url) && isText(v.name) && isText(v.role);
const isIds = (v: unknown): v is readonly string[] => Array.isArray(v) && v.every(isText);
const isEdit = (v: unknown): v is SavedEdits[string][string] => isFields(v) && isText(v.key) && isFields(v.slot) && isFields(v.target) && isFields(v.after) && isFields(v.write);

export function parseSetup(stored: unknown): FileSetup | undefined {
  const v = unpack(stored);
  if (!isFields(v) || v.version !== VERSION) return undefined;
  return {
    connection: v.connection === 'rest' ? 'rest' : 'library',
    libraries: Array.isArray(v.libraries) ? v.libraries.filter(isLibrary) : [],
    ...(isText(v.variablesFileKey) ? { variablesFileKey: v.variablesFileKey } : {}),
    ...(isText(v.modeCollectionId) ? { modeCollectionId: v.modeCollectionId } : {}),
    sourceModes: pick(v.sourceModes, isMode),
    mappings: Array.isArray(v.mappings) ? v.mappings.filter(isMapping) : [],
    knownComponents: pick(v.knownComponents, isIds),
    folders: pick(v.folders, isIds),
    edits: Object.fromEntries(Object.entries(pick(v.edits, isFields)).map(([k, edits]) => [k, pick(edits, isEdit)])),
    ...(isText(v.openId) ? { openId: v.openId } : {}),
  };
}

const namesOf = (s: CodeSource): string[] => [s.label, folderOf(s) ?? ''].filter((n) => n !== '');

export function setupOf(state: AppState, edits: SavedEdits, openId: string | undefined): FileSetup {
  return {
    connection: state.connection, libraries: state.libraries, ...(state.variablesFileKey ? { variablesFileKey: state.variablesFileKey } : {}),
    ...(state.modeCollectionId ? { modeCollectionId: state.modeCollectionId } : {}),
    sourceModes: state.sourceModes, mappings: state.mappings, knownComponents: state.knownComponents,
    folders: Object.fromEntries(state.sources.map((s) => [s.id, namesOf(s)])),
    edits: Object.fromEntries(Object.entries(edits).filter(([, e]) => Object.keys(e).length > 0)),
    ...(openId ? { openId } : {}),
  };
}

/** Folders can have been removed, or replaced by others, while another Figma file was open. Renaming one is no reason to forget it. */
export function withSources(setup: FileSetup, sources: readonly CodeSource[]): FileSetup {
  const same = (s: CodeSource): boolean => !setup.folders[s.id] || namesOf(s).some((n) => setup.folders[s.id].includes(n));
  const kept = sources.filter(same);
  const ids = new Set(kept.map((s) => s.id));
  // A cleared folder keeps its mode, as in the file it was cleared in.
  const withCode = new Set(kept.filter((s) => s.state.status !== 'empty').map((s) => s.id));
  const has = (id: string): boolean => withCode.has(id);
  const gone = new Set(setup.mappings.flatMap((m) => m.links.map((l) => l.sourceId)).filter((id) => !has(id)));
  const own = <T>(r: Readonly<Record<string, T>>, of: ReadonlySet<string>): Record<string, T> => Object.fromEntries(Object.entries(r).filter(([id]) => of.has(id)));
  return {
    ...setup, sourceModes: own(setup.sourceModes, ids), knownComponents: own(setup.knownComponents, withCode),
    mappings: [...gone].reduce<readonly ComponentMapping[]>((list, id) => withoutSource(list, id), setup.mappings),
  };
}
