// Reads the open file's library summary once, whoever asks first (screen 1 needs it for the master picker, screen 2 shows it).
import type { Dispatch } from 'react';
import type { Bridge } from '../bridge';
import type { Action } from '../state/reducer';
import { friendlyError } from './libraries';

const TIMEOUT_MS = 120_000;

/** The read in progress per bridge. */
const running = new WeakMap<Bridge, Promise<void>>();

/**
 * Joins a read in progress. `fresh` starts another one (the file changed) and drops the result of the older one.
 * Never rejects: a failure is stored as the local error.
 */
export function loadLocalSummary(bridge: Bridge, dispatch: Dispatch<Action>, opts: { readonly fresh?: boolean } = {}): Promise<void> {
  const current = running.get(bridge);
  if (current && !opts.fresh) return current;
  const read = async (): Promise<Action> => {
    try {
      return { type: 'local', summary: await bridge.request('library:local-summary', {}, TIMEOUT_MS) };
    } catch (e: unknown) {
      return { type: 'local', error: friendlyError(e) };
    }
  };
  const work: Promise<void> = read().then((action) => {
    if (running.get(bridge) !== work) return;
    running.delete(bridge);
    dispatch(action);
  });
  running.set(bridge, work);
  return work;
}
