// Writes the code folders and the setup of the open file, one after the other and only what changed.
import type { SourceId } from '../../shared/types';
import type { Bridge } from '../bridge';
import type { CodeSource, PickedFiles } from './model';
import { CODE_TIMEOUT_MS, codeKey, packCode } from './savedCode';
import { mergeSources, parseSources, setupToStore, SOURCES_KEY, sourcesToStore } from './savedSetup';
import type { FileSetup, SavedFolder, SavedSource } from './savedSetup';

/** Figma gives a plugin 5 MB; the rest is for the setups of the Figma files, the token and the libraries. */
const MAX_CODE_CHARS = 4_000_000;

export interface Snapshot {
  readonly sources: readonly CodeSource[];
  /** Absent while nothing was set up in this Figma file: files that are only looked at are not remembered. */
  readonly setup?: FileSetup;
  /** Folders of another Figma file that Settings showed since the last save: removing one there is a change made here. */
  readonly found?: readonly CodeSource[];
}

export interface SetupSaver {
  /** Saves this state; one that is still waiting is skipped. */
  save(next: Snapshot): void;
}

/** Why the last copy of a folder was not kept, and what has to change before it is tried again. */
interface Refused {
  readonly from: unknown;
  readonly others: number;
  /** Absent: it is too large. */
  readonly error?: string;
}

const textOf = (e: unknown): string => (e instanceof Error ? e.message : 'unexpected error');

const infoOf = (s: CodeSource, folder: SavedFolder | undefined): SavedSource => ({ id: s.id, platform: s.platform, label: s.label, ...(folder ? { folder } : {}) });

/** The copies of the code folders. */
function createFolderStore(bridge: Bridge, restored: readonly CodeSource[]) {
  const folders = new Map<SourceId, SavedFolder>(restored.flatMap((s) => (s.saved ? [[s.id, s.saved] as const] : [])));
  /** What the stored copy was made from. */
  const savedFrom = new Map<SourceId, unknown>();
  const refused = new Map<SourceId, Refused>();
  /** The folder as it was chosen in this run. */
  const chosen = new Map<SourceId, unknown>();

  const drop = (id: SourceId): Promise<null> => bridge.request('storage:delete', { key: codeKey(id) });
  const usedByOthers = (id: SourceId): number => [...folders].reduce((sum, [other, f]) => sum + (other === id ? 0 : f.size ?? 0), 0);

  const keep = async (id: SourceId, from: unknown, code: PickedFiles): Promise<void> => {
    const value = packCode(code);
    const others = usedByOthers(id);
    const label = code.rootLabel;
    if (others + value.length > MAX_CODE_CHARS) {
      refused.set(id, { from, others });
      // An older copy must not come back in its place.
      folders.set(id, { label });
      await drop(id);
      return;
    }
    try {
      await bridge.request('storage:set', { key: codeKey(id), value }, CODE_TIMEOUT_MS);
      folders.set(id, { label, savedAt: new Date().toISOString(), size: value.length });
      savedFrom.set(id, from);
      refused.delete(id);
    } catch (e: unknown) {
      refused.set(id, { from, others, error: textOf(e) });
      // The older copy of the same folder is better than none, and is shown with its date.
      if (folders.get(id)?.label === label) return;
      folders.set(id, { label });
      await drop(id);
    }
  };

  return {
    folderOf: (id: SourceId): SavedFolder | undefined => folders.get(id),
    /** Makes room first: copies of folders that were removed or cleared. */
    async forgetGone(sources: readonly CodeSource[]): Promise<void> {
      const gone = [...folders.keys()].filter((id) => (sources.find((s) => s.id === id)?.state.status ?? 'empty') === 'empty');
      for (const id of gone) {
        await drop(id);
        [folders, savedFrom, refused, chosen].forEach((m: Map<SourceId, unknown>) => m.delete(id));
      }
    },
    /** Added by the plugin in another Figma file. */
    find({ id, saved }: CodeSource): void {
      if (saved && !folders.has(id)) folders.set(id, saved);
    },
    /** `changedElsewhere`: another Figma file has replaced or removed this folder since. */
    async save({ id, state, read, saved }: CodeSource, changedElsewhere: () => Promise<boolean>): Promise<void> {
      if (!read || saved || (state.status !== 'picked' && state.status !== 'ready')) return;
      const from = state.status === 'ready' ? state.index : read;
      const last = refused.get(id);
      if (savedFrom.get(id) === from || (last?.from === from && usedByOthers(id) >= last.others)) return;
      // Only scanned again: that is no reason to put back the folder of this run.
      if (chosen.get(id) === read && (await changedElsewhere())) {
        savedFrom.set(id, from);
        return;
      }
      chosen.set(id, read);
      const code = await read().catch(() => undefined); // the scan says what is wrong with it
      if (code && code.files.length > 0) await keep(id, from, code);
    },
    problems(sources: readonly CodeSource[]): string[] {
      const of = (fits: boolean): CodeSource[] => sources.filter((s) => refused.has(s.id) && (refused.get(s.id)?.error !== undefined) === fits);
      const large = of(false).map((s) => s.label).join(', ');
      return [
        ...(large ? [`The code of ${large} does not fit in the 5 MB Figma gives the plugin. You will have to choose it again next time. A smaller folder, such as only your components, can be kept.`] : []),
        ...of(true).map((s) => `The code of ${s.label} could not be saved: ${refused.get(s.id)?.error}. Scan again to try once more.`),
      ];
    },
  };
}

/** `restored`: the sources as they were read at the start. `onError`: undefined when everything could be saved again. */
export function createSetupSaver(bridge: Bridge, restored: readonly CodeSource[], onError: (message: string | undefined) => void): SetupSaver {
  const store = createFolderStore(bridge, restored);
  /** The list as this run last knew it to be stored. */
  let base: readonly SavedSource[] = restored.map((s) => infoOf(s, s.saved));
  let writtenSetup: string | undefined;
  let found: readonly CodeSource[] = [];
  let waiting: Snapshot | undefined;
  let running = false;
  let reported: string | undefined;

  const saveSetup = async (setup: FileSetup | undefined): Promise<void> => {
    if (!setup) return;
    const value = setupToStore(setup);
    if (value === writtenSetup) return;
    await bridge.request('setup:set', { value, unsaved: Object.keys(setup.edits).length > 0 });
    writtenSetup = value;
  };

  const readList = async (): Promise<SavedSource[] | undefined> => parseSources(await bridge.request('storage:get', { key: SOURCES_KEY }));

  const changedElsewhere = async (id: SourceId): Promise<boolean> => {
    const stored = await readList();
    const entry = (list: readonly SavedSource[]): string => JSON.stringify(list.find((s) => s.id === id)) ?? '';
    return stored !== undefined && entry(stored) !== entry(base);
  };

  const learn = (sources: readonly CodeSource[]): void => {
    const added = sources.filter((s) => !base.some((b) => b.id === s.id));
    added.forEach(store.find);
    base = [...base, ...added.map((s) => infoOf(s, s.saved))];
  };

  /** The plugin can be open in several Figma files, which share the list: only what changed here is changed there. */
  const saveList = async (sources: readonly CodeSource[]): Promise<void> => {
    const own = sources.map((s) => infoOf(s, store.folderOf(s.id)));
    if (JSON.stringify(own) === JSON.stringify(base)) return;
    const stored = await readList();
    // Plain data, as Figma stores it.
    const value = JSON.parse(JSON.stringify(sourcesToStore(stored ? mergeSources(base, own, stored) : own))) as unknown;
    await bridge.request('storage:set', { key: SOURCES_KEY, value });
    base = own;
  };

  /** Every step is tried: one that fails must not keep the others from being saved. */
  const saveAll = async ({ sources, setup }: Snapshot): Promise<string[]> => {
    learn(found);
    found = [];
    const steps = [() => store.forgetGone(sources), () => saveSetup(setup), ...sources.map((s) => () => store.save(s, () => changedElsewhere(s.id))), () => saveList(sources)];
    const errors: string[] = [];
    for (const step of steps) {
      await step().catch((e: unknown) => errors.push(textOf(e)));
    }
    return [...(errors.length > 0 ? [`Your setup could not be saved: ${errors[0]}`] : []), ...store.problems(sources)];
  };

  const run = async (): Promise<void> => {
    running = true;
    while (waiting) {
      const next = waiting;
      waiting = undefined;
      const message = (await saveAll(next)).join(' ') || undefined;
      if (message !== reported) onError(message);
      reported = message;
    }
    running = false;
  };

  return {
    save: (next) => {
      waiting = next;
      // Not lost when this state is skipped.
      found = [...found, ...(next.found ?? [])];
      if (!running) void run();
    },
  };
}
