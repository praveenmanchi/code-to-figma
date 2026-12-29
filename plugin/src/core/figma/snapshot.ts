// Serializable snapshot of a Figma component (set). Built either from the Plugin API (main thread)
// or from REST /v1/files/:key/nodes JSON, then turned into a FigmaComponentSpec by snapshotToSpec.
import type { VariantProp, VariantSelection } from '../../shared/spec';
import type { FigmaComponentSummary } from '../../shared/types';

/** One paint layer. Only SOLID paints carry a colour; other types are kept so "first visible paint" stays honest. */
export interface PaintSnapshot {
  readonly type: string;
  /** 0–1 floats. Alpha of the colour itself (REST colours carry `a`; Plugin API RGB has none → 1). */
  readonly color?: { readonly r: number; readonly g: number; readonly b: number; readonly a: number };
  /** Paint opacity, 0–1 (default 1). */
  readonly opacity: number;
  readonly visible: boolean;
  /** Variable bound to the paint colour. */
  readonly variableId?: string;
}

export interface TextSnapshot {
  readonly fontFamily?: string;
  readonly fontStyle?: string;
  readonly fontWeight?: number;
  readonly fontSize?: number;
  /** Absolute line height in px; undefined for AUTO. */
  readonly lineHeightPx?: number;
}

/**
 * Field names used in `boundVariables` (Plugin API names): width, height, minHeight, cornerRadius,
 * paddingLeft, paddingRight, paddingTop, paddingBottom, itemSpacing, opacity, strokeWeight,
 * fontFamily, fontStyle, fontWeight, fontSize, lineHeight.
 */
export type BoundField =
  | 'width'
  | 'height'
  | 'minHeight'
  | 'cornerRadius'
  | 'paddingLeft'
  | 'paddingRight'
  | 'paddingTop'
  | 'paddingBottom'
  | 'itemSpacing'
  | 'opacity'
  | 'strokeWeight'
  | 'fontFamily'
  | 'fontStyle'
  | 'fontWeight'
  | 'fontSize'
  | 'lineHeight';

export const BOUND_FIELDS: readonly BoundField[] = [
  'width', 'height', 'minHeight', 'cornerRadius', 'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom',
  'itemSpacing', 'opacity', 'strokeWeight', 'fontFamily', 'fontStyle', 'fontWeight', 'fontSize', 'lineHeight',
];

export interface NodeSnapshot {
  readonly id: string;
  readonly name: string;
  readonly type: string;
  readonly visible: boolean;
  readonly width?: number;
  readonly height?: number;
  readonly minHeight?: number;
  readonly cornerRadius?: number;
  /** 'NONE' | 'HORIZONTAL' | 'VERTICAL' | 'GRID'. Padding and gap are only read for auto-layout frames. */
  readonly layoutMode?: string;
  /** 'FIXED' | 'HUG' | 'FILL'. Only read for auto-layout frames. */
  readonly layoutSizingHorizontal?: string;
  readonly layoutSizingVertical?: string;
  readonly paddingLeft?: number;
  readonly paddingRight?: number;
  readonly paddingTop?: number;
  readonly paddingBottom?: number;
  readonly itemSpacing?: number;
  readonly opacity?: number;
  readonly fills: readonly PaintSnapshot[];
  readonly strokes: readonly PaintSnapshot[];
  readonly strokeWeight?: number;
  readonly text?: TextSnapshot;
  /** Field → variable id. */
  readonly boundVariables: Readonly<Partial<Record<BoundField, string>>>;
  readonly children: readonly NodeSnapshot[];
}

export interface VariantSnapshot {
  readonly selection: VariantSelection;
  readonly root: NodeSnapshot;
}

export interface ComponentSnapshot {
  readonly component: FigmaComponentSummary;
  readonly variantProps: readonly VariantProp[];
  /** Boolean / text / instance-swap property names, without the "#id" suffix. */
  readonly otherProps: readonly string[];
  readonly variants: readonly VariantSnapshot[];
}

/** Removes the "#123:4" suffix Figma appends to non-variant component property names. */
export function stripPropertyId(name: string): string {
  const index = name.lastIndexOf('#');
  return index > 0 ? name.slice(0, index) : name;
}

/** Parses a variant component name such as "Style=Primary, State=Hover". Parts without "=" are ignored. */
export function parseVariantName(name: string): VariantSelection {
  const entries = name
    .split(',')
    .map((part) => part.split('='))
    .filter((kv) => kv.length === 2 && kv[0].trim() !== '')
    .map(([k, v]) => [k.trim(), v.trim()] as const);
  return Object.fromEntries(entries);
}

/** Every variable id bound anywhere in the snapshot (fields and paints), unique, in first-seen order. */
export function collectVariableIds(snapshot: ComponentSnapshot): string[] {
  const out = new Set<string>();
  const visit = (node: NodeSnapshot): void => {
    Object.values(node.boundVariables).forEach((id) => {
      if (id) out.add(id);
    });
    [...node.fills, ...node.strokes].forEach((p) => {
      if (p.variableId) out.add(p.variableId);
    });
    node.children.forEach(visit);
  };
  snapshot.variants.forEach((v) => visit(v.root));
  return [...out];
}
