// Which components bind which variables (fields, paints and text) across every page of the file.
import { isObject } from './nodeSnapshot';
import type { Loose } from './nodeSnapshot';

const MAX_DEPTH = 64;

/** Collects alias ids from a value that may be an alias, an array of aliases or a nested record of them. */
export function aliasIds(raw: unknown, depth = 0): string[] {
  if (depth > 4) return [];
  if (Array.isArray(raw)) return raw.flatMap((r) => aliasIds(r, depth + 1));
  if (!isObject(raw)) return [];
  if (raw.type === 'VARIABLE_ALIAS' && typeof raw.id === 'string') return [raw.id];
  return Object.values(raw).flatMap((v) => aliasIds(v, depth + 1));
}

function paintIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((p) => (isObject(p) ? aliasIds(p.boundVariables) : []));
}

/** Every variable id bound on a node or any descendant. */
export function boundIdsDeep(node: Loose, depth = 0): Set<string> {
  const own = [...aliasIds(node.boundVariables), ...paintIds(node.fills), ...paintIds(node.strokes)];
  const children = depth < MAX_DEPTH && Array.isArray(node.children) ? node.children.filter(isObject) : [];
  return children.reduce<Set<string>>((acc, c) => new Set([...acc, ...boundIdsDeep(c, depth + 1)]), new Set(own));
}

function ownerName(component: Loose): string {
  const parent = isObject(component.parent) ? component.parent : undefined;
  if (parent?.type === 'COMPONENT_SET' && typeof parent.name === 'string') return parent.name;
  return typeof component.name === 'string' ? component.name : '';
}

/** variableId → sorted unique component (set) names that bind it, for the requested ids only. */
export async function variableUsage(variableIds: readonly string[]): Promise<Record<string, string[]>> {
  if (!Array.isArray(variableIds)) throw new Error('variableIds must be a list.');
  const wanted = new Set(variableIds.filter((id): id is string => typeof id === 'string'));
  if (wanted.size === 0) return {};
  await figma.loadAllPagesAsync();
  const components = figma.root.findAllWithCriteria({ types: ['COMPONENT'] }) as unknown as Loose[];
  const byVariable = new Map<string, Set<string>>();
  components.forEach((c) => {
    const name = ownerName(c);
    boundIdsDeep(c).forEach((id) => {
      if (wanted.has(id)) byVariable.set(id, new Set([...(byVariable.get(id) ?? []), name]));
    });
  });
  return Object.fromEntries([...byVariable].map(([id, names]) => [id, [...names].sort((a, b) => a.localeCompare(b))]));
}
