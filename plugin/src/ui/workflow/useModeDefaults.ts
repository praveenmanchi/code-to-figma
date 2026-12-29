// Preselects the mode collection and, by name only, a mode per source (docs/multi-source-mapping.md rule 5).
import { useEffect, useRef } from 'react';
import type { Dispatch } from 'react';
import { defaultModeCollection, suggestSourceModes } from '../../core/mapping';
import type { CollectionSummary } from '../../shared/types';
import { modeCollectionOf } from '../state/reducer';
import type { Action, AppState } from '../state/reducer';

export function useModeDefaults(state: AppState, dispatch: Dispatch<Action>, collections: readonly CollectionSummary[]): void {
  const { sources, sourceModes } = state;
  const collection = modeCollectionOf(state, collections);

  useEffect(() => {
    if (collection || collections.length === 0) return;
    const chosen = defaultModeCollection(collections, sources);
    if (chosen) dispatch({ type: 'mode-collection', collectionId: chosen.id, sourceModes: suggestSourceModes(sources, chosen) });
  }, [collection, collections, sources, dispatch]);

  // Each label is tried once per collection, so a mode the user cleared does not come back; an added or renamed source is new.
  const tried = useRef<ReadonlySet<string>>(new Set());
  useEffect(() => {
    if (!collection) return;
    const keyOf = (s: AppState['sources'][number]): string => `${collection.id}|${s.id}|${s.label}`;
    const fresh = sources.filter((s) => !tried.current.has(keyOf(s)));
    // Only existing sources are remembered: the id of a removed source can be given to another folder.
    tried.current = new Set(sources.map(keyOf));
    const modes = suggestSourceModes(fresh.filter((s) => !sourceModes[s.id]), collection, sourceModes);
    if (Object.keys(modes).length > 0) dispatch({ type: 'source-modes', modes });
  }, [collection, sources, sourceModes, dispatch]);
}
