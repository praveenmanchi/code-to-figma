// Renders one variant of a local component in a Brand mode (+ platform extension) as a 2× PNG.
import { pickVariantSelection } from '../../core/figma/variantPick';
import type { ModeTarget } from '../../shared/messages';
import type { RenderResult, VariantSelection } from '../../shared/spec';
import { getComponentNode, selectionOf, variantChildren } from './componentSnapshot';
import { applyModes, modeSettings, OFF_CANVAS } from './modes';
import type { Instance } from './modes';
import { isObject } from './nodeSnapshot';
import type { Loose } from './nodeSnapshot';
import { boundsOf } from '../../core/figma/bounds';

/** The preview enlarges small components, so the image is sharper than the size reported for it. */
export const EXPORT_SCALE = 4;
export const RENDER_SCALE = 2;
/** Figma takes images up to 4096 px a side, which the report needs. */
const MAX_SIDE = 4096;

/** Variant component for the selection (shared picker: state values match by meaning); falls back to the set's default variant, then its first variant. */
export function pickVariant(node: Loose, wanted: VariantSelection | undefined): Loose {
  if (node.type !== 'COMPONENT_SET') return node;
  const children = variantChildren(node);
  if (children.length === 0) throw new Error('This component set has no variants to render.');
  const exact = pickVariantSelection(children, selectionOf, wanted);
  const fallback = isObject(node.defaultVariant) ? node.defaultVariant : children[0];
  return exact ?? fallback;
}

function exportScale(size: { readonly width?: unknown; readonly height?: unknown }): number {
  const side = Math.max(...[size.width, size.height].map((n) => (typeof n === 'number' ? n : 0)), 1);
  return Math.min(EXPORT_SCALE, MAX_SIDE / side);
}

/** Creates a temporary instance, exports it, and ALWAYS removes it again. */
export async function renderVariant(nodeId: string, variant: VariantSelection | undefined, target: ModeTarget): Promise<RenderResult> {
  const component = pickVariant(await getComponentNode(nodeId), variant);
  if (typeof component.createInstance !== 'function') throw new Error('This component cannot be instantiated.');
  const instance = (component.createInstance as () => Instance)();
  try {
    instance.x = OFF_CANVAS;
    instance.y = OFF_CANVAS;
    applyModes(instance, await modeSettings(target));
    const bounds = boundsOf(instance);
    const png = await instance.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: exportScale(bounds ?? (instance as Loose)) } });
    const width = Math.round((typeof instance.width === 'number' ? instance.width : 0) * RENDER_SCALE);
    const height = Math.round((typeof instance.height === 'number' ? instance.height : 0) * RENDER_SCALE);
    return { png, width, height, ...(bounds ? { bounds } : {}) };
  } finally {
    instance.remove();
  }
}
