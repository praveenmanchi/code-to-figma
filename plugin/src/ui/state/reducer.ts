// Pure app state reducer. Every update returns a new object. State types: model.ts; sources, mappings and modes: mappingReducer.ts.
import type { ConnectionMode, LibraryFile, LocalLibrarySummary } from '../../shared/types';
import type { InitInfo } from '../../shared/messages';
import type { VariableCatalog } from '../../shared/spec';
import { reduceMapping, withMasters } from './mappingReducer';
import type { MappingAction } from './mappingReducer';
import { initialState } from './model';
import type { AppState, CodeSource, StepId, TokenStatus } from './model';
import { withSources } from './savedSetup';
import type { FileSetup } from './savedSetup';

export { configuredSources, folderOf, folderWarning, initialState, isRemovableSource, knownFigmaComponents, libraryLoaded, mappingSources, modeCollectionOf, readyIndexes } from './model';
export type { AppState, CodeSource, PickedFiles, SourceReader, SourceState, StepId, TokenStatus } from './model';

const SETTINGS_KEYS = [
  'sources', 'knownComponents', 'mappings', 'modeCollectionId', 'sourceModes', 'connection', 'token', 'tokenStatus', 'libraries', 'variablesFileKey',
] as const;

/** The part of the state that the Settings screen edits. */
export type Settings = Pick<AppState, (typeof SETTINGS_KEYS)[number]>;

export function settingsOf(state: AppState): Settings {
  return Object.fromEntries(SETTINGS_KEYS.map((k) => [k, state[k]])) as unknown as Settings;
}

export type Action =
  | { type: 'init'; info: InitInfo }
  | { type: 'hydrate'; token?: string; connection?: ConnectionMode; libraries?: readonly LibraryFile[]; variablesFileKey?: string; sources?: readonly CodeSource[]; setup?: FileSetup; setupUnreadable?: boolean }
  | { type: 'go'; step: StepId }
  | { type: 'connection'; mode: ConnectionMode; startedAt?: number }
  | { type: 'token'; token: string }
  /** `token`: the one that was checked. */
  | { type: 'token-status'; token: string; status: TokenStatus }
  /** `startedAt`: `settingsCancelled` when the file was asked for. `sync`: only a file that is still listed. */
  | { type: 'library-upsert'; file: LibraryFile; startedAt?: number; sync?: boolean }
  | { type: 'library-remove'; key: string }
  | { type: 'local'; summary?: LocalLibrarySummary; error?: string }
  | { type: 'variables-file'; key?: string }
  | { type: 'catalog'; catalog?: VariableCatalog }
  | { type: 'settings-open' }
  | { type: 'settings-save' }
  /** Folders added by the plugin in another Figma file, read when Settings open; known ids are ignored. */
  | { type: 'sources-found'; sources: readonly CodeSource[] }
  /** Cancel in Settings: puts back everything Settings can change. */
  | { type: 'settings-restore'; settings: Settings }
  | { type: 'storage-error'; error?: string }
  | MappingAction;

function upsert(list: readonly LibraryFile[], file: LibraryFile): LibraryFile[] {
  const i = list.findIndex((f) => f.key === file.key);
  return i === -1 ? [...list, file] : list.map((f, j) => (j === i ? file : f));
}

const hasVariables = (f: LibraryFile): boolean => (f.collections?.length ?? 0) > 0;

/** Keeps the chosen variables file while it is listed and has variables; otherwise falls back to the first file with variables. */
function pickVariablesFile(libraries: readonly LibraryFile[], current: string | undefined): string | undefined {
  const chosen = libraries.find((f) => f.key === current);
  if (chosen && hasVariables(chosen)) return current;
  return libraries.find(hasVariables)?.key ?? chosen?.key;
}

const isCancelled = (state: AppState, startedAt: number | undefined): boolean => startedAt !== undefined && startedAt !== state.settingsCancelled;

function restore(saved: readonly CodeSource[], setup: FileSetup | undefined): Partial<AppState> {
  // The first three are always there.
  const sources = [...initialState.sources.filter((s) => !saved.some((o) => o.id === s.id)), ...saved];
  if (!setup) return { sources };
  const { edits, openId, folders: _folders, ...own } = withSources(setup, sources);
  const { modeCollectionId, knownComponents } = own;
  // Also when this file has none: the shared one belongs to another Figma file.
  return { sources, ...own, variablesFileKey: own.variablesFileKey, restored: { edits, settledSources: Object.keys(knownComponents), ...(openId ? { openId } : {}), ...(modeCollectionId ? { modeCollectionId } : {}) } };
}

function reduce(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'init':
      return { ...state, init: action.info };
    case 'hydrate':
      return {
        ...state,
        hydrated: true,
        token: action.token ?? state.token,
        connection: action.connection ?? state.connection,
        libraries: action.libraries ?? state.libraries,
        variablesFileKey: action.variablesFileKey ?? state.variablesFileKey,
        ...(action.setupUnreadable ? { setupUnreadable: true } : {}),
        ...restore(action.sources ?? state.sources, action.setup),
      };
    case 'go':
      return { ...state, step: action.step };
    case 'connection':
      return isCancelled(state, action.startedAt) ? state : { ...state, connection: action.mode };
    case 'token':
      return { ...state, token: action.token, tokenStatus: { state: 'none' } };
    case 'token-status':
      return action.token === state.token ? { ...state, tokenStatus: action.status } : state;
    case 'library-upsert': {
      if (isCancelled(state, action.startedAt) || (action.sync && !state.libraries.some((f) => f.key === action.file.key))) return state;
      const libraries = upsert(state.libraries, action.file);
      return { ...state, libraries, variablesFileKey: pickVariablesFile(libraries, state.variablesFileKey) };
    }
    case 'library-remove': {
      const libraries = state.libraries.filter((f) => f.key !== action.key);
      return { ...state, libraries, variablesFileKey: pickVariablesFile(libraries, state.variablesFileKey) };
    }
    case 'local':
      return { ...state, local: action.summary, localError: action.error, localReads: state.localReads + 1 };
    case 'variables-file':
      return { ...state, variablesFileKey: action.key };
    case 'catalog':
      return { ...state, catalog: action.catalog };
    case 'settings-open':
      return { ...state, settingsOpen: true };
    case 'settings-save':
      return { ...state, settingsOpen: false, touched: true };
    case 'sources-found': {
      const added = action.sources.filter((s) => !state.sources.some((o) => o.id === s.id));
      return state.settingsOpen && added.length > 0 ? { ...state, sources: [...state.sources, ...added] } : state;
    }
    case 'settings-restore':
      return {
        ...state, ...action.settings, settingsOpen: false, settingsCancelled: state.settingsCancelled + 1,
        // A check that was running then may never report again.
        ...(action.settings.tokenStatus.state === 'checking' ? { tokenStatus: { state: 'none' } } : {}),
      };
    case 'storage-error':
      return { ...state, storageError: action.error };
    default:
      return reduceMapping(state, action);
  }
}

/** Actions that can change which Figma components are known, or put back mappings from before they were. */
const LIBRARY_ACTIONS: ReadonlySet<Action['type']> = new Set<Action['type']>(['hydrate', 'connection', 'library-upsert', 'library-remove', 'local', 'settings-restore']);

/** What the user does with the components themselves; Settings count when they are saved. */
const USER_ACTIONS: ReadonlySet<Action['type']> = new Set<Action['type']>([
  'mapping-upsert', 'mapping-remove', 'mapping-rename', 'mapping-select', 'mapping-master', 'mapping-link-upsert', 'mapping-link-remove', 'link-mode',
]);

export function reducer(state: AppState, action: Action): AppState {
  const next = reduce(state, action);
  const touched = next !== state && !state.touched && USER_ACTIONS.has(action.type) ? { ...next, touched: true } : next;
  return LIBRARY_ACTIONS.has(action.type) ? withMasters(touched) : touched;
}
