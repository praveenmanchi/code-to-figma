// Renders one variant of a local component in a Brand mode (+ platform extension) as a 2× PNG.
import { pickVariantSelection } from '../../core/figma/variantPick';
import { extensionModeFor } from '../../core/variables/resolve';
import type { ModeTarget } from '../../shared/messages';
import type { RenderResult, VariantSelection } from '../../shared/spec';
import { toCollectionSummary } from '../handlers/library';
import type { CollectionLike } from '../handlers/library';
import { getComponentNode, selectionOf, variantChildren } from './componentSnapshot';
import { isObject } from './nodeSnapshot';
import type { Loose } from './nodeSnapshot';
import { boundsOf } from '../../core/figma/bounds';

/** The preview enlarges small components, so the image is sharper than the size reported for it. */
export const EXPORT_SCALE = 4;
export const RENDER_SCALE = 2;
/** Figma takes images up to 4096 px a side, which the report needs. */
const MAX_SIDE = 4096;
/** Far outside any realistic canvas content so the temporary instance never overlaps the user's work. */
export const OFF_CANVAS = -100_000;

/** Variant component for the selection (shared picker: state values match by meaning); falls back to the set's default variant, then its first variant. */
export function pickVariant(node: Loose, wanted: VariantSelection | undefined): Loose {
  if (node.type !== 'COMPONENT_SET') return node;
  const children = variantChildren(node);
  if (children.length === 0) throw new Error('This component set has no variants to render.');
  const exact = pickVariantSelection(children, selectionOf, wanted);
  const fallback = isObject(node.defaultVariant) ? node.defaultVariant : children[0];
  return exact ?? fallback;
}

type Instance = Loose & {
  x: number;
  y: number;
  setExplicitVariableModeForCollection(collection: unknown, modeId: string): void;
  exportAsync(settings: unknown): Promise<Uint8Array>;
  remove(): void;
};

async function applyModes(instance: Instance, target: ModeTarget): Promise<void> {
  // A file without variable collections has no modes to set.
  if (target.collectionId === '') return;
  const brand = await figma.variables.getVariableCollectionByIdAsync(target.collectionId);
  if (!brand) throw new Error('The Brand collection was not found. Refresh the library and try again.');
  instance.setExplicitVariableModeForCollection(brand, target.modeId);
  if (!target.extensionCollectionId) return;
  const ext = await figma.variables.getVariableCollectionByIdAsync(target.extensionCollectionId);
  if (!ext) throw new Error('The platform extension was not found. Refresh the library and try again.');
  const summary = toCollectionSummary(ext as unknown as CollectionLike);
  const childMode = extensionModeFor({ collections: [summary], variables: [], overrides: {} }, summary.id, target.modeId);
  if (!childMode) throw new Error(`The extension "${summary.name}" has no mode for the selected brand.`);
  instance.setExplicitVariableModeForCollection(ext, childMode);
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
    await applyModes(instance, target);
    const bounds = boundsOf(instance);
    const png = await instance.exportAsync({ format: 'PNG', constraint: { type: 'SCALE', value: exportScale(bounds ?? (instance as Loose)) } });
    const width = Math.round((typeof instance.width === 'number' ? instance.width : 0) * RENDER_SCALE);
    const height = Math.round((typeof instance.height === 'number' ? instance.height : 0) * RENDER_SCALE);
    return { png, width, height, ...(bounds ? { bounds } : {}) };
  } finally {
    instance.remove();
  }
}
