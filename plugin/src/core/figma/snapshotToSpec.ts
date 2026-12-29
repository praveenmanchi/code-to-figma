// Pure: ComponentSnapshot + VariableCatalog + mode target → FigmaComponentSpec (one path for Plugin API and REST).
import type { ModeTarget } from '../../shared/messages';
import type {
  FigmaComponentSpec,
  FigmaSpecProp,
  SpecField,
  SpecState,
  SpecValue,
  ColorProfile,
  VariableCatalog,
  VariableRef,
  VariantProp,
  VariantSelection,
} from '../../shared/spec';
import type { DimensionUnit } from '../../shared/types';
import { weightFromStyle } from '../units/fontWeight';
import { findVariable, resolveVariable } from '../variables/resolve';
import { documentToSrgb } from './colorProfile';
import { opacityFromVariable } from './opacityScale';
import { collectVariableIds } from './snapshot';
import type { BoundField, ComponentSnapshot, NodeSnapshot, PaintSnapshot } from './snapshot';
import { isStateProp, mapStateValue } from './stateValues';

export { mapStateValue } from './stateValues';
export { weightFromStyle } from '../units/fontWeight';

interface StateSplit {
  readonly stateProp?: string;
  readonly variantProps: readonly VariantProp[];
}

function splitStateProp(props: readonly VariantProp[]): StateSplit {
  const stateProp = props.find((p) => isStateProp(p.name));
  if (!stateProp) return { variantProps: props };
  const leftover = stateProp.values.filter((v) => mapStateValue(v) === undefined);
  const others = props.filter((p) => p !== stateProp);
  if (leftover.length === 0) return { stateProp: stateProp.name, variantProps: others };
  const defaultValue = stateProp.defaultValue !== undefined && leftover.includes(stateProp.defaultValue) ? stateProp.defaultValue : undefined;
  const kept: VariantProp = { name: stateProp.name, values: leftover, ...(defaultValue !== undefined ? { defaultValue } : {}) };
  return { stateProp: stateProp.name, variantProps: props.map((p) => (p === stateProp ? kept : p)) };
}

function splitSelection(selection: VariantSelection, stateProp: string | undefined): { state: SpecState; variant: VariantSelection } {
  if (stateProp === undefined || selection[stateProp] === undefined) return { state: 'default', variant: selection };
  const state = mapStateValue(selection[stateProp]);
  if (state === undefined) return { state: 'default', variant: selection };
  return { state, variant: Object.fromEntries(Object.entries(selection).filter(([k]) => k !== stateProp)) };
}

interface Ctx {
  readonly catalog: VariableCatalog;
  readonly target: ModeTarget;
  readonly state: SpecState;
  readonly variant: VariantSelection;
}

interface Literal {
  readonly field: SpecField;
  readonly node: NodeSnapshot;
  readonly path: string;
  readonly literal?: SpecValue;
  readonly variableId?: string;
  /** Applied to numbers / colours read from a bound variable (e.g. paint opacity). */
  readonly alpha?: number;
  /** Colour fields: the paint's own opacity, reported on the prop when below 1 (see FigmaSpecProp.paintOpacity). */
  readonly paintOpacity?: number;
  readonly hugs?: boolean;
  readonly unit?: DimensionUnit;
}

const OPAQUE = 1;

function variableRef(catalog: VariableCatalog, id: string): VariableRef {
  const info = findVariable(catalog, id);
  return info ? { id, name: info.name, collectionId: info.collectionId } : { id, name: id, collectionId: '' };
}

function fromVariable(ctx: Ctx, l: Literal): SpecValue | undefined {
  if (l.variableId === undefined) return undefined;
  const resolved = resolveVariable(ctx.catalog, l.variableId, { modeId: ctx.target.modeId, extensionCollectionId: ctx.target.extensionCollectionId });
  const v = resolved?.value;
  if (!v) return undefined;
  if (v.type === 'color') return { type: 'color', ...documentToSrgb({ r: v.r, g: v.g, b: v.b, a: v.a * (l.alpha ?? 1) }, ctx.catalog.colorProfile) };
  if (v.type === 'number') {
    // Opacity variables hold 0–100 while specs use 0–1 (see opacityScale.ts).
    if (l.field === 'opacity') return { type: 'number', value: opacityFromVariable(v.value), unit: 'none' };
    if (l.field === 'font-weight') return { type: 'number', value: v.value, unit: 'none' };
    return { type: 'number', value: v.value, unit: l.unit ?? 'px' };
  }
  if (v.type === 'string') {
    if (l.field === 'font-weight') {
      const weight = weightFromStyle(v.value);
      return weight === undefined ? undefined : { type: 'number', value: weight, unit: 'none' };
    }
    return { type: 'string', value: v.value };
  }
  return undefined;
}

function toProp(ctx: Ctx, l: Literal): FigmaSpecProp | null {
  const value = fromVariable(ctx, l) ?? l.literal;
  if (value === undefined && l.variableId === undefined) return null;
  return {
    field: l.field,
    state: ctx.state,
    ...(Object.keys(ctx.variant).length > 0 ? { variant: ctx.variant } : {}),
    ...(value !== undefined ? { value } : {}),
    ...(l.variableId !== undefined ? { variable: variableRef(ctx.catalog, l.variableId) } : {}),
    ...(l.paintOpacity !== undefined && l.paintOpacity < OPAQUE ? { paintOpacity: l.paintOpacity } : {}),
    ...(l.hugs && l.variableId === undefined ? { hugs: true as const } : {}),
    nodePath: l.path,
    nodeId: l.node.id,
  };
}

const px = (value: number | undefined): SpecValue | undefined => (value === undefined ? undefined : { type: 'number', value, unit: 'px' });
const unitless = (value: number | undefined): SpecValue | undefined => (value === undefined ? undefined : { type: 'number', value, unit: 'none' });

function firstSolid(paints: readonly PaintSnapshot[]): PaintSnapshot | undefined {
  return paints.find((p) => p.visible && p.type === 'SOLID' && (p.color !== undefined || p.variableId !== undefined));
}

function paintLiteral(field: SpecField, node: NodeSnapshot, path: string, paint: PaintSnapshot | undefined, profile: ColorProfile | undefined): Literal | null {
  if (!paint) return null;
  const c = paint.color;
  const literal: SpecValue | undefined = c ? { type: 'color', ...documentToSrgb({ r: c.r, g: c.g, b: c.b, a: c.a * paint.opacity }, profile) } : undefined;
  return { field, node, path, literal, variableId: paint.variableId, alpha: paint.opacity, paintOpacity: paint.opacity };
}

function scalar(field: SpecField, node: NodeSnapshot, path: string, value: number | undefined, bound: BoundField): Literal | null {
  const variableId = node.boundVariables[bound];
  if (value === undefined && variableId === undefined) return null;
  const literal = field === 'opacity' ? unitless(value) : px(value);
  return { field, node, path, literal, variableId };
}

const hugging = (literal: Literal | null, sizing: string | undefined): Literal | null => (literal && sizing === 'HUG' ? { ...literal, hugs: true } : literal);

const isAutoLayout = (node: NodeSnapshot): boolean => node.layoutMode === 'HORIZONTAL' || node.layoutMode === 'VERTICAL' || node.layoutMode === 'GRID';

function rootLiterals(root: NodeSnapshot, path: string, profile: ColorProfile | undefined): Literal[] {
  const stroke = firstSolid(root.strokes);
  const auto = isAutoLayout(root);
  const list: (Literal | null)[] = [
    paintLiteral('background', root, path, firstSolid(root.fills), profile),
    paintLiteral('border-color', root, path, stroke, profile),
    stroke ? scalar('border-width', root, path, root.strokeWeight, 'strokeWeight') : null,
    scalar('radius', root, path, root.cornerRadius, 'cornerRadius'),
    hugging(scalar('height', root, path, root.height, 'height'), root.layoutSizingVertical),
    scalar('min-height', root, path, root.minHeight, 'minHeight'),
    hugging(scalar('width', root, path, root.width, 'width'), root.layoutSizingHorizontal),
    auto ? scalar('padding-x', root, path, root.paddingLeft, 'paddingLeft') : null,
    auto ? scalar('padding-y', root, path, root.paddingTop, 'paddingTop') : null,
    auto ? scalar('gap', root, path, root.itemSpacing, 'itemSpacing') : null,
    scalar('opacity', root, path, root.opacity, 'opacity'),
  ];
  return list.filter((l): l is Literal => l !== null);
}

function textLiterals(node: NodeSnapshot, path: string, profile: ColorProfile | undefined): Literal[] {
  const t = node.text ?? {};
  const b = node.boundVariables;
  const weight = t.fontWeight ?? (t.fontStyle !== undefined ? weightFromStyle(t.fontStyle) : undefined);
  const family: Literal | null =
    t.fontFamily !== undefined || b.fontFamily !== undefined
      ? { field: 'font-family', node, path, literal: t.fontFamily !== undefined ? { type: 'string', value: t.fontFamily } : undefined, variableId: b.fontFamily }
      : null;
  const weightVar = b.fontWeight ?? b.fontStyle;
  const fontWeight: Literal | null =
    weight !== undefined || weightVar !== undefined ? { field: 'font-weight', node, path, literal: unitless(weight), variableId: weightVar } : null;
  const list: (Literal | null)[] = [
    paintLiteral('foreground', node, path, firstSolid(node.fills), profile),
    family,
    scalar('font-size', node, path, t.fontSize, 'fontSize'),
    fontWeight,
    scalar('line-height', node, path, t.lineHeightPx, 'lineHeight'),
  ];
  return list.filter((l): l is Literal => l !== null);
}

/** Depth-first first visible TEXT descendant, with its layer path below the root. */
export function findFirstText(root: NodeSnapshot): { node: NodeSnapshot; names: readonly string[] } | undefined {
  for (const child of root.children) {
    if (!child.visible) continue;
    if (child.type === 'TEXT') return { node: child, names: [child.name] };
    const deeper = findFirstText(child);
    if (deeper) return { node: deeper.node, names: [child.name, ...deeper.names] };
  }
  return undefined;
}

function variantProps(ctx: Ctx, root: NodeSnapshot, rootName: string): FigmaSpecProp[] {
  const text = findFirstText(root);
  const literals = [
    ...rootLiterals(root, rootName, ctx.catalog.colorProfile),
    ...(text ? textLiterals(text.node, [rootName, ...text.names].join(' / '), ctx.catalog.colorProfile) : []),
  ];
  return literals.map((l) => toProp(ctx, l)).filter((p): p is FigmaSpecProp => p !== null);
}

/** Converts a snapshot into comparable properties resolved in the given Brand mode (+ platform extension). */
export function snapshotToSpec(snapshot: ComponentSnapshot, catalog: VariableCatalog, target: ModeTarget, note?: string): FigmaComponentSpec {
  const split = splitStateProp(snapshot.variantProps);
  const rootName = snapshot.component.setName ?? snapshot.component.name;
  const props = snapshot.variants.flatMap((v) => {
    const { state, variant } = splitSelection(v.selection, split.stateProp);
    return variantProps({ catalog, target, state, variant }, v.root, rootName);
  });
  const bound = collectVariableIds(snapshot);
  return {
    component: snapshot.component,
    variantProps: split.variantProps,
    otherProps: snapshot.otherProps,
    props,
    ...(bound.length > 0 ? { boundVariableIds: bound } : {}),
    ...(note !== undefined ? { note } : {}),
  };
}

/** Note to attach when the spec comes from REST: values are resolved by us, but REST renders use the file's default modes. */
export const REST_RENDER_NOTE = 'Rendered by the Figma REST API, which always uses the file default modes; colours in the image may not match the selected brand.';
