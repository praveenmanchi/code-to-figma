// Code sources: scan orchestration (intake → index, reported through the store) and adding, renaming and removing sources.
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { buildPlatformIndexAsync } from '../../core/indexer';
import { detectPlatform } from '../../core/intake/detect';
import { nextSourceId } from '../../core/mapping';
import type { CodeSourceInfo, ParseIssue, Platform, PlatformIndex, SourceFile, SourceId } from '../../shared/types';
import { useApp } from '../state/AppContext';
import { folderOf } from '../state/reducer';
import type { CodeSource, PickedFiles, SourceReader, SourceState } from '../state/reducer';
import { droppedEntries, fromEntries, fromFileInput, fromZipFile } from '../lib/intakeSources';
import { PLATFORM_LABEL } from '../lib/platforms';
import { endRuns, orphanedRuns, startRun } from './scanRuns';

const message = (e: unknown): string => (e instanceof Error ? e.message : 'Could not read those files.');

/** Scans report to one source; a result is dropped when the source was scanned again, cleared or removed meanwhile. */
export interface ScanApi {
  /** Remembers a folder from the folder picker, or one .zip file; nothing is read until scanAll. */
  pick(sourceId: SourceId, files: readonly File[]): void;
  /** Same for a dropped folder or .zip. Call it in the drop event. */
  pickDrop(sourceId: SourceId, items: DataTransferItemList): void;
  /** Scans every source that has a folder. Resolves when all are done, true when every one worked; failures are kept in the sources. */
  scanAll(): Promise<boolean>;
  clear(sourceId: SourceId): void;
  /** Adds an empty source and returns its id, which can be scanned at once. A blank label becomes "Web 2". */
  addSource(platform: Platform, label?: string): SourceId;
  renameSource(sourceId: SourceId, label: string): void;
  /** Added sources only. */
  removeSource(sourceId: SourceId): void;
}

function mismatchIssue(platform: Platform, files: readonly SourceFile[], rootLabel: string): ParseIssue[] {
  const detected = detectPlatform(files);
  if (!detected || detected === platform) return [];
  return [{ file: rootLabel, message: `This folder looks like ${PLATFORM_LABEL[detected]} code, not ${PLATFORM_LABEL[platform]}.`, severity: 'warning' }];
}

async function indexOf(platform: Platform, { files, rootLabel }: PickedFiles, report: (state: SourceState) => void): Promise<PlatformIndex> {
  if (files.length === 0) throw new Error('No supported source files found (Swift, Android XML, TSX/JSX, CSS/SCSS, Tailwind config).');
  const index = await buildPlatformIndexAsync(platform, files, rootLabel, (p) => report({ status: 'scanning', rootLabel, done: p.done, total: p.total }));
  return { ...index, issues: [...mismatchIssue(platform, files, rootLabel), ...index.issues] };
}

/** "Web 2" for web-2; the plain platform name for the first one. */
function defaultLabel(id: SourceId, platform: Platform): string {
  const n = id.slice(platform.length + 1);
  return n === '' ? PLATFORM_LABEL[platform] : `${PLATFORM_LABEL[platform]} ${n}`;
}

function useSourceList() {
  const { state, dispatch } = useApp();
  // Includes sources added since the last render, so a new one can be scanned at once.
  const list = useRef<readonly CodeSource[]>(state.sources);
  list.current = state.sources;

  useEffect(() => {
    // Removed elsewhere: its id can be given to another folder.
    endRuns(dispatch, orphanedRuns(dispatch, state.sources.map((s) => s.id)));
  }, [state.sources, dispatch]);

  const addSource = useCallback((platform: Platform, label?: string): SourceId => {
    const id = nextSourceId(list.current, platform);
    const trimmed = label?.trim();
    const info: CodeSourceInfo = { id, platform, label: trimmed ? trimmed : defaultLabel(id, platform) };
    list.current = [...list.current, { ...info, state: { status: 'empty' } }];
    endRuns(dispatch, [id]);
    dispatch({ type: 'source-add', source: info });
    return id;
  }, [dispatch]);
  return { list, addSource };
}

interface Reader {
  readonly rootLabel: string;
  readonly read: SourceReader;
}

/** The File objects stay readable while the plugin is open, so a later scan sees changed files. */
function readerOf(files: readonly File[]): Reader {
  const [first] = files;
  if (files.length === 1 && /\.zip$/i.test(first.name)) return { rootLabel: first.name.replace(/\.zip$/i, ''), read: () => fromZipFile(first) };
  return { rootLabel: first.webkitRelativePath.split('/')[0] || first.name, read: () => fromFileInput(files) };
}

export function useScan(): ScanApi {
  const { dispatch } = useApp();
  const { list, addSource } = useSourceList();

  const setReader = useCallback((id: SourceId, reader: Reader): void => {
    endRuns(dispatch, [id]);
    dispatch({ type: 'source-pick', id, ...reader });
  }, [dispatch]);
  const pick = useCallback((id: SourceId, files: readonly File[]): void => {
    if (files.length > 0) setReader(id, readerOf(files));
  }, [setReader]);
  const pickDrop = useCallback((id: SourceId, items: DataTransferItemList): void => {
    const entries = droppedEntries(items);
    if (entries.length > 0) setReader(id, { rootLabel: entries[0].name.replace(/\.zip$/i, ''), read: () => fromEntries(entries) });
  }, [setReader]);

  const run = useCallback(async ({ id, platform, read, ...source }: CodeSource): Promise<boolean> => {
    if (!read) return source.state.status === 'empty' || source.state.status === 'ready';
    const isLatest = startRun(dispatch, id);
    const report = (state: SourceState): void => {
      if (isLatest()) dispatch({ type: 'source', id, state });
    };
    report({ status: 'scanning', rootLabel: folderOf(source) ?? '…', done: 0, total: 0 });
    try {
      const picked = await read();
      const index = await indexOf(platform, picked, report);
      report({ status: 'ready', index, ...(platform === 'web' ? { files: picked.files } : {}) });
      return true;
    } catch (e: unknown) {
      report({ status: 'error', message: message(e) });
      return false;
    }
  }, [dispatch]);

  const scanAll = useCallback(async (): Promise<boolean> => (await Promise.all(list.current.map(run))).every(Boolean), [list, run]);

  return useMemo(() => ({
    pick,
    pickDrop,
    scanAll,
    clear: (id) => {
      endRuns(dispatch, [id]);
      dispatch({ type: 'source', id, state: { status: 'empty' } });
    },
    addSource,
    renameSource: (id, label) => dispatch({ type: 'source-rename', id, label }),
    removeSource: (id) => {
      endRuns(dispatch, [id]);
      dispatch({ type: 'source-remove', id });
    },
  }), [pick, pickDrop, scanAll, addSource, dispatch]);
}
