// Reducer part for code sources, mappings, links and modes. Pure.
import {
  appliedChoice, componentId, componentsOf, mergeMappings, releaseTakenMasters, sameMode, suggestMasters, withCreatedModes, withoutSource,
  withoutVariantMaps,
} from '../../core/mapping';
import type { SourceModes } from '../../core/mapping';
import type { ComponentLink, ComponentMapping, ModeChoice, VariantMapping } from '../../shared/spec';
import type { CodeSourceInfo, FigmaComponentSummary, SourceId } from '../../shared/types';
import { isRemovableSource, knownFigmaComponents, mappingSources } from './model';
import type { AppState, CodeSource, SourceReader, SourceState } from './model';

export type MappingAction =
  /** Adds a code source (id from nextSourceId). Ignored when the id is taken. */
  | { type: 'source-add'; source: CodeSourceInfo }
  /** Blank labels are ignored. */
  | { type: 'source-rename'; id: SourceId; label: string }
  /** Added sources only: removes its links and mode too. */
  | { type: 'source-remove'; id: SourceId }
  /**
   * Scan progress. 'ready' merges the new index into the mappings and suggests masters; 'empty' removes the source's
   * links; 'scanning' and 'error' keep them. Ignored for unknown sources.
   */
  | { type: 'source'; id: SourceId; state: SourceState }
  /** A folder was chosen: it replaces the source's old one at the next scan; links stay until then. */
  | { type: 'source-pick'; id: SourceId; rootLabel: string; read: SourceReader }
  /** Adds or replaces a mapping; a new one without a master gets a suggestion. */
  | { type: 'mapping-upsert'; mapping: ComponentMapping }
  | { type: 'mapping-remove'; id: string }
  /** Replaces all mappings as they are. */
  | { type: 'mapping-set'; mappings: readonly ComponentMapping[] }
  /** Blank names are ignored. */
  | { type: 'mapping-rename'; id: string; name: string }
  /** Includes / excludes mappings from the audit. */
  | { type: 'mapping-select'; ids: readonly string[]; selected: boolean }
  /** The user's choice of master (undefined = none, and none is suggested again). Choosing one selects the mapping. */
  | { type: 'mapping-master'; id: string; figma?: FigmaComponentSummary }
  | { type: 'mapping-link-upsert'; mappingId: string; link: ComponentLink }
  | { type: 'mapping-link-remove'; mappingId: string; linkId: string }
  /** undefined = use the source's mode again. */
  | { type: 'link-mode'; mappingId: string; linkId: string; mode?: ModeChoice }
  | { type: 'link-variant-map'; mappingId: string; linkId: string; variantMap: readonly VariantMapping[] }
  /** Clears source and link modes of other collections, then fills in `sourceModes` (from suggestSourceModes). */
  | { type: 'mode-collection'; collectionId?: string; sourceModes?: SourceModes }
  /** The user's choice for one source (undefined = none). Ignored for a mode outside the mode collection. */
  | { type: 'source-mode'; sourceId: SourceId; mode?: ModeChoice }
  /** Suggested modes: only fill sources without one. */
  | { type: 'source-modes'; modes: SourceModes }
  /** After a successful apply: created modes become existing ones. */
  | { type: 'applied'; createdIds: Readonly<Record<string, string>> };

function omit<T>(record: Readonly<Record<string, T>>, key: string): Record<string, T> {
  return Object.fromEntries(Object.entries(record).filter(([k]) => k !== key));
}

/** Suggests masters where they are missing: everywhere, or only for `ids`. */
export function withMasters(state: AppState, ids?: readonly string[]): AppState {
  const opts = ids ? { only: new Set(ids) } : {};
  return { ...state, mappings: suggestMasters(state.mappings, knownFigmaComponents(state), mappingSources(state), opts) };
}

function updateMapping(state: AppState, id: string, update: (m: ComponentMapping) => ComponentMapping): AppState {
  return { ...state, mappings: state.mappings.map((m) => (m.id === id ? update(m) : m)) };
}

function updateLink(state: AppState, mappingId: string, linkId: string, update: (l: ComponentLink) => ComponentLink): AppState {
  return updateMapping(state, mappingId, (m) => ({ ...m, links: m.links.map((l) => (l.id === linkId ? update(l) : l)) }));
}

/** A cleared source also forgets its folder. */
function withState({ read, saved, ...source }: CodeSource, state: SourceState): CodeSource {
  return { ...source, ...(read && state.status !== 'empty' ? { read, ...(saved ? { saved } : {}) } : {}), state };
}

function setSource(state: AppState, id: SourceId, source: SourceState): AppState {
  if (!state.sources.some((s) => s.id === id)) return state;
  const next: AppState = { ...state, sources: state.sources.map((s) => (s.id === id ? withState(s, source) : s)) };
  if (source.status === 'empty') {
    return { ...next, mappings: withoutSource(next.mappings, id), knownComponents: omit(next.knownComponents, id) };
  }
  if (source.status !== 'ready') return next;
  const mappings = mergeMappings(next.mappings, mappingSources(next), next.knownComponents);
  const known = componentsOf(source).map(componentId);
  return withMasters({ ...next, mappings, knownComponents: { ...next.knownComponents, [id]: known } });
}

function removeSource(state: AppState, id: SourceId): AppState {
  if (!isRemovableSource(id)) return state;
  return {
    ...state,
    sources: state.sources.filter((s) => s.id !== id),
    mappings: withoutSource(state.mappings, id),
    knownComponents: omit(state.knownComponents, id),
    sourceModes: omit(state.sourceModes, id),
  };
}

function upsertMapping(state: AppState, mapping: ComponentMapping): AppState {
  const exists = state.mappings.some((m) => m.id === mapping.id);
  const mappings = exists ? state.mappings.map((m) => (m.id === mapping.id ? mapping : m)) : [...state.mappings, mapping];
  return withMasters({ ...state, mappings: releaseTakenMasters(mappings) }, [mapping.id]);
}

function chooseMaster(state: AppState, id: string, figma: FigmaComponentSummary | undefined): AppState {
  const next = updateMapping(state, id, ({ figma: old, confidence: _confidence, ...m }) => ({
    ...m,
    ...(figma ? { figma, selected: true } : {}),
    figmaOrigin: 'manual',
    links: old?.key === figma?.key ? m.links : withoutVariantMaps(m.links),
  }));
  return { ...next, mappings: releaseTakenMasters(next.mappings) };
}

function upsertLink(state: AppState, mappingId: string, link: ComponentLink): AppState {
  const next = updateMapping(state, mappingId, (m) => {
    const old = m.links.find((l) => l.id === link.id);
    if (!old) return { ...m, links: [...m.links, link] };
    // Another component with the old link's variant map: the map does not describe it.
    const stale = componentId(old.component) !== componentId(link.component) && old.variantMap === link.variantMap;
    return { ...m, links: m.links.map((l) => (l === old ? (stale ? { ...link, variantMap: [] } : link) : l)) };
  });
  return withMasters(next, [mappingId]);
}

function withoutMode(link: ComponentLink): ComponentLink {
  const { mode: _mode, ...rest } = link;
  return rest;
}

function setModeCollection(state: AppState, collectionId: string | undefined, suggested: SourceModes = {}): AppState {
  const own = (c: ModeChoice | undefined): boolean => c !== undefined && c.collectionId === collectionId;
  const keepOwn = (modes: SourceModes): SourceModes => Object.fromEntries(Object.entries(modes).filter(([, c]) => own(c)));
  return {
    ...state,
    modeCollectionId: collectionId,
    sourceModes: { ...keepOwn(suggested), ...keepOwn(state.sourceModes) },
    mappings: state.mappings.map((m) => (m.links.some((l) => l.mode && !own(l.mode))
      ? { ...m, links: m.links.map((l) => (l.mode && !own(l.mode) ? withoutMode(l) : l)) }
      : m)),
  };
}

const allowed = (state: AppState, mode: ModeChoice | undefined): boolean => mode === undefined || mode.collectionId === state.modeCollectionId;

function setSourceMode(state: AppState, sourceId: SourceId, mode: ModeChoice | undefined): AppState {
  if (!allowed(state, mode) || !state.sources.some((s) => s.id === sourceId) || sameMode(state.sourceModes[sourceId], mode)) return state;
  const rest = omit(state.sourceModes, sourceId);
  return { ...state, sourceModes: mode ? { ...rest, [sourceId]: mode } : rest };
}

function setLinkMode(state: AppState, mappingId: string, linkId: string, mode: ModeChoice | undefined): AppState {
  if (!allowed(state, mode)) return state;
  return updateLink(state, mappingId, linkId, (l) => (mode ? { ...l, mode } : withoutMode(l)));
}

function applied(state: AppState, ids: Readonly<Record<string, string>>): AppState {
  const links = state.mappings.flatMap((m) => m.links);
  const choices = [...Object.values(state.sourceModes), ...links.flatMap((l) => (l.mode ? [l.mode] : []))];
  if (!choices.some((c) => c.kind === 'new' && appliedChoice(c, ids) !== c)) return state;
  return {
    ...state,
    sourceModes: Object.fromEntries(Object.entries(state.sourceModes).map(([id, c]) => [id, appliedChoice(c, ids)])),
    mappings: state.mappings.map((m) => ({ ...m, links: m.links.map((l) => (l.mode ? { ...l, mode: appliedChoice(l.mode, ids) } : l)) })),
    // The summaries were read before the apply; without the new modes the choices could not be resolved until a reload.
    ...(state.local ? { local: { ...state.local, collections: withCreatedModes(state.local.collections, choices, ids) } } : {}),
    libraries: state.libraries.map((f) => (f.collections ? { ...f, collections: withCreatedModes(f.collections, choices, ids) } : f)),
    ...(state.catalog ? { catalog: { ...state.catalog, collections: withCreatedModes(state.catalog.collections, choices, ids) } } : {}),
  };
}

function reduceSources(state: AppState, action: MappingAction): AppState | undefined {
  switch (action.type) {
    case 'source-add':
      return state.sources.some((s) => s.id === action.source.id)
        ? state
        : { ...state, sources: [...state.sources, { ...action.source, state: { status: 'empty' } }] };
    case 'source-rename': {
      const label = action.label.trim();
      return label === '' ? state : { ...state, sources: state.sources.map((s) => (s.id === action.id ? { ...s, label } : s)) };
    }
    case 'source-remove':
      return removeSource(state, action.id);
    case 'source':
      return setSource(state, action.id, action.state);
    case 'source-pick':
      return {
        ...state,
        sources: state.sources.map(({ saved, ...s }) => (s.id !== action.id ? { ...s, ...(saved ? { saved } : {}) } : { ...s, read: action.read, state: { status: 'picked', rootLabel: action.rootLabel } })),
      };
    default:
      return undefined;
  }
}

function reduceModes(state: AppState, action: MappingAction): AppState | undefined {
  switch (action.type) {
    case 'link-mode':
      return setLinkMode(state, action.mappingId, action.linkId, action.mode);
    case 'mode-collection':
      return setModeCollection(state, action.collectionId, action.sourceModes);
    case 'source-mode':
      return setSourceMode(state, action.sourceId, action.mode);
    case 'source-modes':
      return Object.entries(action.modes).reduce((s, [id, mode]) => (s.sourceModes[id] ? s : setSourceMode(s, id, mode)), state);
    case 'applied':
      return applied(state, action.createdIds);
    default:
      return undefined;
  }
}

function reduceMappings(state: AppState, action: MappingAction): AppState {
  switch (action.type) {
    case 'mapping-upsert':
      return upsertMapping(state, action.mapping);
    case 'mapping-remove':
      return { ...state, mappings: state.mappings.filter((m) => m.id !== action.id) };
    case 'mapping-set':
      return { ...state, mappings: action.mappings };
    case 'mapping-rename':
      return action.name.trim() === '' ? state : updateMapping(state, action.id, (m) => ({ ...m, name: action.name.trim() }));
    case 'mapping-select': {
      const ids = new Set(action.ids);
      return { ...state, mappings: state.mappings.map((m) => (ids.has(m.id) && m.selected !== action.selected ? { ...m, selected: action.selected } : m)) };
    }
    case 'mapping-master':
      return chooseMaster(state, action.id, action.figma);
    case 'mapping-link-upsert':
      return upsertLink(state, action.mappingId, action.link);
    case 'mapping-link-remove':
      return updateMapping(state, action.mappingId, (m) => ({ ...m, links: m.links.filter((l) => l.id !== action.linkId) }));
    case 'link-variant-map':
      return updateLink(state, action.mappingId, action.linkId, (l) => ({ ...l, variantMap: action.variantMap }));
    default:
      return state;
  }
}

export function reduceMapping(state: AppState, action: MappingAction): AppState {
  return reduceSources(state, action) ?? reduceModes(state, action) ?? reduceMappings(state, action);
}
