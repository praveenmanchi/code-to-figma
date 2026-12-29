// Plugin API scene node → NodeSnapshot. Nodes are read structurally so `figma.mixed` values simply drop out.
import { restBoundVariables, restPaint } from '../../core/figma/restNodes';
import type { NodeSnapshot, PaintSnapshot, TextSnapshot } from '../../core/figma/snapshot';

export type Loose = Readonly<Record<string, unknown>>;

export const isObject = (v: unknown): v is Loose => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);
const MAX_DEPTH = 32;

/** Paints from a fills/strokes array (mixed → []). Plugin paints share the REST shape, minus colour alpha. */
export function pluginPaints(raw: unknown): PaintSnapshot[] {
  return Array.isArray(raw) ? raw.map(restPaint).filter((p): p is PaintSnapshot => p !== null) : [];
}

function lineHeightPx(raw: unknown, fontSize: number | undefined): number | undefined {
  if (!isObject(raw)) return undefined;
  const value = num(raw.value);
  if (raw.unit === 'PIXELS') return value;
  if (raw.unit === 'PERCENT' && value !== undefined && fontSize !== undefined) return (fontSize * value) / 100;
  return undefined;
}

export function pluginText(node: Loose): TextSnapshot {
  const font = isObject(node.fontName) ? node.fontName : {};
  const fontSize = num(node.fontSize);
  const entries = Object.entries({
    fontFamily: str(font.family),
    fontStyle: str(font.style),
    fontWeight: num(node.fontWeight),
    fontSize,
    lineHeightPx: lineHeightPx(node.lineHeight, fontSize),
  }).filter(([, v]) => v !== undefined);
  return Object.fromEntries(entries) as TextSnapshot;
}

function layout(node: Loose): Partial<NodeSnapshot> {
  const mode = str(node.layoutMode);
  if (mode === undefined || mode === 'NONE') return mode ? { layoutMode: mode } : {};
  return {
    layoutMode: mode,
    layoutSizingHorizontal: str(node.layoutSizingHorizontal),
    layoutSizingVertical: str(node.layoutSizingVertical),
    paddingLeft: num(node.paddingLeft),
    paddingRight: num(node.paddingRight),
    paddingTop: num(node.paddingTop),
    paddingBottom: num(node.paddingBottom),
    itemSpacing: num(node.itemSpacing),
  };
}

function childrenOf(node: Loose, depth: number): NodeSnapshot[] {
  if (depth >= MAX_DEPTH || !Array.isArray(node.children)) return [];
  return node.children.map((c) => pluginNodeSnapshot(c, depth + 1)).filter((c): c is NodeSnapshot => c !== null);
}

/** Reads one scene node and its subtree. Returns null for anything that is not a node. */
export function pluginNodeSnapshot(raw: unknown, depth = 0): NodeSnapshot | null {
  if (!isObject(raw) || typeof raw.id !== 'string' || typeof raw.type !== 'string') return null;
  const strokes = pluginPaints(raw.strokes);
  const snapshot: NodeSnapshot = {
    id: raw.id,
    name: str(raw.name) ?? '',
    type: raw.type,
    visible: raw.visible !== false,
    width: num(raw.width),
    height: num(raw.height),
    minHeight: num(raw.minHeight),
    cornerRadius: num(raw.cornerRadius) ?? num(raw.topLeftRadius),
    ...layout(raw),
    opacity: num(raw.opacity),
    fills: pluginPaints(raw.fills),
    strokes,
    strokeWeight: num(raw.strokeWeight),
    text: raw.type === 'TEXT' ? pluginText(raw) : undefined,
    boundVariables: restBoundVariables(raw.boundVariables),
    children: childrenOf(raw, depth),
  };
  return Object.fromEntries(Object.entries(snapshot).filter(([, v]) => v !== undefined)) as unknown as NodeSnapshot;
}
