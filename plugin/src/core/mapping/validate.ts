// Resolves the links of a mapping and says what keeps them from being audited.
import type { CollectionSummary, DiscoveredComponent } from '../../shared/types';
import type { CompareTarget, ComponentLink, ComponentMapping, ModeChoice } from '../../shared/spec';
import { linkMode, modeNameOf, settledChoice } from './modes';
import type { SourceModes } from './modes';
import { findComponent } from './sources';
import type { MappingSource } from './sources';
import { defaultTarget, targetFor } from './target';

export interface MappingContext {
  /** Every code source, scanned or not. */
  readonly sources: readonly MappingSource[];
  readonly sourceModes: SourceModes;
  /** Collections of the file; empty while they are not loaded. */
  readonly collections: readonly CollectionSummary[];
  /** Collection whose first mode is compared with code that has no mode. */
  readonly modeCollectionId?: string;
}

export type MappingIssueCode =
  | 'no-links'
  | 'missing-master'
  /** The link's code is not available: its source is not scanned, or no longer has the component. */
  | 'component-missing'
  /** The chosen mode does not exist (any more), or cannot be created there. Choosing none is fine. */
  | 'unknown-mode';

/** Every issue blocks: a mapping-level one the whole mapping, a link-level one the links it names. */
export interface MappingIssue {
  readonly code: MappingIssueCode;
  readonly message: string;
  /** Links the issue is about; empty for the whole mapping. */
  readonly linkIds: readonly string[];
}

/** A link with everything derived for it. */
export interface ResolvedLink {
  readonly link: ComponentLink;
  readonly source?: MappingSource;
  readonly component?: DiscoveredComponent;
  /** Own or inherited mode; a new mode that exists by now is returned as the existing one. */
  readonly mode?: ModeChoice;
  readonly modeName?: string;
  /** Where values are read; without a mode the default one. Undefined when the chosen mode cannot be used. */
  readonly target?: CompareTarget;
}

/** Links in the order of the sources, whichever was scanned or linked first; those of an unknown source last. */
function inSourceOrder(links: readonly ComponentLink[], sources: readonly MappingSource[]): ComponentLink[] {
  const place = new Map(sources.map((s, i) => [s.id, i]));
  const of = (l: ComponentLink): number => place.get(l.sourceId) ?? sources.length;
  return [...links].sort((a, b) => of(a) - of(b));
}

export function resolveLinks(mapping: ComponentMapping, ctx: MappingContext): ResolvedLink[] {
  return inSourceOrder(mapping.links, ctx.sources).map((link) => {
    const source = ctx.sources.find((s) => s.id === link.sourceId);
    const chosen = linkMode(link, ctx.sourceModes);
    // A mode is optional; a new one without a name counts as none.
    const mode = chosen && !(chosen.kind === 'new' && chosen.name.trim() === '') ? settledChoice(chosen, ctx.collections) : undefined;
    return {
      link,
      source,
      component: findComponent(source, link.component),
      mode,
      modeName: mode ? modeNameOf(mode, ctx.collections) : undefined,
      target: !source ? undefined : mode ? targetFor(mode, ctx.collections, source.platform) : defaultTarget(ctx.collections, ctx.modeCollectionId, source.platform),
    };
  });
}

const linkLabel = (r: ResolvedLink): string => `${r.source?.label ?? r.link.sourceId} · ${r.link.component.name}`;

function componentIssue(r: ResolvedLink): MappingIssue[] {
  if (r.component) return [];
  const label = r.source?.label ?? r.link.sourceId;
  const message = r.source?.index ? `${r.link.component.name} is no longer in ${label}. Pick another component.` : `${label} is not scanned. Pick its code folder again.`;
  return [{ code: 'component-missing', message, linkIds: [r.link.id] }];
}

function unknownModeMessage(r: ResolvedLink, mode: ModeChoice, collections: readonly CollectionSummary[]): string {
  const collection = collections.find((c) => c.id === mode.collectionId);
  if (collections.length === 0) return `The Figma modes are not loaded, so the mode of ${linkLabel(r)} cannot be checked.`;
  if (mode.kind === 'new' && collection?.isExtension) return `A new mode cannot be created in the extended collection ${collection.name}. Choose an existing mode for ${linkLabel(r)}.`;
  if (collection && r.modeName !== undefined) return `The mode of ${linkLabel(r)} cannot be used: ${collection.name} has no matching parent mode.`;
  return `The mode of ${linkLabel(r)} no longer exists. Choose another one.`;
}

function modeIssue(r: ResolvedLink, ctx: MappingContext): MappingIssue[] {
  if (!r.mode || r.target || !r.source) return [];
  return [{ code: 'unknown-mode', message: unknownModeMessage(r, r.mode, ctx.collections), linkIds: [r.link.id] }];
}

/** Everything that keeps the mapping, or some of its links, out of the audit. Empty = every link is audited. */
export function validateMapping(mapping: ComponentMapping, ctx: MappingContext): MappingIssue[] {
  const resolved = resolveLinks(mapping, ctx);
  return [
    ...(mapping.figma ? [] : [{ code: 'missing-master' as const, message: 'Choose the Figma master component.', linkIds: [] }]),
    ...(mapping.links.length > 0 ? [] : [{ code: 'no-links' as const, message: 'Add at least one code component.', linkIds: [] }]),
    ...resolved.flatMap(componentIssue),
    ...resolved.flatMap((r) => modeIssue(r, ctx)),
  ];
}

export function issuesOfLink(issues: readonly MappingIssue[], linkId: string): MappingIssue[] {
  return issues.filter((i) => i.linkIds.includes(linkId));
}
