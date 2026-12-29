// Figma modes as the representation of code sources: matching, new modes, resolution and names.
import type { CodeSourceInfo, CollectionSummary, ModeSummary, SourceId } from '../../shared/types';
import type { ComponentLink, ModeChoice } from '../../shared/spec';

export type SourceModes = Readonly<Record<SourceId, ModeChoice>>;

/** Case, space and punctuation insensitive form of a name: "Web – Promo" → "webpromo". */
export function modeSlug(name: string): string {
  const plain = name.normalize('NFKC').toLowerCase();
  const slug = plain.replace(/[^\p{L}\p{N}]+/gu, '');
  return slug !== '' ? slug : plain.trim();
}

/** Deterministic temp id, so links that share a new mode create it once. */
export function newModeTempId(collectionId: string, name: string): string {
  return `tmp:mode:${collectionId}:${modeSlug(name)}`;
}

/** Same mode ⇔ same key. */
export function modeKey(choice: ModeChoice): string {
  return choice.kind === 'new' ? newModeTempId(choice.collectionId, choice.name) : `${choice.collectionId}|${choice.modeId}`;
}

export function sameMode(a: ModeChoice | undefined, b: ModeChoice | undefined): boolean {
  if (a === undefined || b === undefined) return a === b;
  return modeKey(a) === modeKey(b);
}

const existing = (collection: CollectionSummary, mode: ModeSummary): ModeChoice => ({ kind: 'existing', collectionId: collection.id, modeId: mode.id });

/** The mode with this name; an exact name wins, two equally loose matches are ambiguous (undefined). */
function modeNamed(collection: CollectionSummary, name: string): ModeSummary | undefined {
  const exact = collection.modes.find((m) => m.name === name);
  if (exact) return exact;
  const slug = modeSlug(name);
  const loose = slug === '' ? [] : collection.modes.filter((m) => modeSlug(m.name) === slug);
  return loose.length === 1 ? loose[0] : undefined;
}

/**
 * Choice for a mode name typed by the user: the existing mode of that name, else a new one.
 * Undefined for a blank name, and for a name that does not exist yet in an extended collection (rule 4).
 */
export function modeChoiceForName(collection: CollectionSummary, name: string): ModeChoice | undefined {
  const trimmed = name.trim();
  if (trimmed === '') return undefined;
  const mode = modeNamed(collection, trimmed);
  if (mode) return existing(collection, mode);
  return collection.isExtension ? undefined : { kind: 'new', collectionId: collection.id, name: trimmed };
}

/** A 'new' choice whose mode exists by now becomes that existing mode; any other choice is returned as is. */
export function settledChoice(choice: ModeChoice, collections: readonly CollectionSummary[]): ModeChoice {
  if (choice.kind === 'existing') return choice;
  const collection = collections.find((c) => c.id === choice.collectionId);
  const mode = collection ? modeNamed(collection, choice.name) : undefined;
  return collection && mode ? existing(collection, mode) : choice;
}

/** The link's own mode, else its source's. */
export function linkMode(link: Pick<ComponentLink, 'mode' | 'sourceId'>, sourceModes: SourceModes): ModeChoice | undefined {
  return link.mode ?? sourceModes[link.sourceId];
}

/** Display name of a choice; undefined when the mode no longer exists. */
export function modeNameOf(choice: ModeChoice, collections: readonly CollectionSummary[]): string | undefined {
  if (choice.kind === 'new') return choice.name.trim();
  return collections.find((c) => c.id === choice.collectionId)?.modes.find((m) => m.id === choice.modeId)?.name;
}

/** Collections modes can come from: base collections and extensions of a listed base (not extensions of extensions). */
export function modeCollections(collections: readonly CollectionSummary[]): CollectionSummary[] {
  const bases = new Set(collections.filter((c) => !c.isExtension).map((c) => c.id));
  return collections.filter((c) => c.modes.length > 0 && (!c.isExtension || (c.parentId !== undefined && bases.has(c.parentId))));
}

/**
 * Modes for sources that have none yet, by name only (rule 5): first the mode named like the source's label, then the
 * one named like its platform. A mode already used by a source is not given to another. Returns only the additions.
 */
export function suggestSourceModes(
  sources: readonly CodeSourceInfo[],
  collection: CollectionSummary | undefined,
  current: SourceModes = {},
): SourceModes {
  if (!collection) return {};
  const names: readonly ((s: CodeSourceInfo) => string)[] = [(s) => s.label, (s) => s.platform];
  return names.reduce<SourceModes>((outer, nameOf) => sources.reduce<SourceModes>((acc, source) => {
    if (current[source.id] || acc[source.id]) return acc;
    const mode = modeNamed(collection, nameOf(source));
    if (!mode) return acc;
    const choice = existing(collection, mode);
    const used = [...Object.values(current), ...Object.values(acc)].some((c) => sameMode(c, choice));
    return used ? acc : { ...acc, [source.id]: choice };
  }, outer), {});
}

/**
 * Collection to start from: the one whose modes match most sources by name, else the one named "Brand", else the base
 * collection with most modes. Choosing it never chooses a mode.
 */
export function defaultModeCollection(collections: readonly CollectionSummary[], sources: readonly CodeSourceInfo[]): CollectionSummary | undefined {
  const usable = modeCollections(collections);
  const scored = usable.map((collection) => ({ collection, hits: Object.keys(suggestSourceModes(sources, collection)).length }));
  const best = scored.reduce<(typeof scored)[number] | undefined>((a, b) => (a && a.hits >= b.hits ? a : b), undefined);
  if (best && best.hits > 0) return best.collection;
  const bases = usable.filter((c) => !c.isExtension);
  return bases.find((c) => modeSlug(c.name) === 'brand') ?? [...bases].sort((a, b) => b.modes.length - a.modes.length)[0];
}

/** After apply: a 'new' choice whose temp id was created points at the created mode. */
export function appliedChoice(choice: ModeChoice, createdIds: Readonly<Record<string, string>>): ModeChoice {
  if (choice.kind === 'existing') return choice;
  const modeId = createdIds[modeKey(choice)];
  return modeId ? { kind: 'existing', collectionId: choice.collectionId, modeId } : choice;
}

/** Adds the modes created by an apply to collection summaries read before it, so the applied choices stay resolvable. */
export function withCreatedModes(
  collections: readonly CollectionSummary[],
  choices: readonly ModeChoice[],
  createdIds: Readonly<Record<string, string>>,
): CollectionSummary[] {
  return collections.map((collection) => choices.reduce<CollectionSummary>((acc, choice) => {
    const id = choice.kind === 'new' && choice.collectionId === acc.id ? createdIds[modeKey(choice)] : undefined;
    if (choice.kind !== 'new' || !id || acc.modes.some((m) => m.id === id)) return acc;
    return { ...acc, modes: [...acc.modes, { id, name: choice.name.trim() }] };
  }, collection));
}
