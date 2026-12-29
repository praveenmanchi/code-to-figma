// useWorkflow(): the component list and the open component's variables, built on AppState, the bridge or REST, and the
// core engines. Call it ONCE (above the screens): hook-local caches and unsaved edits then survive moving between screens.
import { useCallback, useMemo, useState } from 'react';
import { createFigmaPictures } from '../render/figmaPictures';
import { createFigmaData } from '../services/figmaData';
import type { FigmaData } from '../services/figmaData';
import type { LibraryFile } from '../../shared/types';
import { useLocalSummary } from '../hooks/useLocalSummary';
import { useApp } from '../state/AppContext';
import { pairsFor } from './selectors';
import type { WorkflowApi } from './types';
import { useBuilderApi } from './useBuilderApi';
import { useCatalog } from './useCatalog';
import { useReread } from './useReread';
import { useSpecs } from './useSpecs';
import { useReport } from './report/useReport';
import { useVariablesApi } from './variables/useVariablesApi';

const NO_LIBRARIES: readonly LibraryFile[] = [];

export interface WorkflowDeps {
  /** Replaces the bridge/REST data source (tests, stories). */
  readonly figmaData?: FigmaData;
}

function useFigmaData(override: FigmaData | undefined): FigmaData {
  const { state, bridge } = useApp();
  const rest = state.connection === 'rest';
  // Library mode only needs the bridge; REST mode also depends on the token and the files.
  const token = rest ? state.token : undefined;
  const libraries = rest ? state.libraries : NO_LIBRARIES;
  const variablesFileKey = rest ? state.variablesFileKey : undefined;
  return useMemo(
    () => override ?? createFigmaData({ mode: rest ? 'rest' : 'library', bridge, token, libraries, variablesFileKey }),
    [override, rest, bridge, token, libraries, variablesFileKey],
  );
}

export function useWorkflow(deps: WorkflowDeps = {}): WorkflowApi {
  const { state, dispatch, bridge } = useApp();
  useLocalSummary();
  const figmaData = useFigmaData(deps.figmaData);
  const catalogState = useCatalog(state, dispatch, figmaData);
  const { collections, status, reload } = catalogState;
  const pairs = useMemo(() => pairsFor(state, collections), [state.mappings, state.sources, state.sourceModes, state.modeCollectionId, collections]);
  const specs = useSpecs(figmaData);
  const { reset } = specs;
  const [reads, setReads] = useState(0);
  // Another read of Figma starts with new pictures.
  const figmaPictures = useMemo(() => createFigmaPictures((r) => figmaData.render(r.figma, r.variant, r.target)), [figmaData, reads]);
  const forgetFigma = useCallback(() => {
    setReads((n) => n + 1);
    reset();
    reload();
  }, [reset, reload]);
  const onApplied = useCallback(() => {
    figmaData.invalidate();
    forgetFigma();
  }, [figmaData, forgetFigma]);
  useReread(state, figmaData, forgetFigma);

  const collectionsError = status.status === 'error' ? status.error : collections.length === 0 ? state.localError : undefined;
  const builder = useBuilderApi({ state, dispatch, collections, specs, ...(collectionsError !== undefined ? { collectionsError } : {}) });
  const variables = useVariablesApi({ state, dispatch, bridge, pairs, catalogState, specs, builder, onApplied });
  const report = useReport({ state, figmaData, builder, allEdits: variables.allEdits });
  const open = (id: string): void => {
    figmaPictures.forgetFailed();
    variables.open(id);
  };
  return { builder, variables: { ...variables, open }, figmaPictures, report };
}
