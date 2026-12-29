// React context wiring for state, dispatch and the main-thread bridge, plus persistence to clientStorage (see persistence.ts).
import { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState } from 'react';
import type { Dispatch, MutableRefObject, ReactNode } from 'react';
import type { Bridge } from '../bridge';
import { changedFields, keysSetBy, readStored, snapshotOf, writeErrorText } from './persistence';
import type { StorageWrite } from './persistence';
import { initialState, reducer } from './reducer';
import type { Action, AppState } from './reducer';

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<Action>;
  bridge: Bridge;
}

const Ctx = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const value = useContext(Ctx);
  if (!value) throw new Error('useApp must be used inside <AppProvider>');
  return value;
}

/** Bookkeeping of the persistence effect (replaced, never mutated in place). */
interface StorageBook {
  /** JSON last stored (or read) per key; advanced only after a successful write. */
  baseline?: Readonly<Record<string, string>>;
  unreadable: ReadonlySet<string>;
  forced: ReadonlySet<string>;
  inflight: ReadonlyMap<string, string>;
  /** Keys whose last write failed. */
  failed: ReadonlySet<string>;
}

const without = <T,>(set: ReadonlySet<T>, item: T): ReadonlySet<T> => new Set([...set].filter((x) => x !== item));
const withoutKey = (map: ReadonlyMap<string, string>, key: string): ReadonlyMap<string, string> => new Map([...map].filter(([k]) => k !== key));

function writeOne(book: MutableRefObject<StorageBook>, bridge: Bridge, dispatch: Dispatch<Action>, w: StorageWrite): void {
  book.current = { ...book.current, inflight: new Map([...book.current.inflight, [w.key, w.json]]) };
  const settle = () => {
    if (book.current.inflight.get(w.key) === w.json) book.current = { ...book.current, inflight: withoutKey(book.current.inflight, w.key) };
  };
  bridge.request('storage:set', { key: w.key, value: w.value }).then(
    () => {
      settle();
      const b = book.current;
      const failed = without(b.failed, w.key);
      book.current = { ...b, baseline: { ...b.baseline, [w.key]: w.json }, forced: without(b.forced, w.key), failed };
      // The last failing key saved: the "could not be saved" message no longer applies.
      if (b.failed.size > 0 && failed.size === 0) dispatch({ type: 'storage-error', error: undefined });
    },
    (e: unknown) => {
      settle();
      // Baseline not advanced: the next change retries this key.
      book.current = { ...book.current, failed: new Set([...book.current.failed, w.key]) };
      dispatch({ type: 'storage-error', error: writeErrorText(w.key, e) });
    },
  );
}

interface Persistence {
  markUnreadable(keys: readonly string[]): void;
  markUserSet(keys: readonly string[]): void;
  /** Cancel in Settings: what was set there was not meant to be saved. */
  undoUserSet(): void;
}

/** Persists the fields that should survive a plugin restart: only changed, readable (or user-set) keys, after hydration. */
function usePersistence(state: AppState, bridge: Bridge, dispatch: Dispatch<Action>): Persistence {
  const book = useRef<StorageBook>({ unreadable: new Set(), forced: new Set(), inflight: new Map(), failed: new Set() });
  // Bumped when an unreadable key is set by the user: the value may be unchanged (e.g. back to the default).
  const [forcedRevision, setForcedRevision] = useState(0);
  useEffect(() => {
    if (!state.hydrated) return;
    if (!book.current.baseline) book.current = { ...book.current, baseline: snapshotOf(state) };
    if (state.settingsOpen) return; // Cancel must leave no trace
    const b = book.current;
    changedFields(state, b.baseline ?? {}, b).forEach((w) => writeOne(book, bridge, dispatch, w));
  }, [state.hydrated, state.settingsOpen, state.token, state.connection, state.libraries, state.variablesFileKey, forcedRevision, bridge, dispatch]);

  const markUnreadable = useCallback((keys: readonly string[]) => {
    book.current = { ...book.current, unreadable: new Set(keys) };
  }, []);
  const markUserSet = useCallback((keys: readonly string[]) => {
    const b = book.current;
    const explicit = keys.filter((k) => b.unreadable.has(k));
    if (explicit.length === 0) return;
    book.current = { ...b, unreadable: new Set([...b.unreadable].filter((k) => !explicit.includes(k))), forced: new Set([...b.forced, ...explicit]) };
    setForcedRevision((n) => n + 1);
  }, []);
  const undoUserSet = useCallback(() => {
    const b = book.current;
    book.current = { ...b, unreadable: new Set([...b.unreadable, ...b.forced]), forced: new Set() };
  }, []);
  return { markUnreadable, markUserSet, undoUserSet };
}

export function AppProvider({ bridge, children, initial }: { bridge: Bridge; children: ReactNode; initial?: AppState }) {
  const [state, rawDispatch] = useReducer(reducer, initial ?? initialState);
  const { markUnreadable, markUserSet, undoUserSet } = usePersistence(state, bridge, rawDispatch);
  const dispatch = useCallback<Dispatch<Action>>((action) => {
    markUserSet(keysSetBy(action));
    if (action.type === 'settings-restore') undoUserSet();
    rawDispatch(action);
  }, [markUserSet, undoUserSet]);

  useEffect(() => bridge.onInit((info) => rawDispatch({ type: 'init', info })), [bridge]);

  useEffect(() => {
    let cancelled = false;
    void readStored(bridge).then((h) => {
      if (cancelled) return;
      markUnreadable(h.unreadable);
      rawDispatch(h.action);
      if (h.error) rawDispatch({ type: 'storage-error', error: h.error });
    });
    return () => {
      cancelled = true;
    };
  }, [bridge, markUnreadable]);

  return <Ctx.Provider value={{ state, dispatch, bridge }}>{children}</Ctx.Provider>;
}
