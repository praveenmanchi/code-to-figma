// Pure: REST node JSON (GET /v1/files/:key/nodes → nodes[id].document) → ComponentSnapshot.
import type { VariantProp, VariantSelection } from '../../shared/spec';
import type { FigmaComponentSummary } from '../../shared/types';
import type { RestNodeJson } from './restTypes';
import { parseVariantName, stripPropertyId } from './snapshot';
import type { BoundField, ComponentSnapshot, NodeSnapshot, PaintSnapshot, TextSnapshot } from './snapshot';

type Loose = Readonly<Record<string, unknown>>;

const isObject = (v: unknown): v is Loose => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);
const MAX_DEPTH = 32;

/** Variable id from `{ type: 'VARIABLE_ALIAS', id }` or the first alias of an array (text ranges, paints). */
export function aliasId(raw: unknown): string | undefined {
  const first = Array.isArray(raw) ? raw[0] : raw;
  return isObject(first) && typeof first.id === 'string' ? first.id : undefined;
}

export function restPaint(raw: unknown): PaintSnapshot | null {
  if (!isObject(raw) || typeof raw.type !== 'string') return null;
  const c = isObject(raw.color) ? raw.color : undefined;
  const r = num(c?.r);
  const g = num(c?.g);
  const b = num(c?.b);
  const color = r !== undefined && g !== undefined && b !== undefined ? { r, g, b, a: num(c?.a) ?? 1 } : undefined;
  const variableId = isObject(raw.boundVariables) ? aliasId(raw.boundVariables.color) : undefined;
  return {
    type: raw.type,
    ...(color ? { color } : {}),
    opacity: num(raw.opacity) ?? 1,
    visible: raw.visible !== false,
    ...(variableId !== undefined ? { variableId } : {}),
  };
}

const paints = (raw: unknown): PaintSnapshot[] =>
  Array.isArray(raw) ? raw.map(restPaint).filter((p): p is PaintSnapshot => p !== null) : [];

const DIRECT_FIELDS: readonly BoundField[] = [
  'width', 'height', 'minHeight', 'paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom', 'itemSpacing', 'opacity',
  'strokeWeight', 'fontFamily', 'fontStyle', 'fontWeight', 'fontSize', 'lineHeight',
];

function radiusVariable(b: Loose): string | undefined {
  const corners = isObject(b.rectangleCornerRadii) ? b.rectangleCornerRadii : {};
  return aliasId(b.cornerRadius) ?? aliasId(b.topLeftRadius) ?? aliasId(corners.RECTANGLE_TOP_LEFT_CORNER_RADIUS);
}

/** REST boundVariables → field → id (handles `size.x/y`, `rectangleCornerRadii`, and arrays for text). */
export function restBoundVariables(raw: unknown): Partial<Record<BoundField, string>> {
  if (!isObject(raw)) return {};
  const size = isObject(raw.size) ? raw.size : {};
  const pairs: (readonly [BoundField, string | undefined])[] = [
    ...DIRECT_FIELDS.map((f) => [f, aliasId(raw[f])] as const),
    ['width', aliasId(raw.width) ?? aliasId(size.x)],
    ['height', aliasId(raw.height) ?? aliasId(size.y)],
    ['cornerRadius', radiusVariable(raw)],
  ];
  return Object.fromEntries(pairs.filter((p): p is readonly [BoundField, string] => p[1] !== undefined));
}

function lineHeight(style: Loose): number | undefined {
  if (style.lineHeightUnit === 'INTRINSIC_%') return undefined;
  const px = num(style.lineHeightPx);
  if (px !== undefined) return px;
  const pct = num(style.lineHeightPercentFontSize);
  const size = num(style.fontSize);
  return pct !== undefined && size !== undefined ? (size * pct) / 100 : undefined;
}

export function restText(raw: unknown): TextSnapshot {
  if (!isObject(raw)) return {};
  const entries = Object.entries({
    fontFamily: str(raw.fontFamily),
    fontStyle: str(raw.fontStyle),
    fontWeight: num(raw.fontWeight),
    fontSize: num(raw.fontSize),
    lineHeightPx: lineHeight(raw),
  }).filter(([, v]) => v !== undefined);
  return Object.fromEntries(entries) as TextSnapshot;
}

function sizeOf(raw: Loose): { width?: number; height?: number } {
  const box = isObject(raw.size) ? { width: num(raw.size.x), height: num(raw.size.y) } : isObject(raw.absoluteBoundingBox)
    ? { width: num(raw.absoluteBoundingBox.width), height: num(raw.absoluteBoundingBox.height) }
    : {};
  return box;
}

function layoutFields(raw: Loose): Partial<NodeSnapshot> {
  const mode = str(raw.layoutMode);
  if (mode === undefined || mode === 'NONE') return mode ? { layoutMode: mode } : {};
  return {
    layoutMode: mode,
    layoutSizingHorizontal: str(raw.layoutSizingHorizontal),
    layoutSizingVertical: str(raw.layoutSizingVertical),
    paddingLeft: num(raw.paddingLeft) ?? 0,
    paddingRight: num(raw.paddingRight) ?? 0,
    paddingTop: num(raw.paddingTop) ?? 0,
    paddingBottom: num(raw.paddingBottom) ?? 0,
    itemSpacing: num(raw.itemSpacing) ?? 0,
  };
}

function cornerRadius(raw: Loose): number | undefined {
  const radii = Array.isArray(raw.rectangleCornerRadii) ? num(raw.rectangleCornerRadii[0]) : undefined;
  return num(raw.cornerRadius) ?? radii;
}

function withoutUndefined<T extends object>(obj: T): T {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as T;
}

/** Converts one REST node (and its subtree) to a NodeSnapshot. Returns null for malformed nodes. */
export function restNodeSnapshot(raw: unknown, depth = 0): NodeSnapshot | null {
  if (!isObject(raw) || typeof raw.id !== 'string' || typeof raw.type !== 'string') return null;
  const strokes = paints(raw.strokes);
  const children = depth >= MAX_DEPTH || !Array.isArray(raw.children)
    ? []
    : raw.children.map((c) => restNodeSnapshot(c, depth + 1)).filter((c): c is NodeSnapshot => c !== null);
  return withoutUndefined<NodeSnapshot>({
    id: raw.id,
    name: str(raw.name) ?? '',
    type: raw.type,
    visible: raw.visible !== false,
    ...sizeOf(raw),
    minHeight: num(raw.minHeight),
    cornerRadius: cornerRadius(raw),
    ...layoutFields(raw),
    opacity: num(raw.opacity) ?? 1,
    fills: paints(raw.fills),
    strokes,
    strokeWeight: strokes.length > 0 ? num(raw.strokeWeight) ?? 1 : num(raw.strokeWeight),
    text: raw.type === 'TEXT' ? restText(raw.style) : undefined,
    boundVariables: restBoundVariables(raw.boundVariables),
    children,
  });
}

interface PropertyDefs {
  readonly variantProps: VariantProp[];
  readonly otherProps: string[];
}

/** Splits `componentPropertyDefinitions` into variant props (with options + default) and other property names. */
export function propertyDefinitions(raw: unknown): PropertyDefs {
  if (!isObject(raw)) return { variantProps: [], otherProps: [] };
  const defs = Object.entries(raw).filter((e): e is [string, Loose] => isObject(e[1]));
  const variantProps = defs
    .filter(([, d]) => d.type === 'VARIANT')
    .map(([name, d]): VariantProp => {
      const values = Array.isArray(d.variantOptions) ? d.variantOptions.filter((v): v is string => typeof v === 'string') : [];
      const defaultValue = str(d.defaultValue);
      return { name, values, ...(defaultValue !== undefined ? { defaultValue } : {}) };
    });
  const otherProps = defs.filter(([, d]) => d.type !== 'VARIANT').map(([name]) => stripPropertyId(name));
  return { variantProps, otherProps };
}

/** Fills variant values from the children when the definitions do not list them. */
function completeVariantProps(defs: readonly VariantProp[], selections: readonly VariantSelection[]): VariantProp[] {
  if (defs.length > 0) return [...defs];
  const names = [...new Set(selections.flatMap((s) => Object.keys(s)))];
  return names.map((name) => ({ name, values: [...new Set(selections.map((s) => s[name]).filter((v): v is string => v !== undefined))] }));
}

/** COMPONENT_SET → one variant per COMPONENT child; COMPONENT → a single variant with an empty selection. */
export function restNodeToSnapshot(document: RestNodeJson, summary: FigmaComponentSummary): ComponentSnapshot {
  const defs = propertyDefinitions(document.componentPropertyDefinitions);
  if (document.type === 'COMPONENT_SET') {
    const children = Array.isArray(document.children) ? document.children.filter((c): c is Loose => isObject(c) && c.type === 'COMPONENT') : [];
    const variants = children
      .map((c) => ({ raw: c, root: restNodeSnapshot(c) }))
      .filter((v): v is { raw: Loose; root: NodeSnapshot } => v.root !== null)
      .map((v) => ({ selection: parseVariantName(str(v.raw.name) ?? ''), root: v.root }));
    return { component: summary, variantProps: completeVariantProps(defs.variantProps, variants.map((v) => v.selection)), otherProps: defs.otherProps, variants };
  }
  if (document.type !== 'COMPONENT') throw new Error(`Expected a component or component set, got ${String(document.type)}.`);
  const root = restNodeSnapshot(document);
  return { component: summary, variantProps: [], otherProps: defs.otherProps, variants: root ? [{ selection: {}, root }] : [] };
}
