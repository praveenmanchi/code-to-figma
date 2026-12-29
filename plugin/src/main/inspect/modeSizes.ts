// A layer that hugs its content has another size in every mode. The component itself only shows the size of its own mode,
// so it is measured on a temporary instance in the mode that is read.
import type { ComponentSnapshot, NodeSnapshot } from '../../core/figma/snapshot';
import type { ModeTarget } from '../../shared/messages';
import { variantChildren } from './componentSnapshot';
import { applyModes, modeSettings, OFF_CANVAS } from './modes';
import type { Instance, ModeSetting } from './modes';
import { isObject } from './nodeSnapshot';
import type { Loose } from './nodeSnapshot';

const HUG = 'HUG';

function isShownIn(component: Loose, settings: readonly ModeSetting[]): boolean {
  const modes = component.resolvedVariableModes;
  return isObject(modes) && settings.every((s) => modes[s.collection.id] === s.modeId);
}

function measure(component: Loose, settings: readonly ModeSetting[]): Pick<NodeSnapshot, 'width' | 'height'> {
  const instance = (component.createInstance as () => Instance)();
  try {
    instance.x = OFF_CANVAS;
    instance.y = OFF_CANVAS;
    applyModes(instance, settings);
    return { width: instance.width as number, height: instance.height as number };
  } finally {
    instance.remove();
  }
}

function sized(root: NodeSnapshot, component: Loose, settings: readonly ModeSetting[]): NodeSnapshot {
  const [wide, tall] = [root.layoutSizingHorizontal === HUG, root.layoutSizingVertical === HUG];
  if ((!wide && !tall) || typeof component.createInstance !== 'function' || isShownIn(component, settings)) return root;
  try {
    const size = measure(component, settings);
    return { ...root, ...(wide ? { width: size.width } : {}), ...(tall ? { height: size.height } : {}) };
  } catch {
    // For example a font that is not installed: the size in the component's own mode is the best there is.
    return root;
  }
}

/** The snapshot with the sizes its hugging variants have in the modes of `target`. */
export async function withModeSizes(snapshot: ComponentSnapshot, node: Loose, target: ModeTarget): Promise<ComponentSnapshot> {
  const components = new Map([node, ...variantChildren(node)].map((c) => [c.id, c]));
  // Modes that cannot be shown are reported with the picture; the values can still be read.
  const settings = await modeSettings(target).catch((): ModeSetting[] => []);
  if (settings.length === 0) return snapshot;
  const variants = snapshot.variants.map((v) => {
    const component = components.get(v.root.id);
    return component ? { ...v, root: sized(v.root, component, settings) } : v;
  });
  return { ...snapshot, variants };
}
