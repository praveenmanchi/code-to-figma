// Where an exported picture of a node lies, compared with the node itself (pure; Plugin API nodes and REST nodes alike).
import type { RenderBounds } from '../../shared/spec';

export interface Area { readonly x: number; readonly y: number; readonly width: number; readonly height: number }

const isArea = (v: unknown): v is Area => {
  const a = v as Partial<Area> | null | undefined;
  return typeof a === 'object' && a !== null && [a.x, a.y, a.width, a.height].every((n) => typeof n === 'number');
};
const SAME = 0.01;

/** The node itself, without what is drawn outside of it. */
export const boxOf = (node: Readonly<Record<string, unknown>>): Area | undefined => (isArea(node.absoluteBoundingBox) ? node.absoluteBoundingBox : undefined);

/** An export covers what is drawn, e.g. with the shadow: where that is, unless it is the component itself. */
export function boundsOf(node: Readonly<Record<string, unknown>>): RenderBounds | undefined {
  const box = boxOf(node);
  const drawn = node.absoluteRenderBounds;
  if (!box || !isArea(drawn)) return undefined;
  const bounds = { left: drawn.x - box.x, top: drawn.y - box.y, width: drawn.width, height: drawn.height };
  const same = [bounds.left, bounds.top, bounds.width - box.width, bounds.height - box.height].every((n) => Math.abs(n) < SAME);
  return same ? undefined : bounds;
}
