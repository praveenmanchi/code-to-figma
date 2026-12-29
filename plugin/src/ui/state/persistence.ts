// clientStorage persistence of the settings that survive a plugin restart.
// Each key is read with its own catch: a key that could not be read is not written this session (so a failed
// read cannot replace the stored value with the default) until the user explicitly sets it; only keys whose
// value changed are written, and a failed write is retried on the next change.
import { STORAGE_KEYS } from '../../shared/messages';
import type { ConnectionMode, LibraryFile } from '../../shared/types';
import type { Bridge } from '../bridge';
import type { Action, AppState, CodeSource } from './reducer';
import { savedReader } from './savedCode';
import { parseSetup, parseSources, SOURCES_KEY } from './savedSetup';
import type { SavedSource } from './savedSetup';

export const VARIABLES_FILE_KEY = 'c2f.variablesFileKey';

interface PersistedField {
  readonly key: string;
  readonly label: string;
  read(state: AppState): unknown;
}

export const PERSISTED: readonly PersistedField[] = [
  { key: STORAGE_KEYS.token, label: 'REST token', read: (s) => s.token },
  { key: STORAGE_KEYS.connection, label: 'connection mode', read: (s) => s.connection },
  { key: STORAGE_KEYS.libraries, label: 'library files', read: (s) => s.libraries },
  { key: VARIABLES_FILE_KEY, label: 'variables file', read: (s) => s.variablesFileKey ?? null },
];

type HydrateAction = Extract<Action, { type: 'hydrate' }>;

export interface Hydration {
  readonly action: HydrateAction;
  /** Keys whose read failed: they are not persisted this session. */
  readonly unreadable: readonly string[];
  /** User-facing message when some key could not be read. */
  readonly error?: string;
}

type KeyRead = { readonly key: string; readonly ok: true; readonly value: unknown } | { readonly key: string; readonly ok: false; readonly error: string };

function messageOf(e: unknown): string {
  if (e instanceof Error && e.message.trim() !== '') return e.message;
  return typeof e === 'string' && e.trim() !== '' ? e : 'Unexpected error';
}

const labelOf = (key: string): string => PERSISTED.find((f) => f.key === key)?.label ?? key;

async function readKey(bridge: Bridge, key: string): Promise<KeyRead> {
  try {
    return { key, ok: true, value: await bridge.request('storage:get', { key }) };
  } catch (e: unknown) {
    return { key, ok: false, error: messageOf(e) };
  }
}

function hydrateAction(values: Readonly<Record<string, unknown>>): HydrateAction {
  const token = values[STORAGE_KEYS.token];
  const connection = values[STORAGE_KEYS.connection];
  const libraries = values[STORAGE_KEYS.libraries];
  const vars = values[VARIABLES_FILE_KEY];
  return {
    type: 'hydrate',
    token: typeof token === 'string' ? token : undefined,
    connection: connection === 'rest' || connection === 'library' ? (connection as ConnectionMode) : undefined,
    libraries: Array.isArray(libraries) ? (libraries as LibraryFile[]) : undefined,
    variablesFileKey: typeof vars === 'string' ? vars : undefined,
  };
}

interface StoredSetup {
  readonly action: Pick<HydrateAction, 'sources' | 'setup' | 'setupUnreadable'>;
  readonly error?: string;
}

function toSource(bridge: Bridge, { folder, ...info }: SavedSource): CodeSource {
  if (!folder) return { ...info, state: { status: 'empty' } };
  return { ...info, state: { status: 'picked', rootLabel: folder.label }, read: savedReader(bridge, info.id, folder.label), saved: folder };
}

/** The code folders as they are stored now: the plugin can also be open in another Figma file. Never rejects. */
export async function findSources(bridge: Bridge): Promise<CodeSource[]> {
  // Without the list, Settings show the folders this run knows; saving reads it again.
  const list = await bridge.request('storage:get', { key: SOURCES_KEY }).catch(() => undefined);
  return (parseSources(list) ?? []).map((s) => toSource(bridge, s));
}

/** Code folders, and what was set up for this Figma file. The code itself is read when it is scanned. */
async function readSetup(bridge: Bridge): Promise<StoredSetup> {
  try {
    const [list, stored] = await Promise.all([bridge.request('storage:get', { key: SOURCES_KEY }), bridge.request('setup:get', {})]);
    const sources = parseSources(list);
    const setup = parseSetup(stored);
    return { action: { ...(sources ? { sources: sources.map((s) => toSource(bridge, s)) } : {}), ...(setup ? { setup } : {}) } };
  } catch (e: unknown) {
    return { action: { setupUnreadable: true }, error: `Your code folders and setup could not be read: ${messageOf(e)}. They will not be overwritten this session.` };
  }
}

/** Reads every persisted key independently; never rejects. */
export async function readStored(bridge: Bridge): Promise<Hydration> {
  const [reads, setup] = await Promise.all([Promise.all(PERSISTED.map((f) => readKey(bridge, f.key))), readSetup(bridge)]);
  const values = Object.fromEntries(reads.flatMap((r) => (r.ok ? [[r.key, r.value] as const] : [])));
  const failures = reads.flatMap((r) => (r.ok ? [] : [r]));
  const action = { ...hydrateAction(values), ...setup.action };
  if (failures.length === 0) return { action, unreadable: [], ...(setup.error ? { error: setup.error } : {}) };
  const names = failures.map((f) => labelOf(f.key)).join(', ');
  const error = `Saved settings could not be read (${names}): ${failures[0].error}. They will not be overwritten this session.${setup.error ? ` ${setup.error}` : ''}`;
  return { action, unreadable: failures.map((f) => f.key), error };
}

/** JSON of each persisted field, used as the baseline to detect changes. */
export function snapshotOf(state: AppState): Readonly<Record<string, string>> {
  return Object.fromEntries(PERSISTED.map((f) => [f.key, JSON.stringify(f.read(state))]));
}

export interface StorageWrite {
  readonly key: string;
  readonly value: unknown;
  readonly json: string;
}

export interface ChangeFilter {
  /** Keys whose read failed and that the user has not set since: never written. */
  readonly unreadable: ReadonlySet<string>;
  /** Unreadable keys the user explicitly set: written even when the value equals the baseline. */
  readonly forced?: ReadonlySet<string>;
  /** key → JSON being written right now: not written again. */
  readonly inflight?: ReadonlyMap<string, string>;
}

/** Fields to write: changed from the baseline (or forced), readable, and not already being written with this value. */
export function changedFields(state: AppState, baseline: Readonly<Record<string, string>>, filter: ChangeFilter): StorageWrite[] {
  return PERSISTED.flatMap((f) => {
    if (filter.unreadable.has(f.key)) return [];
    const value = f.read(state);
    const json = JSON.stringify(value);
    if (filter.inflight?.get(f.key) === json) return [];
    return json === baseline[f.key] && !filter.forced?.has(f.key) ? [] : [{ key: f.key, value, json }];
  });
}

/** Persisted keys an action sets on the user's behalf (an explicit choice, so an unreadable key may be saved). */
export function keysSetBy(action: Action): readonly string[] {
  switch (action.type) {
    case 'token': return [STORAGE_KEYS.token];
    case 'connection': return [STORAGE_KEYS.connection];
    // library-upsert / library-remove edit a list that may not have been read: saving it would overwrite the stored one.
    case 'variables-file': return [VARIABLES_FILE_KEY];
    default: return [];
  }
}

export const writeErrorText = (key: string, e: unknown): string => `Settings could not be saved (${labelOf(key)}): ${messageOf(e)}`;
