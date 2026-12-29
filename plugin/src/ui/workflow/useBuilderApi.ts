// Screens 1 and 3: mappings, their master and links, and the modes that represent the code sources.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Dispatch, MutableRefObject } from 'react';
import { componentRef, masterCandidates, modeChoiceForName, newLink, newMapping, suggestSourceModes } from '../../core/mapping';
import { variantMapOf } from '../../core/match/pair';
import type { ModeTarget } from '../../shared/messages';
import type { ComponentMapping, FigmaComponentSpec, VariantMapping } from '../../shared/spec';
import type { CollectionSummary } from '../../shared/types';
import { knownFigmaComponents, libraryLoaded, mappingSources, modeCollectionOf } from '../state/reducer';
import type { Action, AppState } from '../state/reducer';
import { builderCounts, collectionOptions, mappingViews, modeOptions, sourceViews, specTargetOf } from './builderViews';
import { IDLE, sameJson, valueOf } from './loadable';
import { codeComponent, mappingContext } from './selectors';
import type { Loadable, MappingBuilderApi, SourceView } from './types';
import { useModeDefaults } from './useModeDefaults';
import type { SpecCache } from './useSpecs';

export interface BuilderDeps {
  readonly state: AppState;
  readonly dispatch: Dispatch<Action>;
  readonly collections: readonly CollectionSummary[];
  /** Why the collections could not be read. */
  readonly collectionsError?: string;
  readonly specs: SpecCache;
}

/** Candidates offered at the top of the master picker. */
export const MAX_CANDIDATES = 5;
/** First screen that shows a mapping's variant props. */
const MODES_STEP = 3;

type MappingActions = Pick<MappingBuilderApi, 'addMapping' | 'removeMapping' | 'renameMapping' | 'setSelected' | 'chooseMaster'>;
type LinkActions = Pick<MappingBuilderApi, 'addLink' | 'changeLink' | 'removeLink' | 'setLinkMode'>;
type ModeActions = Pick<MappingBuilderApi, 'setModeCollection' | 'modeForName' | 'setSourceMode'>;

/** The mappings, including what was added since the last render, so several additions in a row get different ids. */
type LatestMappings = MutableRefObject<readonly ComponentMapping[]>;

function useMappingActions({ dispatch }: BuilderDeps, mappings: LatestMappings, focus: (id: string) => void): MappingActions {
  const addMapping = useCallback((name?: string) => {
    const trimmed = name?.trim();
    const mapping = newMapping(mappings.current, trimmed ? trimmed : undefined);
    mappings.current = [...mappings.current, mapping];
    dispatch({ type: 'mapping-upsert', mapping });
    focus(mapping.id);
    return mapping.id;
  }, [mappings, dispatch, focus]);
  return useMemo(() => ({
    addMapping,
    removeMapping: (id) => dispatch({ type: 'mapping-remove', id }),
    renameMapping: (id, name) => dispatch({ type: 'mapping-rename', id, name }),
    setSelected: (ids, selected) => dispatch({ type: 'mapping-select', ids, selected }),
    chooseMaster: (id, figma) => dispatch({ type: 'mapping-master', id, ...(figma ? { figma } : {}) }),
  }), [addMapping, dispatch]);
}

function useLinkActions({ dispatch }: BuilderDeps, mappings: LatestMappings, sources: readonly SourceView[]): LinkActions {
  return useMemo(() => {
    const refOf = (sourceId: string, id: string) => {
      const option = sources.find((s) => s.id === sourceId)?.options.find((o) => o.id === id);
      return option ? componentRef(option.component) : undefined;
    };
    return {
      addLink: (mappingId, sourceId, id) => {
        const mapping = mappings.current.find((m) => m.id === mappingId);
        const component = refOf(sourceId, id);
        if (!mapping || !component) return;
        const link = newLink(mapping.links, sourceId, component);
        mappings.current = mappings.current.map((m) => (m === mapping ? { ...m, links: [...m.links, link] } : m));
        dispatch({ type: 'mapping-link-upsert', mappingId, link });
      },
      changeLink: (mappingId, linkId, id) => {
        const link = mappings.current.find((m) => m.id === mappingId)?.links.find((l) => l.id === linkId);
        const component = link ? refOf(link.sourceId, id) : undefined;
        // The reducer drops the old component's variant map.
        if (link && component) dispatch({ type: 'mapping-link-upsert', mappingId, link: { ...link, component } });
      },
      removeLink: (mappingId, linkId) => dispatch({ type: 'mapping-link-remove', mappingId, linkId }),
      setLinkMode: (mappingId, linkId, mode) => dispatch({ type: 'link-mode', mappingId, linkId, ...(mode ? { mode } : {}) }),
    };
  }, [mappings, sources, dispatch]);
}

function useModeActions({ state, dispatch, collections }: BuilderDeps, collection: CollectionSummary | undefined): ModeActions {
  const { sources } = state;
  return useMemo(() => ({
    setModeCollection: (id) => dispatch({ type: 'mode-collection', collectionId: id, sourceModes: suggestSourceModes(sources, collections.find((c) => c.id === id)) }),
    modeForName: (name) => (collection ? modeChoiceForName(collection, name) : undefined),
    setSourceMode: (sourceId, mode) => dispatch({ type: 'source-mode', sourceId, ...(mode ? { mode } : {}) }),
  }), [dispatch, sources, collections, collection]);
}

/** Loads the master's spec of the focused mapping on screen 3 and fills the variant maps of its links. */
function useFocusedSpec({ state, dispatch, specs }: BuilderDeps, focused: ComponentMapping | undefined, target: ModeTarget | undefined): void {
  const figma = focused?.figma;
  const loaded = figma ? specs.get(figma.key, target) : IDLE;
  useEffect(() => {
    if (state.step >= MODES_STEP && figma && target && loaded.status === 'idle') void specs.ensure(figma, target).catch(() => undefined); // the error is kept in the cache
  }, [state.step, figma, target, loaded.status, specs]);

  const spec = valueOf(loaded);
  useEffect(() => {
    if (!focused || !spec) return;
    focused.links.forEach((link) => {
      const component = codeComponent(state, link);
      const variantMap = variantMapOf(component, spec);
      if (component && !sameJson(variantMap, link.variantMap)) dispatch({ type: 'link-variant-map', mappingId: focused.id, linkId: link.id, variantMap });
    });
  }, [focused, spec, state.sources, dispatch]);
}

/** Spec and variant map readers. Focusing a mapping whose spec failed to load tries again. */
function useMasterReaders({ state, specs }: BuilderDeps, target: ModeTarget | undefined): Pick<MappingBuilderApi, 'figmaSpec' | 'variantMap' | 'masterCandidates'> {
  const { mappings, sources } = state;
  const figmaComponents = useMemo(() => knownFigmaComponents(state), [state.connection, state.local, state.libraries]);
  const byId = useCallback((id: string) => mappings.find((m) => m.id === id), [mappings]);
  const figmaSpec = useCallback((id: string): Loadable<FigmaComponentSpec> => {
    const figma = byId(id)?.figma;
    return figma ? specs.get(figma.key, target) : IDLE;
  }, [byId, specs, target]);
  const variantMap = useCallback((mappingId: string, linkId: string): readonly VariantMapping[] => {
    const link = byId(mappingId)?.links.find((l) => l.id === linkId);
    if (!link) return [];
    return link.variantMap.length > 0 ? link.variantMap : variantMapOf(codeComponent({ sources }, link), valueOf(figmaSpec(mappingId)));
  }, [byId, figmaSpec, sources]);
  const candidates = useCallback((id: string) => {
    const mapping = byId(id);
    return mapping ? masterCandidates(mapping, figmaComponents, mappingSources({ sources })).slice(0, MAX_CANDIDATES) : [];
  }, [byId, figmaComponents, sources]);
  return { figmaSpec, variantMap, masterCandidates: candidates };
}

export function useBuilderApi(deps: BuilderDeps): MappingBuilderApi {
  const { state, dispatch, collections, specs } = deps;
  useModeDefaults(state, dispatch, collections);
  const latest = useRef(state.mappings);
  latest.current = state.mappings;
  const [chosen, setChosen] = useState<string>();
  const focused = state.mappings.find((m) => m.id === chosen) ?? state.mappings[0];
  const collection = modeCollectionOf(state, collections);
  const target = useMemo(() => specTargetOf(collection, collections), [collection, collections]);
  const sources = useMemo(() => sourceViews(state, collections), [state.sources, state.sourceModes, state.mappings, collections]);
  const mappings = useMemo(() => mappingViews(state.mappings, mappingContext(state, collections)), [state.mappings, state.sources, state.sourceModes, state.modeCollectionId, collections]);
  const figmaComponents = useMemo(() => knownFigmaComponents(state), [state.connection, state.local, state.libraries]);
  const modes = useMemo(() => modeOptions(state, collection), [state.mappings, state.sources, state.sourceModes, collection]);
  useFocusedSpec(deps, focused, target);

  const focus = useCallback((id: string) => {
    setChosen(id);
    const figma = state.mappings.find((m) => m.id === id)?.figma;
    if (figma && target && specs.get(figma.key, target).status === 'error') void specs.ensure(figma, target).catch(() => undefined);
  }, [state.mappings, target, specs]);

  return {
    mappings, sources, figmaComponents, modes,
    libraryLoaded: libraryLoaded(state),
    ...useMasterReaders(deps, target),
    ...useMappingActions(deps, latest, setChosen),
    ...useLinkActions(deps, latest, sources),
    ...useModeActions(deps, collection),
    collections: useMemo(() => collectionOptions(collections), [collections]),
    ...(collection ? { modeCollectionId: collection.id } : {}),
    ...(deps.collectionsError !== undefined ? { collectionsError: deps.collectionsError } : {}),
    ...(focused ? { focusedId: focused.id } : {}),
    focus,
    counts: builderCounts(mappings),
  };
}
