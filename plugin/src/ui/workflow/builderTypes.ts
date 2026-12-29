// UI contract of the mapping builder (screens 1 and 3). Import it from './types', which re-exports this file.
import type { MappingIssue } from '../../core/mapping';
import type { ComponentLink, ComponentMapping, FigmaComponentSpec, ModeChoice, PairCandidate, VariantMapping } from '../../shared/spec';
import type { CodeSourceInfo, CollectionSummary, DiscoveredComponent, FigmaComponentSummary, SourceId } from '../../shared/types';

/** Async value used for anything loaded on demand. */
export type Loadable<T> =
  | { readonly status: 'idle' }
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly value: T }
  | { readonly status: 'error'; readonly error: string };

/* ───────────── Screens 1 and 3: mapping builder ───────────── */

/** One pickable code component of a source. */
export interface ComponentOption {
  /** componentId(component), i.e. name + file. Pass it to addLink / changeLink. */
  readonly id: string;
  readonly component: DiscoveredComponent;
  /** Name as written in code, e.g. "PrimaryButton". */
  readonly label: string;
  /** Where it is, to tell same-named components apart, e.g. "src/promo/Button.tsx:12". */
  readonly detail: string;
  /** Ids of the mappings that link it already (it can still be picked again). */
  readonly usedBy: readonly string[];
}

/** One code source = one column on screen 1 and one row of the "Modes" card on screen 3. */
export interface SourceView extends CodeSourceInfo {
  readonly status: 'empty' | 'picked' | 'scanning' | 'ready' | 'error';
  /** "SwiftUI + UIKit"; empty until scanned. */
  readonly stacks: string;
  /** Every component of the source, also several with the same normalised name; sorted by label. */
  readonly options: readonly ComponentOption[];
  /** The source's mode; links without their own use it. */
  readonly mode?: ModeChoice;
  /** Name of `mode`; undefined when there is none or it no longer exists. */
  readonly modeName?: string;
}

/** One link with everything a cell or row needs. */
export interface LinkView {
  readonly link: ComponentLink;
  readonly source: CodeSourceInfo;
  /** Undefined when the source is not scanned or no longer has the component. */
  readonly component?: DiscoveredComponent;
  /** Resolved mode: the link's own, else the source's. */
  readonly mode?: ModeChoice;
  readonly modeName?: string;
  /** True when `mode` comes from the source (no `link.mode`). */
  readonly inheritsMode: boolean;
  /** Issues that keep this link out of the audit (subset of the mapping's issues). */
  readonly issues: readonly MappingIssue[];
}

/** One mapping = one row on screen 1 and one entry of the list on screen 3. */
export interface MappingView {
  readonly mapping: ComponentMapping;
  /** In the order they were added; several can belong to one source. */
  readonly links: readonly LinkView[];
  /** Everything that blocks the mapping or some of its links (validateMapping). Empty = every link is audited. */
  readonly issues: readonly MappingIssue[];
  /** Links that would be audited if the mapping is selected. */
  readonly validLinks: number;
}

/** A collection modes can come from. */
export interface ModeCollectionOption {
  readonly collection: CollectionSummary;
  /** Name of the parent, for an extended collection. */
  readonly parentName?: string;
  /** New modes can be created in base collections only. */
  readonly canCreateMode: boolean;
}

export interface ModeOption {
  /** modeKey(choice): stable option value. */
  readonly key: string;
  readonly choice: ModeChoice;
  readonly name: string;
  /** Created on apply. */
  readonly isNew: boolean;
}

/** Used by screen 1 (the "Components found in code" table) and screen 3 (Map & modes). Both show the same mappings. */
export interface MappingBuilderApi {
  /* Data */
  readonly mappings: readonly MappingView[];
  readonly sources: readonly SourceView[];
  /** False until screen 2 has read a library: show "chosen after step 2" instead of the master picker. */
  readonly libraryLoaded: boolean;
  /** Components that can be a master, in the current connection mode. */
  readonly figmaComponents: readonly FigmaComponentSummary[];
  /** The mapping's best Figma candidates with reasons (best first, few), for the top of the master picker. */
  masterCandidates(mappingId: string): readonly PairCandidate[];

  /* Mappings */
  /** Adds an empty, selected mapping, focuses it and returns its id. */
  addMapping(name?: string): string;
  removeMapping(mappingId: string): void;
  /** Call on commit (blur / Enter): the name is trimmed and a blank one is ignored. */
  renameMapping(mappingId: string, name: string): void;
  /** Includes the mappings in the audit or excludes them (pass the visible ids for "select all"). */
  setSelected(mappingIds: readonly string[], selected: boolean): void;
  /** The user's master; undefined = none (none is suggested again). Choosing one also selects the mapping. */
  chooseMaster(mappingId: string, figma: FigmaComponentSummary | undefined): void;

  /* Links */
  /** Adds a code component, also a second one of the same source. `componentId` is a ComponentOption id. */
  addLink(mappingId: string, sourceId: SourceId, componentId: string): void;
  /** Replaces the component of a link; the link keeps its id and mode. */
  changeLink(mappingId: string, linkId: string, componentId: string): void;
  removeLink(mappingId: string, linkId: string): void;

  /* Modes */
  readonly collections: readonly ModeCollectionOption[];
  readonly modeCollectionId?: string;
  /** Modes of the chosen collection, then the new modes already chosen for a source or link. */
  readonly modes: readonly ModeOption[];
  /** Why collections could not be read. */
  readonly collectionsError?: string;
  /** Source and link modes of another collection are cleared; modes named like a source are preselected. */
  setModeCollection(collectionId: string): void;
  /** Choice for "New mode…": an existing mode when the name exists, else a new one; undefined when blank or not allowed. */
  modeForName(name: string): ModeChoice | undefined;
  /** undefined = no mode. */
  setSourceMode(sourceId: SourceId, mode: ModeChoice | undefined): void;
  /** undefined = use the source's mode. */
  setLinkMode(mappingId: string, linkId: string, mode: ModeChoice | undefined): void;

  /* Focused mapping (middle column of screen 3) */
  /** Always one of `mappings` while there are any. */
  readonly focusedId?: string;
  focus(mappingId: string): void;
  /** Spec of the mapping's master (variant props etc.), loaded lazily for the focused mapping. */
  figmaSpec(mappingId: string): Loadable<FigmaComponentSpec>;
  /** Code variants → Figma variants of one link; empty until the master's spec is loaded. */
  variantMap(mappingId: string, linkId: string): readonly VariantMapping[];

  readonly counts: {
    readonly mappings: number;
    readonly selected: number;
    /** Pairs that will be audited (valid links of selected mappings). Continue is enabled when > 0. */
    readonly pairs: number;
    /** Links of selected mappings that will not be audited because of an issue. */
    readonly blockedLinks: number;
  };
}
