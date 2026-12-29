// Views of the mapping builder: sources, mappings, links and modes (pure).
import {
  componentId, componentsOf, issuesOfLink, linkMode, modeCollections, modeKey, modeNameOf, pairsOfMapping, resolveLinks, settledChoice, targetFor, validateMapping,
} from '../../core/mapping';
import type { MappingContext, MappingSource } from '../../core/mapping';
import type { ModeTarget } from '../../shared/messages';
import type { ComponentMapping, ModeChoice } from '../../shared/spec';
import type { CodeSourceInfo, CollectionSummary } from '../../shared/types';
import type { AppState, CodeSource } from '../state/reducer';
import { stacksLabel } from './selectors';
import { modeTargetOf } from './target';
import type { ComponentOption, LinkView, MappingBuilderApi, MappingView, ModeCollectionOption, ModeOption, SourceView } from './types';

function usageOf(mappings: readonly ComponentMapping[], sourceId: string): ReadonlyMap<string, readonly string[]> {
  return mappings.reduce<ReadonlyMap<string, readonly string[]>>((acc, m) => {
    const ids = new Set(m.links.filter((l) => l.sourceId === sourceId).map((l) => componentId(l.component)));
    return ids.size === 0 ? acc : new Map([...acc, ...[...ids].map((id): [string, readonly string[]] => [id, [...(acc.get(id) ?? []), m.id]])]);
  }, new Map());
}

const byLabel = (a: ComponentOption, b: ComponentOption): number => a.label.localeCompare(b.label) || a.detail.localeCompare(b.detail);

function optionsOf(source: Pick<MappingSource, 'index'>, usage: ReadonlyMap<string, readonly string[]>): ComponentOption[] {
  return componentsOf(source).map((component): ComponentOption => {
    const id = componentId(component);
    return { id, component, label: component.name, detail: `${component.file}:${component.line}`, usedBy: usage.get(id) ?? [] };
  }).sort(byLabel);
}

export function sourceViews(state: Pick<AppState, 'sources' | 'sourceModes' | 'mappings'>, collections: readonly CollectionSummary[]): SourceView[] {
  return state.sources.map(({ id, platform, label, state: scan }: CodeSource): SourceView => {
    const index = scan.status === 'ready' ? scan.index : undefined;
    const chosen = state.sourceModes[id];
    const mode = chosen ? settledChoice(chosen, collections) : undefined;
    const modeName = mode ? modeNameOf(mode, collections) : undefined;
    return {
      id, platform, label,
      status: scan.status,
      stacks: index ? stacksLabel(index.stacks) : '',
      options: index ? optionsOf({ index }, usageOf(state.mappings, id)) : [],
      ...(mode ? { mode } : {}),
      ...(modeName !== undefined ? { modeName } : {}),
    };
  });
}

const infoOf = (source: CodeSourceInfo): CodeSourceInfo => ({ id: source.id, platform: source.platform, label: source.label });

function mappingView(mapping: ComponentMapping, ctx: MappingContext): MappingView {
  const issues = validateMapping(mapping, ctx);
  const links = resolveLinks(mapping, ctx).flatMap(({ link, source, component, mode, modeName }): LinkView[] => (source ? [{
    link,
    source: infoOf(source),
    ...(component ? { component } : {}),
    ...(mode ? { mode } : {}),
    ...(modeName !== undefined ? { modeName } : {}),
    inheritsMode: link.mode === undefined,
    issues: issuesOfLink(issues, link.id),
  }] : []));
  return { mapping, links, issues, validLinks: pairsOfMapping(mapping, ctx).length };
}

export function mappingViews(mappings: readonly ComponentMapping[], ctx: MappingContext): MappingView[] {
  return mappings.map((m) => mappingView(m, ctx));
}

export function collectionOptions(collections: readonly CollectionSummary[]): ModeCollectionOption[] {
  return modeCollections(collections).map((collection) => {
    const parentName = collection.isExtension ? collections.find((c) => c.id === collection.parentId)?.name : undefined;
    return { collection, ...(parentName !== undefined ? { parentName } : {}), canCreateMode: !collection.isExtension };
  });
}

/** Every mode chosen for a source or a link. */
function chosenModes(state: Pick<AppState, 'mappings' | 'sources' | 'sourceModes'>): ModeChoice[] {
  const links = state.mappings.flatMap((m) => m.links.flatMap((l) => linkMode(l, state.sourceModes) ?? []));
  return [...state.sources.flatMap((s) => state.sourceModes[s.id] ?? []), ...links];
}

/** Existing modes of the collection, then the new ones already chosen somewhere. */
export function modeOptions(state: Pick<AppState, 'mappings' | 'sources' | 'sourceModes'>, collection: CollectionSummary | undefined): ModeOption[] {
  if (!collection) return [];
  const existing = collection.modes.map((m): ModeOption => {
    const choice: ModeChoice = { kind: 'existing', collectionId: collection.id, modeId: m.id };
    return { key: modeKey(choice), choice, name: m.name, isNew: false };
  });
  const created = chosenModes(state).map((c) => settledChoice(c, [collection])).flatMap((choice): ModeOption[] =>
    (choice.kind === 'new' && choice.collectionId === collection.id ? [{ key: modeKey(choice), choice, name: choice.name.trim(), isNew: true }] : []));
  return [...existing, ...new Map(created.map((o) => [o.key, o])).values()];
}

/** Where the builder reads a master's variant props: any mode does, so the collection's first one. */
export function specTargetOf(collection: CollectionSummary | undefined, collections: readonly CollectionSummary[]): ModeTarget | undefined {
  const first = collection?.modes[0];
  const target = collection && first ? targetFor({ kind: 'existing', collectionId: collection.id, modeId: first.id }, collections, 'web') : undefined;
  return target ? modeTargetOf(target) : undefined;
}

export function builderCounts(views: readonly MappingView[]): MappingBuilderApi['counts'] {
  const selected = views.filter((v) => v.mapping.selected);
  const pairs = selected.reduce((n, v) => n + v.validLinks, 0);
  return { mappings: views.length, selected: selected.length, pairs, blockedLinks: selected.reduce((n, v) => n + v.mapping.links.length, 0) - pairs };
}
