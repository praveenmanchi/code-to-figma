// Suggests the master Figma component of each mapping.
import type { FigmaComponentSummary } from '../../shared/types';
import type { ComponentLink, ComponentMapping, PairCandidate } from '../../shared/spec';
import { normalizeComponentName } from '../discovery/group';
import { assignMasters, figmaCandidates } from '../match/pair';
import type { CandidateOptions, MasterRequest, MatchSubject } from '../match/pair';
import { codeVariantProps } from '../match/variants';
import { findComponent } from './sources';
import type { MappingSource } from './sources';

/** The master is another component: nothing mapped against the old one applies. */
export function withoutVariantMaps(links: readonly ComponentLink[]): ComponentLink[] {
  return links.map((l) => (l.variantMap.length === 0 ? l : { ...l, variantMap: [] }));
}

function subjectsOf(mapping: ComponentMapping, sources: readonly MappingSource[]): MatchSubject[] {
  const linked = mapping.links.map((link): MatchSubject => {
    const found = findComponent(sources.find((s) => s.id === link.sourceId), link.component);
    const { name } = link.component;
    return { key: found?.key ?? normalizeComponentName(name), name, variantProps: found ? codeVariantProps(found) : [] };
  });
  return [{ key: normalizeComponentName(mapping.name), name: mapping.name, variantProps: [] }, ...linked];
}

/** Figma components for a mapping, best first, scored on its name and its linked components (for the master picker). */
export function masterCandidates(
  mapping: ComponentMapping,
  figma: readonly FigmaComponentSummary[],
  sources: readonly MappingSource[],
  opts?: CandidateOptions,
): PairCandidate[] {
  return figmaCandidates(subjectsOf(mapping, sources), figma, opts);
}

function withoutMaster(mapping: ComponentMapping): ComponentMapping {
  const { figma: _figma, figmaOrigin: _origin, confidence: _confidence, ...rest } = mapping;
  return { ...rest, links: withoutVariantMaps(mapping.links) };
}

/** Drops suggested masters that a mapping has chosen by hand, or that an earlier mapping already has. */
export function releaseTakenMasters(mappings: readonly ComponentMapping[]): ComponentMapping[] {
  const used = new Set(mappings.flatMap((m) => (m.figma && m.figmaOrigin === 'manual' ? [m.figma.key] : [])));
  return mappings.map((m) => {
    if (!m.figma || m.figmaOrigin === 'manual') return m;
    if (used.has(m.figma.key)) return withoutMaster(m);
    used.add(m.figma.key);
    return m;
  });
}

/** Replaces the stored summary by the current one; a suggested master that is not listed any more is dropped. */
function refreshed(mapping: ComponentMapping, byKey: ReadonlyMap<string, FigmaComponentSummary>): ComponentMapping {
  if (!mapping.figma) return mapping;
  const now = byKey.get(mapping.figma.key);
  if (!now) return mapping.figmaOrigin === 'manual' ? mapping : withoutMaster(mapping);
  return JSON.stringify(now) === JSON.stringify(mapping.figma) ? mapping : { ...mapping, figma: now };
}

export interface SuggestMastersOptions extends CandidateOptions {
  /** Only fill these mappings (default: all). */
  readonly only?: ReadonlySet<string>;
}

/** Holds its suggested master in the contest for it, on its current score. */
function defence(mapping: ComponentMapping, figma: FigmaComponentSummary, candidates: readonly PairCandidate[]): MasterRequest {
  return { id: mapping.id, candidates: candidates.filter((c) => c.figma.key === figma.key), holds: true };
}

/**
 * New masters by mapping id; undefined = its suggestion goes to a mapping that scores strictly higher and nothing is left
 * for it. Mappings that keep what they have are absent. A mapping that lost its master competes for the other components,
 * so the outcome does not depend on the order in which folders were scanned.
 */
function contest(open: readonly ComponentMapping[], held: readonly ComponentMapping[], candidatesOf: (m: ComponentMapping) => PairCandidate[], taken: ReadonlySet<string>): ReadonlyMap<string, PairCandidate | undefined> {
  const scored = new Map([...open, ...held].map((m) => [m.id, candidatesOf(m)]));
  const round = (lost: ReadonlySet<string>): ReadonlyMap<string, PairCandidate | undefined> => {
    const seeking = [...open, ...held.filter((m) => lost.has(m.id))];
    const holding = held.filter((m) => !lost.has(m.id));
    const best = assignMasters([
      ...seeking.map((m) => ({ id: m.id, candidates: scored.get(m.id) ?? [] })),
      ...holding.flatMap((m) => (m.figma ? [defence(m, m.figma, scored.get(m.id) ?? [])] : [])),
    ], taken);
    const given = new Set(seeking.flatMap((m) => best.get(m.id)?.figma.key ?? []));
    const beaten = holding.filter((m) => m.figma && given.has(m.figma.key));
    if (beaten.length > 0) return round(new Set([...lost, ...beaten.map((m) => m.id)]));
    return new Map(seeking.filter((m) => best.has(m.id) || lost.has(m.id)).map((m) => [m.id, best.get(m.id)]));
  };
  return round(new Set());
}

/**
 * Fills missing masters by name similarity (mappings with at least one link). Keeps manual choices (also "None"), and
 * earlier suggestions that still exist unless an open mapping scores strictly higher for the component (never with `only`).
 * No Figma component is suggested twice, nor when a mapping already uses it by hand. Without Figma components (library not
 * loaded) nothing changes.
 */
export function suggestMasters(
  mappings: readonly ComponentMapping[],
  figma: readonly FigmaComponentSummary[],
  sources: readonly MappingSource[],
  opts: SuggestMastersOptions = {},
): ComponentMapping[] {
  if (figma.length === 0) return [...mappings];
  const byKey = new Map(figma.map((f) => [f.key, f]));
  const current = releaseTakenMasters(mappings.map((m) => refreshed(m, byKey)));
  const open = current.filter((m) => !m.figma && m.figmaOrigin !== 'manual' && m.links.length > 0 && (!opts.only || opts.only.has(m.id)));
  if (open.length === 0) return current;
  const held = opts.only ? [] : current.filter((m) => m.figma && m.figmaOrigin === 'suggested');
  const heldIds = new Set(held.map((m) => m.id));
  const taken = new Set(current.flatMap((m) => (m.figma && !heldIds.has(m.id) ? [m.figma.key] : [])));
  const next = contest(open, held, (m) => masterCandidates(m, figma, sources, opts), taken);
  return current.map((m) => {
    if (!next.has(m.id)) return m;
    const hit = next.get(m.id);
    const free = m.figma ? withoutMaster(m) : m;
    return hit ? { ...free, figma: hit.figma, figmaOrigin: 'suggested', confidence: hit.confidence } : free;
  });
}
