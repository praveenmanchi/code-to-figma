// Multi-source mapping types (docs/multi-source-mapping.md §3): many code components → one Figma master, one mode each.
// Import them from './spec', which re-exports this file.
import type { CompareTarget, VariantMapping } from './spec';
import type { FigmaComponentSummary, Platform, SourceId } from './types';

/** The Figma mode a code source (or one link) is represented by. */
export type ModeChoice =
  | { readonly kind: 'existing'; readonly collectionId: string; readonly modeId: string }
  /** A mode to create on apply; base collections only. Its temp id is derived from collection + name. */
  | { readonly kind: 'new'; readonly collectionId: string; readonly name: string };

/** A code component is identified by name + file; `line` is informational and refreshed on re-scan. */
export interface CodeComponentRef {
  readonly name: string;
  readonly file: string;
  readonly line: number;
}

/** One code component linked to the master of its mapping. */
export interface ComponentLink {
  /** Unique in the mapping. */
  readonly id: string;
  readonly sourceId: SourceId;
  readonly component: CodeComponentRef;
  /** Overrides the source's mode. */
  readonly mode?: ModeChoice;
  /** Filled once the Figma spec is loaded. */
  readonly variantMap: readonly VariantMapping[];
}

/** One master Figma component and the code components that are represented by its modes. */
export interface ComponentMapping {
  readonly id: string;
  readonly name: string;
  /** Included in the audit. */
  readonly selected: boolean;
  /** The master Figma component. */
  readonly figma?: FigmaComponentSummary;
  /** 'manual' without `figma` = the user chose "None": no master is suggested again. */
  readonly figmaOrigin?: 'suggested' | 'manual';
  /** 0–1 for a suggested master. */
  readonly confidence?: number;
  readonly links: readonly ComponentLink[];
}

/** Derived unit of audit work: one valid link of a selected mapping (see core/mapping pairsOf). */
export interface ComponentPair {
  /** `${mappingId}/${linkId}`. */
  readonly id: string;
  readonly mappingId: string;
  readonly linkId: string;
  readonly sourceId: SourceId;
  readonly sourceLabel: string;
  readonly component: CodeComponentRef;
  readonly platform: Platform;
  readonly figma: FigmaComponentSummary;
  readonly confidence: number;
  readonly variantMap: readonly VariantMapping[];
  /** The link's own mode, else the default one; the only place its values are read from and written to. */
  readonly target: CompareTarget;
  /** No mode was chosen: `target` is the default mode. */
  readonly modeless?: true;
}
