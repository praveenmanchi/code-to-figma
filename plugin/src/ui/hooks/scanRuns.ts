// Which scan of a source may still report. Kept per dispatch, not per component, so a scan started before the page was
// left is dropped too when the source is scanned again, cleared or removed later.
import type { Dispatch } from 'react';
import type { SourceId } from '../../shared/types';
import type { Action } from '../state/reducer';

type Runs = ReadonlyMap<SourceId, symbol>;

const runs = new WeakMap<Dispatch<Action>, Runs>();

export function runOf(dispatch: Dispatch<Action>, id: SourceId): symbol | undefined {
  return runs.get(dispatch)?.get(id);
}

/** Starts a run (or just ends the running one) and returns whether it is still the latest of its source. */
export function startRun(dispatch: Dispatch<Action>, id: SourceId): () => boolean {
  const token = Symbol(id);
  runs.set(dispatch, new Map([...(runs.get(dispatch) ?? []), [id, token]]));
  return () => runOf(dispatch, id) === token;
}

/** Results of scans that are still running for these sources are dropped. */
export function endRuns(dispatch: Dispatch<Action>, ids: readonly SourceId[]): void {
  ids.forEach((id) => startRun(dispatch, id));
}

/** Sources with a run that are not in the list any more. */
export function orphanedRuns(dispatch: Dispatch<Action>, ids: readonly SourceId[]): SourceId[] {
  return [...(runs.get(dispatch)?.keys() ?? [])].filter((id) => !ids.includes(id));
}
