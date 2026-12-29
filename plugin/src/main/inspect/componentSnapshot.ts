// Reads a local COMPONENT_SET / COMPONENT through the Plugin API into a ComponentSnapshot.
import { propertyDefinitions } from '../../core/figma/restNodes';
import { parseVariantName } from '../../core/figma/snapshot';
import type { ComponentSnapshot, VariantSnapshot } from '../../core/figma/snapshot';
import type { VariantSelection } from '../../shared/spec';
import type { FigmaComponentSummary } from '../../shared/types';
import { isObject, pluginNodeSnapshot } from './nodeSnapshot';
import type { Loose } from './nodeSnapshot';

export const NOT_A_COMPONENT_MESSAGE = 'Select a component or component set. This node is neither.';
export const NODE_NOT_FOUND_MESSAGE = 'Component not found. It may have been deleted or moved to another file.';

/** Looks up a node and checks it is a component (set). Throws a user-friendly error otherwise. */
export async function getComponentNode(nodeId: string): Promise<Loose> {
  if (typeof nodeId !== 'string' || nodeId.trim() === '') throw new Error('Choose a component first.');
  const node: unknown = await figma.getNodeByIdAsync(nodeId);
  if (!isObject(node)) throw new Error(NODE_NOT_FOUND_MESSAGE);
  if (node.type !== 'COMPONENT_SET' && node.type !== 'COMPONENT') throw new Error(NOT_A_COMPONENT_MESSAGE);
  return node;
}

/** Variant selection of a variant component (variantProperties, else parsed from its name). */
export function selectionOf(component: Loose): VariantSelection {
  const props = component.variantProperties;
  if (isObject(props)) {
    const entries = Object.entries(props).filter((e): e is [string, string] => typeof e[1] === 'string');
    if (entries.length > 0) return Object.fromEntries(entries);
  }
  return typeof component.name === 'string' ? parseVariantName(component.name) : {};
}

export function variantChildren(set: Loose): Loose[] {
  return Array.isArray(set.children) ? set.children.filter((c): c is Loose => isObject(c) && c.type === 'COMPONENT') : [];
}

function summaryOf(node: Loose): FigmaComponentSummary {
  const id = String(node.id);
  const name = typeof node.name === 'string' ? node.name : '';
  const key = typeof node.key === 'string' && node.key !== '' ? node.key : id;
  const description = typeof node.description === 'string' && node.description !== '' ? node.description : undefined;
  const parent = isObject(node.parent) ? node.parent : undefined;
  const setName = node.type === 'COMPONENT_SET' ? name : parent?.type === 'COMPONENT_SET' && typeof parent.name === 'string' ? parent.name : undefined;
  return {
    key,
    name,
    nodeId: id,
    fileKey: figma.fileKey ?? 'local',
    ...(setName !== undefined ? { setName } : {}),
    ...(description !== undefined ? { description } : {}),
  };
}

/** Plugin API throws when reading componentPropertyDefinitions on a variant; treat that as "none". */
function safeDefinitions(node: Loose): unknown {
  try {
    return node.componentPropertyDefinitions;
  } catch {
    return undefined;
  }
}

export function snapshotFromNode(node: Loose): ComponentSnapshot {
  const defs = propertyDefinitions(safeDefinitions(node));
  if (node.type === 'COMPONENT_SET') {
    const variants = variantChildren(node)
      .map((c): VariantSnapshot | null => {
        const root = pluginNodeSnapshot(c);
        return root ? { selection: selectionOf(c), root } : null;
      })
      .filter((v): v is VariantSnapshot => v !== null);
    return { component: summaryOf(node), variantProps: defs.variantProps, otherProps: defs.otherProps, variants };
  }
  const root = pluginNodeSnapshot(node);
  const inSet = isObject(node.parent) && node.parent.type === 'COMPONENT_SET';
  const selection = inSet ? selectionOf(node) : {};
  return { component: summaryOf(node), variantProps: [], otherProps: defs.otherProps, variants: root ? [{ selection, root }] : [] };
}

export async function readComponentSnapshot(nodeId: string): Promise<ComponentSnapshot> {
  return snapshotFromNode(await getComponentNode(nodeId));
}
