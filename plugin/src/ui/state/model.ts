// App state: types, initial value and small readers.
import { modeCollections } from '../../core/mapping';
import type { KnownComponents, MappingSource, SourceModes } from '../../core/mapping';
import type { InitInfo } from '../../shared/messages';
import type { ComponentMapping, VariableCatalog } from '../../shared/spec';
import type {
  CodeSourceInfo, CollectionSummary, ConnectionMode, FigmaComponentSummary, LibraryFile, LocalLibrarySummary, Platform, PlatformIndex, SourceFile, SourceId,
} from '../../shared/types';
import { PLATFORMS } from '../../shared/types';
import type { Edits } from '../workflow/variables/pending';
import type { SavedFolder } from './savedSetup';
import { PLATFORM_LABEL } from '../lib/platforms';

/** 1 Start · 2 Scan · 3 Components · 4 Variables · 5 Updated. Settings and Help open on top of any of them. */
export type StepId = 1 | 2 | 3 | 4 | 5;

export interface PickedFiles {
  readonly files: readonly SourceFile[];
  readonly skipped: number;
  readonly rootLabel: string;
}

/** Reads the picked folder or zip; kept so that it can be scanned again without picking it again. */
export type SourceReader = () => Promise<PickedFiles>;

export type SourceState =
  | { status: 'empty' }
  /** A folder was chosen in Settings but not scanned yet. */
  | { status: 'picked'; rootLabel: string }
  | { status: 'scanning'; rootLabel: string; done: number; total: number }
  | { status: 'ready'; index: PlatformIndex; /** Web only: what the preview runs. */ files?: readonly SourceFile[]; /** The platform most files are for, when it is not the folder's. */ looksLike?: Platform }
  | { status: 'error'; message: string };

/** A code source and how far its scan is. */
export type CodeSource = CodeSourceInfo & {
  readonly state: SourceState;
  readonly read?: SourceReader;
  /** The folder is the copy kept from an earlier run, not the one on disk. */
  readonly saved?: SavedFolder;
};

/** Values not updated yet, by component and Figma component (editsKeyOf). */
export type SavedEdits = Readonly<Record<string, Edits>>;

/** What the last run left, for the parts that are not in this state. */
export interface Restored {
  readonly edits: SavedEdits;
  readonly openId?: string;
  readonly modeCollectionId?: string;
  /** Sources whose mode was chosen, or left empty on purpose, before. */
  readonly settledSources: readonly SourceId[];
}

export type TokenStatus =
  | { state: 'none' }
  | { state: 'checking' }
  | { state: 'valid'; handle?: string }
  | { state: 'invalid'; message: string };

export interface AppState {
  readonly step: StepId;
  readonly init?: InitInfo;
  /** Code folders in display order; starts with iOS, Android and Web, which cannot be removed. */
  readonly sources: readonly CodeSource[];
  /** Components seen by the last scan of each source: re-scans only suggest mappings for new ones. */
  readonly knownComponents: KnownComponents;
  readonly connection: ConnectionMode;
  readonly token: string;
  readonly tokenStatus: TokenStatus;
  readonly libraries: readonly LibraryFile[];
  readonly local?: LocalLibrarySummary;
  readonly localError?: string;
  /** How often the open file was read. An apply also changes `local` (created modes), but is not a new read. */
  readonly localReads: number;
  readonly variablesFileKey?: string;
  readonly hydrated: boolean;
  /** Screens 1 and 3: code components linked to their Figma master. */
  readonly mappings: readonly ComponentMapping[];
  /** Collection (base or extended) all modes come from. */
  readonly modeCollectionId?: string;
  /** Mode each source is represented by. */
  readonly sourceModes: SourceModes;
  /** Variables with values, loaded for screens 3–6. */
  readonly catalog?: VariableCatalog;
  /** Present when a setup of this file was put back at the start. */
  readonly restored?: Restored;
  /** The user set something up in this Figma file in this run. */
  readonly touched?: boolean;
  /** Settings are on screen: nothing is saved until they are. */
  readonly settingsOpen?: boolean;
  /** The saved folders or setup could not be read: nothing is written over them. */
  readonly setupUnreadable?: boolean;
  /** Saved settings that could not be read or written (shown to the user); absent when storage works. */
  readonly storageError?: string;
  /** Counts the times Settings were cancelled: what was still loading for them then is dropped. */
  readonly settingsCancelled: number;
}

export const initialState: AppState = {
  step: 1,
  sources: PLATFORMS.map((platform) => ({ id: platform, platform, label: PLATFORM_LABEL[platform], state: { status: 'empty' } })),
  knownComponents: {},
  connection: 'library',
  token: '',
  tokenStatus: { state: 'none' },
  libraries: [],
  localReads: 0,
  hydrated: false,
  mappings: [],
  sourceModes: {},
  settingsCancelled: 0,
};

/** Only sources added by the user can be removed; the first three can only be cleared. */
export function isRemovableSource(id: SourceId): boolean {
  return !initialState.sources.some((s) => s.id === id);
}

/** Every source in the form core/mapping works on: `index` is present once the source is scanned. */
export function mappingSources(state: Pick<AppState, 'sources'>): MappingSource[] {
  return state.sources.map(({ id, platform, label, state: s }) => ({ id, platform, label, ...(s.status === 'ready' ? { index: s.index } : {}) }));
}

/** Folder name to show for a source: picked, being scanned or scanned. */
export function folderOf(source: Pick<CodeSource, 'state'>): string | undefined {
  const { state } = source;
  if (state.status === 'picked' || state.status === 'scanning') return state.rootLabel;
  return state.status === 'ready' ? state.index.rootLabel : undefined;
}

/** What to tell the user when a folder holds the code of another platform. */
export function folderWarning({ platform, state }: Pick<CodeSource, 'platform' | 'state'>): string | undefined {
  if (state.status !== 'ready' || !state.looksLike) return undefined;
  return `This folder looks like ${PLATFORM_LABEL[state.looksLike]} code, not ${PLATFORM_LABEL[platform]}.`;
}

/** Sources with a folder (scanned or not). */
export function configuredSources(state: Pick<AppState, 'sources'>): CodeSource[] {
  return state.sources.filter((s) => s.state.status !== 'empty');
}

/** Indexes of the scanned sources, in source order (several can share a platform). */
export function readyIndexes(state: Pick<AppState, 'sources'>): PlatformIndex[] {
  return state.sources.flatMap((s) => (s.state.status === 'ready' ? [s.state.index] : []));
}

/** Figma components known in the current connection mode, de-duplicated by key. */
export function knownFigmaComponents(state: Pick<AppState, 'connection' | 'local' | 'libraries'>): FigmaComponentSummary[] {
  const all = state.connection === 'library' ? state.local?.components ?? [] : state.libraries.flatMap((l) => l.components ?? []);
  return [...new Map(all.map((c) => [c.key, c])).values()];
}

/** False until screen 2 has read a library: masters can only be chosen after that. */
export function libraryLoaded(state: Pick<AppState, 'connection' | 'local' | 'libraries'>): boolean {
  return state.connection === 'library' ? state.local !== undefined : state.libraries.length > 0;
}

/** The chosen mode collection, when it is (still) one modes can come from. */
export function modeCollectionOf(state: Pick<AppState, 'modeCollectionId'>, collections: readonly CollectionSummary[]): CollectionSummary | undefined {
  return modeCollections(collections).find((c) => c.id === state.modeCollectionId);
}
