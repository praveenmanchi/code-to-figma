// Figma libraries in Settings: checking the token, adding, syncing and removing files, and reading the open file.
import { useCallback, useEffect, useState } from 'react';
import type { LibraryFile, LibraryRole } from '../../shared/types';
import { useApp } from '../state/AppContext';
import { checkToken, fetchLibrary, friendlyError } from '../services/libraries';
import type { ClientFactory } from '../services/libraries';
import { loadLocalSummary } from '../services/localSummary';
import { useBusy } from './useBusy';

/** Busy key used while the open file (library mode) is being read. */
export const LOCAL_BUSY_KEY = 'local';

export interface LibrariesApi {
  busyKeys: ReadonlySet<string>;
  error?: string;
  /** Resolves true when Figma accepts the token. */
  validate(): Promise<boolean>;
  /** Resolves true when the file was connected, false when it failed (the error is in `error`). */
  add(url: string, role: LibraryRole | 'auto'): Promise<boolean>;
  sync(file: LibraryFile): Promise<void>;
  remove(file: LibraryFile): void;
  refreshLocal(): Promise<void>;
}

type Run = (key: string, work: () => Promise<void>) => Promise<boolean>;

/** Runs keyed work, clearing the previous error first and capturing a failure as a friendly message. */
function useRunner() {
  const { busyKeys, track } = useBusy();
  const [error, setError] = useState<string>();
  const run: Run = useCallback(
    async (key, work) => {
      setError(undefined);
      try {
        await track(key, work);
        return true;
      } catch (e: unknown) {
        setError(friendlyError(e));
        return false;
      }
    },
    [track],
  );
  return { busyKeys, track, error, run };
}

/** Reads the open file through the main thread, tracked under LOCAL_BUSY_KEY; loads it once in library mode. */
function useLocalLibrary(track: ReturnType<typeof useBusy>['track']): () => Promise<void> {
  const { state, dispatch, bridge } = useApp();
  const refreshLocal = useCallback(() => track(LOCAL_BUSY_KEY, () => loadLocalSummary(bridge, dispatch, { fresh: true })), [bridge, dispatch, track]);
  useEffect(() => {
    // useLocalSummary may be reading it already: then this only shows that it is being read.
    if (state.connection === 'library' && !state.local && !state.localError) void track(LOCAL_BUSY_KEY, () => loadLocalSummary(bridge, dispatch));
  }, [state.connection, state.local, state.localError, bridge, dispatch, track]);
  return refreshLocal;
}

export function useLibraries(factory?: ClientFactory): LibrariesApi {
  const { state, dispatch } = useApp();
  const { busyKeys, track, error, run } = useRunner();
  const refreshLocal = useLocalLibrary(track);

  const { token, settingsCancelled: startedAt } = state;

  const validate = async (): Promise<boolean> => {
    dispatch({ type: 'token-status', token, status: { state: 'checking' } });
    try {
      const { handle } = await checkToken(token, factory);
      dispatch({ type: 'token-status', token, status: { state: 'valid', handle } });
      return true;
    } catch (e: unknown) {
      dispatch({ type: 'token-status', token, status: { state: 'invalid', message: friendlyError(e) } });
      return false;
    }
  };

  // The reducer picks the variables file (first file with variables) on library-upsert / library-remove.
  const add = (url: string, role: LibraryRole | 'auto') =>
    run('add', async () => {
      dispatch({ type: 'library-upsert', file: await fetchLibrary(token, url, role, factory), startedAt });
    });

  const sync = async (file: LibraryFile) => {
    await run(file.key, async () => {
      dispatch({ type: 'library-upsert', file: await fetchLibrary(token, file.url, file.role, factory), startedAt, sync: true });
    });
  };

  return { busyKeys, error, validate, add, sync, remove: (file) => dispatch({ type: 'library-remove', key: file.key }), refreshLocal };
}
