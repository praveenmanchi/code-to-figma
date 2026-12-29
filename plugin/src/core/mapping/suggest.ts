// Suggested mappings from the scanned sources, and how they are merged into the user's mappings after a (re-)scan.
import type { DiscoveredComponent, SourceId } from '../../shared/types';
import type { CodeComponentRef, ComponentLink, ComponentMapping } from '../../shared/spec';
import { groupComponentsBySource, normalizeComponentName, titleCase } from '../discovery/group';
import { componentId, componentRef, componentsOf, findComponent } from './sources';
import type { MappingSource } from './sources';

const CUSTOM_PREFIX = 'custom-';

/** Component ids (componentId) already seen per source by an earlier scan. */
export type KnownComponents = Readonly<Record<SourceId, readonly string[]>>;

function nextNumber(ids: readonly string[], prefix: string): number {
  const numbers = ids.filter((id) => id.startsWith(prefix)).map((id) => Number(id.slice(prefix.length))).filter(Number.isInteger);
  return Math.max(0, ...numbers) + 1;
}

/** Id for another link of a source: 'web:1', 'web:2' … */
export function nextLinkId(links: readonly Pick<ComponentLink, 'id'>[], sourceId: SourceId): string {
  return `${sourceId}:${nextNumber(links.map((l) => l.id), `${sourceId}:`)}`;
}

export function newLink(links: readonly Pick<ComponentLink, 'id'>[], sourceId: SourceId, component: CodeComponentRef): ComponentLink {
  return { id: nextLinkId(links, sourceId), sourceId, component: componentRef(component), variantMap: [] };
}

/** An empty mapping made by the user (selected; survives re-scans even without links). */
export function newMapping(mappings: readonly Pick<ComponentMapping, 'id'>[], name = 'New mapping'): ComponentMapping {
  return { id: `${CUSTOM_PREFIX}${nextNumber(mappings.map((m) => m.id), CUSTOM_PREFIX)}`, name, selected: true, links: [] };
}

/** A style of res/values: it only sets some properties of the layout that uses it. */
const ANDROID_STYLE_RE = /(?:^|\/)res\/values[^/]*\//;

/** The component named exactly like the group ("Button" before "PrimaryButton"), else the first one found; Android styles last. */
function representative(key: string, components: readonly DiscoveredComponent[]): DiscoveredComponent {
  const whole = components.filter((c) => !ANDROID_STYLE_RE.test(c.file));
  const pool = whole.length > 0 ? whole : components;
  return pool.find((c) => c.name.toLowerCase() === key) ?? pool[0];
}

/**
 * One mapping per normalised name with at most one link per source, unselected and without a master.
 * Only a suggestion: every other component stays available through componentsOf (rule 9). The mapping id is the name key.
 */
export function suggestMappings(sources: readonly MappingSource[]): ComponentMapping[] {
  return groupComponentsBySource(sources.map((s) => ({ id: s.id, components: componentsOf(s) }))).map((group) => ({
    id: group.key,
    name: group.displayName,
    selected: false,
    links: [...group.bySource.entries()].map(([sourceId, components]) => newLink([], sourceId, componentRef(representative(group.key, components)))),
  }));
}

function refreshLink(link: ComponentLink, sources: readonly MappingSource[]): ComponentLink[] {
  const source = sources.find((s) => s.id === link.sourceId);
  if (!source?.index) return [link]; // not scanned right now: nothing is known to have vanished
  const found = findComponent(source, link.component);
  if (!found) return [];
  return found.line === link.component.line ? [link] : [{ ...link, component: componentRef(found) }];
}

/** True while the mapping is still about this name key: by its own name, or by a component linked to it. */
function represents(mapping: ComponentMapping, key: string): boolean {
  return [mapping.name, ...mapping.links.map((l) => l.component.name)].some((name) => normalizeComponentName(name) === key);
}

/**
 * The mapping a suggestion belongs to: the one made for its key (id = key, or key-2 … when that id was taken), unless the
 * user turned it into something else.
 */
function homeOf(suggestion: ComponentMapping, mappings: readonly ComponentMapping[]): ComponentMapping | undefined {
  const { id: key } = suggestion;
  const madeFor = (id: string): boolean => id === key || (id.startsWith(`${key}-`) && /^\d+$/.test(id.slice(key.length + 1)));
  return mappings.find((m) => madeFor(m.id) && represents(m, key));
}

function withFreeId(suggestion: ComponentMapping, mappings: readonly ComponentMapping[]): ComponentMapping {
  const taken = new Set(mappings.map((m) => m.id));
  if (!taken.has(suggestion.id)) return suggestion;
  let n = 2;
  while (taken.has(`${suggestion.id}-${n}`)) n += 1;
  return { ...suggestion, id: `${suggestion.id}-${n}` };
}

function withMissingLinks(mapping: ComponentMapping, suggestion: ComponentMapping | undefined): ComponentMapping {
  if (!suggestion) return mapping;
  const missing = suggestion.links.filter((s) => !mapping.links.some((l) => l.sourceId === s.sourceId));
  // A name nobody edited (the plain key) takes the better casing a newly scanned source brings.
  const name = mapping.name === titleCase(suggestion.id) ? suggestion.name : mapping.name;
  if (missing.length === 0 && name === mapping.name) return mapping;
  return { ...mapping, name, links: missing.reduce<readonly ComponentLink[]>((links, l) => [...links, newLink(links, l.sourceId, l.component)], mapping.links) };
}

/** A mapping emptied by a scan is dropped unless the user made something of it. */
function worthKeeping(before: ComponentMapping | undefined, after: ComponentMapping): boolean {
  if (after.links.length > 0 || !before || before.links.length === 0) return true;
  return after.selected || after.figmaOrigin === 'manual' || after.id.startsWith(CUSTOM_PREFIX);
}

function prune(before: readonly ComponentMapping[], after: readonly ComponentMapping[]): ComponentMapping[] {
  return after.filter((m) => worthKeeping(before.find((b) => b.id === m.id), m));
}

/** Only components that are new: not seen by an earlier scan and not linked anywhere. */
function unseen(sources: readonly MappingSource[], mappings: readonly ComponentMapping[], known: KnownComponents): MappingSource[] {
  return sources.flatMap((s) => {
    if (!s.index) return [];
    const linked = mappings.flatMap((m) => m.links.filter((l) => l.sourceId === s.id).map((l) => componentId(l.component)));
    const skip = new Set([...(known[s.id] ?? []), ...linked]);
    return [{ ...s, index: { ...s.index, components: componentsOf(s).filter((c) => !skip.has(componentId(c))) } }];
  });
}

const bySourcesThenName = (a: ComponentMapping, b: ComponentMapping): number => {
  const count = (m: ComponentMapping): number => new Set(m.links.map((l) => l.sourceId)).size;
  return count(b) - count(a) || a.name.localeCompare(b.name);
};

/**
 * Mappings after a (re-)scan. Keeps masters, picks, names, selection and modes; refreshes lines; removes links whose
 * component is gone. Suggestions are added only for components in neither `known` nor any link, so a component the user
 * unlinked, or whose mapping was removed, does not come back. A mapping the user made into another component gets no links
 * for its old name; those become a mapping of their own.
 */
export function mergeMappings(existing: readonly ComponentMapping[], sources: readonly MappingSource[], known: KnownComponents = {}): ComponentMapping[] {
  const suggestions = suggestMappings(unseen(sources, existing, known)).map((s) => ({ suggestion: s, home: homeOf(s, existing)?.id }));
  const kept = existing.map((m) => {
    const links = m.links.flatMap((l) => refreshLink(l, sources));
    const same = links.length === m.links.length && links.every((l, i) => l === m.links[i]);
    return withMissingLinks(same ? m : { ...m, links }, suggestions.find((s) => s.home === m.id)?.suggestion);
  });
  const added = suggestions.flatMap(({ suggestion, home }) => (home === undefined ? [withFreeId(suggestion, existing)] : []));
  return [...prune(existing, kept), ...added].sort(bySourcesThenName);
}

/** Removes every link of a source (it was cleared or removed), and the mappings that only consisted of them. */
export function withoutSource(mappings: readonly ComponentMapping[], sourceId: SourceId): ComponentMapping[] {
  const after = mappings.map((m) => (m.links.some((l) => l.sourceId === sourceId) ? { ...m, links: m.links.filter((l) => l.sourceId !== sourceId) } : m));
  return prune(mappings, after);
}
