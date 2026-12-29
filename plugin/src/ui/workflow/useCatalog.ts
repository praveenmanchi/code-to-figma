// Loads the variable catalog once screens 3+ are reached, and again after reload() (after an apply, or when Figma is read
// again: useReread).
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Dispatch } from 'react';
import type { VariableCatalog } from '../../shared/spec';
import type { CollectionSummary } from '../../shared/types';
import type { FigmaData } from '../services/figmaData';
import type { Action, AppState } from '../state/reducer';
import { errorText } from './loadable';
import { fallbackCollections } from './selectors';

export type CatalogStatus = { readonly status: 'idle' | 'loading' | 'ready' } | { readonly status: 'error'; readonly error: string };

export interface CatalogState {
  readonly status: CatalogStatus;
  /** Catalog collections, or the screen-2 summaries when the catalog is not available. */
  readonly collections: readonly CollectionSummary[];
  /** Catalog to compute recommendations with (an empty one built from the summaries when loading failed). */
  readonly catalog?: VariableCatalog;
  /** Clears the catalog so it is loaded again. */
  reload(): void;
}

export function useCatalog(state: AppState, dispatch: Dispatch<Action>, figmaData: FigmaData): CatalogState {
  const [status, setStatus] = useState<CatalogStatus>({ status: state.catalog ? 'ready' : 'idle' });
  const generation = useRef(0);
  const wanted = state.step >= 3 && !state.catalog;

  const reload = useCallback(() => {
    generation.current += 1;
    setStatus({ status: 'idle' });
    dispatch({ type: 'catalog', catalog: undefined });
  }, [dispatch]);

  useEffect(() => {
    if (!wanted || status.status !== 'idle') return;
    const gen = generation.current;
    setStatus({ status: 'loading' });
    figmaData
      .catalog()
      .then((catalog) => {
        if (gen !== generation.current) return;
        dispatch({ type: 'catalog', catalog });
        setStatus({ status: 'ready' });
      })
      .catch((e: unknown) => gen === generation.current && setStatus({ status: 'error', error: errorText(e) }));
  }, [wanted, status.status, figmaData, dispatch]);

  const fallback = useMemo(() => fallbackCollections(state), [state.connection, state.local, state.libraries, state.variablesFileKey]);
  // Libraries that are only pointed at have no modes to compare with.
  const collections = useMemo(
    () => state.catalog?.collections.filter((c) => !c.remote || fallback.some((f) => f.id === c.id)) ?? fallback,
    [state.catalog, fallback],
  );
  const catalog = useMemo<VariableCatalog | undefined>(() => {
    if (state.catalog) return state.catalog;
    return status.status === 'error' ? { collections: fallback, variables: [], overrides: {} } : undefined;
  }, [state.catalog, status.status, fallback]);
  return { status, collections, catalog, reload };
}
