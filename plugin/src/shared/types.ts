// Shared domain types used by the UI iframe, the Figma main thread and the pure core modules.
// Keep this file free of runtime code so both bundles can import it.

import type { ComponentSpec } from './spec';

export type Platform = 'ios' | 'android' | 'web';

export const PLATFORMS: readonly Platform[] = ['ios', 'android', 'web'] as const;

/** Stable id of one picked code folder / zip: 'ios' | 'android' | 'web' | 'web-2' … */
export type SourceId = string;

/** One code source (a picked folder or zip). Several sources may share a platform. */
export interface CodeSourceInfo {
  readonly id: SourceId;
  readonly platform: Platform;
  /** User-editable name, e.g. "iOS" or "Marketing site". */
  readonly label: string;
}

export type Stack =
  | 'swiftui'
  | 'uikit'
  | 'android-xml'
  | 'react'
  | 'tailwind'
  | 'css'
  | 'scss'
  | 'css-modules';

/** A text file read from a picked folder, a zip, or a CI index. Paths use "/" and are relative to the picked root. */
export interface SourceFile {
  readonly path: string;
  readonly content: string;
}

export interface ParseIssue {
  readonly file: string;
  readonly line?: number;
  readonly message: string;
  readonly severity: 'warning' | 'error';
}

export interface DiscoveredComponent {
  /** Name as written in code, e.g. "AcmeButton", "btn_primary", "Button". */
  readonly name: string;
  /** Normalised key used to group the same component across platforms, e.g. "button". */
  readonly key: string;
  readonly platform: Platform;
  readonly stack: Stack;
  readonly file: string;
  readonly line: number;
  /** Variant / state names found near the definition (enum cases, cva variants, selector states). */
  readonly variantHints: readonly string[];
  /** Token references used inside the component (e.g. "Color.brandPrimary", "@color/primary", "bg-brand-primary"). */
  readonly tokenRefs: readonly string[];
  /** Comparable properties extracted from the source (screens 3–6). Absent in old indexes. */
  readonly spec?: ComponentSpec;
}

export type TokenKind = 'color' | 'dimension' | 'typography' | 'opacity' | 'other';

export type DimensionUnit = 'px' | 'pt' | 'dp' | 'sp' | 'rem' | 'em' | '%' | 'none';

export type ResolvedValue =
  | { readonly type: 'color'; readonly r: number; readonly g: number; readonly b: number; readonly a: number }
  | { readonly type: 'number'; readonly value: number; readonly unit: DimensionUnit }
  | { readonly type: 'string'; readonly value: string }
  | { readonly type: 'alias'; readonly ref: string };

export type TokenSourceFormat =
  | 'xcassets'
  | 'swift'
  | 'android-colors'
  | 'android-dimens'
  | 'android-styles'
  | 'css-vars'
  | 'scss-vars'
  | 'tailwind-v4-theme'
  | 'tailwind-v3-config';

export interface CodeToken {
  readonly name: string;
  readonly platform: Platform;
  readonly kind: TokenKind;
  readonly rawValue: string;
  /** Undefined when the value is computed at runtime and cannot be resolved statically. */
  readonly value?: ResolvedValue;
  readonly file: string;
  readonly line: number;
  /** Resource qualifiers or appearances, e.g. ["night"], ["dark"], ["sw600dp"]. Empty = default. */
  readonly qualifiers: readonly string[];
  readonly source: TokenSourceFormat;
}

export interface TokenFileSummary {
  readonly path: string;
  readonly format: TokenSourceFormat;
  readonly count: number;
}

export interface PlatformIndex {
  readonly platform: Platform;
  /** Label of the picked root, e.g. "acme-ios/Sources/DesignSystem". */
  readonly rootLabel: string;
  readonly fileCount: number;
  readonly stacks: readonly Stack[];
  readonly components: readonly DiscoveredComponent[];
  readonly tokens: readonly CodeToken[];
  readonly tokenFiles: readonly TokenFileSummary[];
  readonly issues: readonly ParseIssue[];
}

/** Serializable index. Also the format of component-index.json produced by the companion CLI. */
export interface CodeIndex {
  readonly version: 1;
  readonly generatedAt: string;
  readonly platforms: Partial<Record<Platform, PlatformIndex>>;
}

export interface ComponentGroup {
  readonly key: string;
  readonly displayName: string;
  readonly byPlatform: Partial<Record<Platform, DiscoveredComponent>>;
}

// ---------------------------------------------------------------- Figma side

export type ConnectionMode = 'library' | 'rest';

export interface ModeSummary {
  readonly id: string;
  readonly name: string;
  /** Set for modes of an extended collection: the parent collection's mode id. */
  readonly parentModeId?: string;
}

export interface CollectionSummary {
  readonly id: string;
  readonly key?: string;
  readonly name: string;
  readonly modes: readonly ModeSummary[];
  readonly variableCount: number;
  readonly isExtension: boolean;
  readonly parentId?: string;
  readonly rootId?: string;
  /** Number of (variable, mode) overrides stored in an extension. */
  readonly overrideCount?: number;
  readonly remote?: boolean;
  readonly hiddenFromPublishing?: boolean;
}

export type LibraryRole = 'components' | 'variables' | 'both' | 'unknown';

export interface LibraryFile {
  readonly key: string;
  readonly url: string;
  readonly name: string;
  readonly role: LibraryRole;
  readonly lastModified?: string;
  readonly version?: string;
  readonly componentCount?: number;
  readonly componentSetCount?: number;
  readonly collections?: readonly CollectionSummary[];
  /** Set when the file's variables could not be read (e.g. 403 not Enterprise). */
  readonly variablesError?: string;
  /** Published components and component sets (names only), used for the coverage check. */
  readonly components?: readonly FigmaComponentSummary[];
}

export interface FigmaComponentSummary {
  readonly key: string;
  readonly name: string;
  readonly nodeId: string;
  readonly fileKey: string;
  readonly setName?: string;
  readonly description?: string;
}

export interface LocalLibrarySummary {
  readonly fileName: string;
  readonly fileKey?: string;
  readonly componentCount: number;
  readonly componentSetCount: number;
  readonly collections: readonly CollectionSummary[];
  /** Component sets and standalone components in this file (names only), used for the coverage check. */
  readonly components?: readonly FigmaComponentSummary[];
}

export type DiagnosticStatus = 'pass' | 'fail' | 'warn' | 'skip';

export interface DiagnosticResult {
  readonly id: string;
  readonly label: string;
  readonly status: DiagnosticStatus;
  readonly detail: string;
}
