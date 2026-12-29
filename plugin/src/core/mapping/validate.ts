// Resolves the links of a mapping and says what keeps them from being audited.
import type { CollectionSummary, DiscoveredComponent } from '../../shared/types';
import type { CompareTarget, ComponentLink, ComponentMapping, ModeChoice } from '../../shared/spec';
import { linkMode, modeKey, modeNameOf, settledChoice } from './modes';
import type { SourceModes } from './modes';
import { findComponent } from './sources';
import type { MappingSource } from './sources';
import { targetFor } from './target';

export interface MappingContext {
  /** Every code source, scanned or not. */
  readonly sources: readonly MappingSource[];
  readonly sourceModes: SourceModes;
  /** Collections of the file; empty while they are not loaded. */
  readonly collections: readonly CollectionSummary[];
}

export type MappingIssueCode =
  | 'no-links'
  | 'missing-master'
  /** The link's code is not available: its source is not scanned, or no longer has the component. */
  | 'component-missing'
  | 'missing-mode'
  /** The chosen mode does not exist (any more), or cannot be created there. */
  | 'unknown-mode'
  | 'duplicate-mode';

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
  /** Undefined when there is no usable mode. */
  readonly target?: CompareTarget;
}

export function resolveLinks(mapping: ComponentMapping, ctx: MappingContext): ResolvedLink[] {
  return mapping.links.map((link) => {
    const source = ctx.sources.find((s) => s.id === link.sourceId);
    const chosen = linkMode(link, ctx.sourceModes);
    const mode = chosen ? settledChoice(chosen, ctx.collections) : undefined;
    return {
      link,
      source,
      component: findComponent(source, link.component),
      mode,
      modeName: mode ? modeNameOf(mode, ctx.collections) : undefined,
      target: mode && source ? targetFor(mode, ctx.collections, source.platform) : undefined,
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
  const linkIds = [r.link.id];
  if (!r.mode || (r.mode.kind === 'new' && r.mode.name.trim() === '')) {
    return [{ code: 'missing-mode', message: `Choose a Figma mode for ${linkLabel(r)}.`, linkIds }];
  }
  if (r.target || !r.source) return [];
  return [{ code: 'unknown-mode', message: unknownModeMessage(r, r.mode, ctx.collections), linkIds }];
}

function duplicateIssues(resolved: readonly ResolvedLink[]): MappingIssue[] {
  const byMode = resolved.reduce<ReadonlyMap<string, readonly ResolvedLink[]>>((acc, r) => {
    if (!r.mode || (r.mode.kind === 'new' && r.mode.name.trim() === '')) return acc;
    const key = modeKey(r.mode);
    return new Map([...acc, [key, [...(acc.get(key) ?? []), r]]]);
  }, new Map());
  return [...byMode.values()].filter((group) => group.length > 1).map((group) => ({
    code: 'duplicate-mode',
    message: `${group.map(linkLabel).join(' and ')} use the same mode${group[0].modeName ? ` "${group[0].modeName}"` : ''}. Give each its own mode.`,
    linkIds: group.map((r) => r.link.id),
  }));
}

/** Everything that keeps the mapping, or some of its links, out of the audit. Empty = every link is audited. */
export function validateMapping(mapping: ComponentMapping, ctx: MappingContext): MappingIssue[] {
  const resolved = resolveLinks(mapping, ctx);
  return [
    ...(mapping.figma ? [] : [{ code: 'missing-master' as const, message: 'Choose the Figma master component.', linkIds: [] }]),
    ...(mapping.links.length > 0 ? [] : [{ code: 'no-links' as const, message: 'Add at least one code component.', linkIds: [] }]),
    ...resolved.flatMap(componentIssue),
    ...resolved.flatMap((r) => modeIssue(r, ctx)),
    ...duplicateIssues(resolved),
  ];
}

export function issuesOfLink(issues: readonly MappingIssue[], linkId: string): MappingIssue[] {
  return issues.filter((i) => i.linkIds.includes(linkId));
}
