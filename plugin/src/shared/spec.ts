// Shared contracts for screens 3–6: component specs, pairing, diffs, recommendations, change sets.
// All types are plain serializable data (they cross postMessage and go into JSON exports).
import type { CollectionSummary, FigmaComponentSummary, Platform, ResolvedValue } from './types';

/* ───────────── Properties we compare ───────────── */

export type SpecField =
  | 'background'
  | 'foreground'
  | 'border-color'
  | 'border-width'
  | 'radius'
  | 'height'
  | 'min-height'
  | 'width'
  | 'padding-x'
  | 'padding-y'
  | 'gap'
  | 'font-family'
  | 'font-size'
  | 'font-weight'
  | 'line-height'
  | 'opacity';

export const SPEC_FIELDS: readonly SpecField[] = [
  'background', 'foreground', 'border-color', 'border-width', 'radius', 'height', 'min-height', 'width',
  'padding-x', 'padding-y', 'gap', 'font-family', 'font-size', 'font-weight', 'line-height', 'opacity',
];

export type SpecState = 'default' | 'pressed' | 'hover' | 'focused' | 'disabled' | 'selected';

/** A resolved, comparable value (never an alias). Dimensions are in px at 1× (pt = dp = sp = px, rem × 16). */
export type SpecValue = Exclude<ResolvedValue, { type: 'alias' }>;

/** Variant selection, e.g. { style: 'primary', size: 'md' }. Empty = the default variant. */
export type VariantSelection = Readonly<Record<string, string>>;

export interface VariantProp {
  readonly name: string;
  readonly values: readonly string[];
  readonly defaultValue?: string;
}

/* ───────────── Code side ───────────── */

export interface SpecProp {
  readonly field: SpecField;
  readonly state: SpecState;
  readonly variant?: VariantSelection;
  /** Source text, e.g. "Color.brandPrimary", "@dimen/button_height", "h-11". */
  readonly raw: string;
  /** Token the value came from, when there is one, e.g. "Color.brandPrimary", "@color/primary", "--color-brand-primary". */
  readonly tokenRef?: string;
  /** Undefined when the value cannot be resolved statically. */
  readonly value?: SpecValue;
  readonly file: string;
  readonly line: number;
  /** 0–1. Heuristic sources (shadows, defaults such as system font) are below 1. */
  readonly confidence: number;
}

export interface ComponentSpec {
  readonly platform: Platform;
  readonly componentName: string;
  readonly file: string;
  readonly variantProps: readonly VariantProp[];
  readonly props: readonly SpecProp[];
}

/* ───────────── Figma side ───────────── */

export interface VariableRef {
  readonly id: string;
  readonly name: string;
  readonly collectionId: string;
}

export interface FigmaSpecProp {
  readonly field: SpecField;
  readonly state: SpecState;
  readonly variant?: VariantSelection;
  /** Resolved in the compare target (brand mode, plus platform-extension overrides when an extension exists). */
  readonly value?: SpecValue;
  /** The variable bound to this property, if any. */
  readonly variable?: VariableRef;
  /**
   * Colour fields only: the paint's own opacity (0–1) when below 1. `value.a` already includes it
   * (variable alpha × paint opacity); writes divide it back out so alpha is not applied twice.
   */
  readonly paintOpacity?: number;
  /** Width and height only: the layer hugs its content, so this follows from the content and is not set. */
  readonly hugs?: true;
  /** Layer path from the component root, e.g. "Button / Label". */
  readonly nodePath: string;
  readonly nodeId: string;
}

export interface FigmaComponentSpec {
  readonly component: FigmaComponentSummary;
  readonly variantProps: readonly VariantProp[];
  /** Boolean / text / instance-swap component property names (e.g. "Has icon"). */
  readonly otherProps: readonly string[];
  readonly props: readonly FigmaSpecProp[];
  /** Every variable any layer of any variant uses, also ones that belong to no compared property. */
  readonly boundVariableIds?: readonly string[];
  /** Set when values could not be resolved in the requested mode (e.g. REST rendering uses the file default). */
  readonly note?: string;
}

/* ───────────── Variables ───────────── */

export type VariableValue =
  | { readonly type: 'color'; readonly r: number; readonly g: number; readonly b: number; readonly a: number }
  | { readonly type: 'number'; readonly value: number }
  | { readonly type: 'string'; readonly value: string }
  | { readonly type: 'boolean'; readonly value: boolean }
  | { readonly type: 'alias'; readonly id: string };

export type VariableType = 'COLOR' | 'FLOAT' | 'STRING' | 'BOOLEAN';
export type CodeSyntaxPlatform = 'WEB' | 'ANDROID' | 'iOS';

export interface VariableInfo {
  readonly id: string;
  readonly key?: string;
  readonly name: string;
  /** The collection that owns the variable (never an extension). */
  readonly collectionId: string;
  readonly resolvedType: VariableType;
  readonly scopes: readonly string[];
  readonly codeSyntax: Partial<Record<CodeSyntaxPlatform, string>>;
  /** Values for the owning collection's modes. */
  readonly valuesByMode: Readonly<Record<string, VariableValue>>;
  readonly remote?: boolean;
}

export interface VariableCatalog {
  readonly collections: readonly CollectionSummary[];
  readonly variables: readonly VariableInfo[];
  /** Extension overrides: extensionCollectionId → variableId → extension modeId → value. */
  readonly overrides: Readonly<Record<string, Readonly<Record<string, Readonly<Record<string, VariableValue>>>>>>;
  /** figma.root.documentColorProfile of the file the catalog came from; undefined over REST (not exposed). */
  readonly colorProfile?: ColorProfile;
}

/** Figma document colour profile: colour components are P3 when DISPLAY_P3, sRGB otherwise. */
export type ColorProfile = 'SRGB' | 'DISPLAY_P3' | 'LEGACY';

/* ───────────── Screens 1 and 3: mappings, modes and target ───────────── */

export type VariantMapStatus = 'mapped' | 'partial' | 'missing';

export interface VariantMapping {
  readonly codeProp: string;
  readonly codeValues: readonly string[];
  readonly figmaProp?: string;
  /** codeValue → figmaValue for the values that could be matched. */
  readonly valueMap: Readonly<Record<string, string>>;
  readonly status: VariantMapStatus;
}

export interface PairCandidate {
  readonly figma: FigmaComponentSummary;
  /** 0–1. */
  readonly confidence: number;
  /** Human-readable reasons, e.g. "Name match", "3 of 4 variant props". */
  readonly reasons: readonly string[];
}

export type { CodeComponentRef, ComponentLink, ComponentMapping, ComponentPair, ModeChoice } from './mapping';

export type OverrideScope = 'all-brands' | 'this-brand';

export interface CompareTarget {
  /** The base collection that owns the variables (the parent when the mode belongs to an extended collection). */
  readonly brandCollectionId: string;
  /** Base mode values are read from. While `newMode` is set: the baseline (first) mode of the collection. */
  readonly brandModeId: string;
  readonly brandModeName: string;
  /** Mode to create on apply. While set, writes go to `newMode.tempId`, never to `brandModeId`. */
  readonly newMode?: { readonly tempId: string; readonly name: string };
  readonly platform: Platform;
  /** The extended collection the mode belongs to, when it is an extended mode. */
  readonly extensionCollectionId?: string;
  /** Extension to create. Never set by the UI (kept for older change sets and callers of the core). */
  readonly createExtensionName?: string;
  readonly scope: { readonly dimensions: OverrideScope; readonly colors: OverrideScope };
}

/* ───────────── Screen 4: comparison ───────────── */

export type DiffStatus = 'match' | 'near' | 'mismatch' | 'missing-in-figma' | 'missing-in-code' | 'unbound';

export interface PropertyDiff {
  /** Stable id: `${field}|${state}|${variantKey}`. */
  readonly id: string;
  readonly field: SpecField;
  readonly state: SpecState;
  readonly variant?: VariantSelection;
  /** Display label, e.g. "Background", "Pressed background", "Corner radius". */
  readonly label: string;
  readonly code?: SpecProp;
  readonly figma?: FigmaSpecProp;
  /** ΔE2000 for colours, px for dimensions, absolute difference for opacity; undefined for strings. */
  readonly delta?: number;
  readonly status: DiffStatus;
}

export interface CompareThresholds {
  /** ΔE2000 below this = match. Default 1. */
  readonly colorMatch: number;
  /** ΔE2000 below this = near. Default 3. */
  readonly colorNear: number;
  /** |Δpx| at or below this = near (0 = exact match). Default 1. */
  readonly dimensionNear: number;
  /** |Δ| at or below this = near for opacity. Default 0.05. */
  readonly opacityNear: number;
}

export const DEFAULT_THRESHOLDS: CompareThresholds = { colorMatch: 1, colorNear: 3, dimensionNear: 1, opacityNear: 0.05 };

export interface PixelDiffResult {
  readonly width: number;
  readonly height: number;
  /** 0–1 share of differing pixels. */
  readonly changedRatio: number;
  /** 0–100, = round((1 - changedRatio) * 100). */
  readonly similarity: number;
  /** RGBA bytes of a diff image (changed pixels highlighted), width × height × 4. */
  readonly diff: Uint8ClampedArray;
}

/* ───────────── Screen 5: recommendations ───────────── */

export type RecAction = 'keep' | 'override' | 'create-variable' | 'alias' | 'bind' | 'ignore';

export interface NewVariableSpec {
  readonly name: string;
  /** Base collection to create it in (normally Brand). */
  readonly collectionId: string;
  readonly resolvedType: VariableType;
  readonly scopes: readonly string[];
  /** Value for every base mode (usually the Figma value or the code value). */
  readonly value: VariableValue;
}

export interface Recommendation {
  readonly diffId: string;
  readonly action: RecAction;
  /** Every action that makes sense for this row, the recommended one first. */
  readonly options: readonly RecAction[];
  /** Existing variable the action works on (override / alias / bind). */
  readonly variable?: VariableRef;
  readonly newVariable?: NewVariableSpec;
  /** Alias target for action 'alias', or bind target for 'bind'. */
  readonly targetVariable?: VariableRef;
  /** The value to write (override / create). */
  readonly value?: VariableValue;
  readonly scope: OverrideScope;
  /** Other components that use the variable the row can write (override / alias: the bound one; bind: the target); writing changes them too. */
  readonly affectedComponents: readonly string[];
  /** Code syntax to write for the target platform, e.g. "Color.brandPrimary". */
  readonly codeSyntax?: string;
  readonly selected: boolean;
  /** One-line explanation shown in the table and in the report. */
  readonly reason: string;
  /** Review / "Not overriding" notes the reason carries, kept so it can be rebuilt when the action changes. */
  readonly notes?: readonly string[];
}

/* ───────────── Screen 6: change set, apply, report ───────────── */

/**
 * Ids in ops may be real Figma ids or temp ids ("tmp:…") created by an earlier op in the same change set.
 * Order: create-extension → create-mode → create-variable → writes → bind → code syntax.
 */
export type ChangeOp =
  | { readonly op: 'create-extension'; readonly tempId: string; readonly parentCollectionId: string; readonly name: string }
  | {
      /** Creates a mode in a base collection and copies every variable's value from `copyFromModeId` explicitly. */
      readonly op: 'create-mode';
      readonly tempId: string;
      readonly collectionId: string;
      readonly name: string;
      readonly copyFromModeId: string;
    }
  | {
      readonly op: 'create-variable';
      readonly tempId: string;
      readonly name: string;
      readonly collectionId: string;
      readonly resolvedType: VariableType;
      readonly scopes: readonly string[];
      /** Base mode id → value. */
      readonly values: Readonly<Record<string, VariableValue>>;
    }
  | {
      readonly op: 'set-override';
      readonly variableId: string;
      /** Extension collection id (or its temp id). */
      readonly collectionId: string;
      /** Brand (parent) mode ids to override; the extension mode is found through parentModeId. */
      readonly parentModeIds: readonly string[];
      readonly value: VariableValue;
      /** Set to 'opacity' when the value is a layer opacity: it is 0–1 here and stored as 0–100 (core/figma/opacityScale). */
      readonly field?: SpecField;
    }
  | {
      readonly op: 'set-value';
      readonly variableId: string;
      readonly modeIds: readonly string[];
      readonly value: VariableValue;
      /** As for 'set-override'. */
      readonly field?: SpecField;
    }
  | { readonly op: 'bind'; readonly nodeId: string; readonly field: SpecField; readonly variableId: string }
  | { readonly op: 'set-code-syntax'; readonly variableId: string; readonly platform: CodeSyntaxPlatform; readonly value: string };

export interface ChangeSet {
  readonly version: 1;
  readonly createdAt: string;
  readonly fileKey?: string;
  readonly fileName: string;
  /** Every distinct target written to. Parsers turn an old file's `target` into `[target]`. */
  readonly targets: readonly CompareTarget[];
  /** Pair ids the change set covers. */
  readonly pairs: readonly string[];
  readonly ops: readonly ChangeOp[];
}

export interface ApplyResult {
  readonly applied: number;
  readonly skipped: readonly { readonly index: number; readonly reason: string }[];
  /** temp id → real id. */
  readonly createdIds: Readonly<Record<string, string>>;
}

export interface ReportRow {
  readonly property: string;
  readonly code: string;
  readonly figma: string;
  readonly status: DiffStatus;
  readonly recommendation: string;
  /** Hex colours for swatches, when the row is a colour. */
  readonly codeColor?: string;
  readonly figmaColor?: string;
}

export interface ReportItem {
  readonly title: string;
  readonly codeLabel: string;
  readonly figmaLabel: string;
  readonly targetLabel: string;
  /** 0–100, when a visual comparison was made. */
  readonly similarity?: number;
  readonly counts: Readonly<Record<'match' | 'near' | 'mismatch' | 'missing', number>>;
  readonly codePng?: Uint8Array;
  readonly figmaPng?: Uint8Array;
  readonly diffPng?: Uint8Array;
  readonly rows: readonly ReportRow[];
  readonly source: string;
  /** Code excerpts behind the differing rows, e.g. { label: "Button.swift:42", code: "Color.brandPrimary" }. */
  readonly snippets?: readonly { readonly label: string; readonly code: string }[];
}

export interface ReportOptions {
  readonly renders: boolean;
  readonly diffTable: boolean;
  readonly recommendations: boolean;
  readonly snippets: boolean;
  readonly unmatched: boolean;
  /** Existing page id, or undefined to create a new page named pageName. */
  readonly pageId?: string;
  readonly pageName: string;
  /** Adds it to the page that is open now; pageName is then ignored. */
  readonly currentPage?: boolean;
  /** Uses a page that already has this name instead of adding another one. */
  readonly reusePage?: boolean;
  /** Frames of the same report that were placed before; they are selected too. */
  readonly placedIds?: readonly string[];
  /** More frames of the same report follow, so it is not one undo step yet. */
  readonly more?: boolean;
  readonly layout: 'per-component' | 'single';
}

export type ReportTone = 'good' | 'warn' | 'bad' | 'muted';

export interface ReportPicture {
  readonly label: string;
  readonly caption?: string;
  /** Without one the card says so. */
  readonly png?: Uint8Array;
  /** Size to show it at, in px at 1×. */
  readonly width: number;
  readonly height: number;
}

export interface ReportGallery {
  readonly title: string;
  readonly note?: string;
  /** Pictures that stand next to each other, row by row. */
  readonly rows: readonly (readonly ReportPicture[])[];
}

export interface ReportCell {
  readonly text: string;
  /** Second line. */
  readonly sub?: string;
  /** CSS colour of a swatch. */
  readonly color?: string;
  readonly tone?: ReportTone;
}

export interface ReportTable {
  readonly title: string;
  readonly note?: string;
  readonly columns: readonly string[];
  readonly rows: readonly (readonly ReportCell[])[];
  /** Shown instead of a table without rows. */
  readonly empty?: string;
}

/** One frame of the detailed report. */
export interface ReportFrame {
  readonly title: string;
  readonly subtitle?: string;
  readonly stats?: readonly { readonly label: string; readonly value: string; readonly tone?: ReportTone }[];
  readonly galleries?: readonly ReportGallery[];
  readonly tables?: readonly ReportTable[];
}

export interface ReportPayload {
  /** The detailed report, placed before the frames of `items`. */
  readonly frames?: readonly ReportFrame[];
  readonly options: ReportOptions;
  readonly items: readonly ReportItem[];
  readonly unmatched: readonly string[];
  readonly generatedAt: string;
}

/** Area of an exported image, in px at 1× from the top left of the component. */
export interface RenderBounds {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface RenderResult {
  readonly png: Uint8Array;
  /** Size of the component at 2×. */
  readonly width: number;
  readonly height: number;
  /** Set when the image covers more or less than the component, e.g. its shadow. */
  readonly bounds?: RenderBounds;
  readonly note?: string;
}
