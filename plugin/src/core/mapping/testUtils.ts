// Small builders shared by the mapping tests.
import type { CollectionSummary, DiscoveredComponent, FigmaComponentSummary, Platform, PlatformIndex } from '../../shared/types';
import type { ComponentMapping } from '../../shared/spec';
import { normalizeComponentName } from '../discovery/group';
import type { MappingSource } from './sources';

export const comp = (name: string, platform: Platform, file = `${name}.x`, line = 1): DiscoveredComponent => ({
  name, key: normalizeComponentName(name), platform, stack: 'react', file, line, variantHints: [], tokenRefs: [],
});

export const indexOf = (platform: Platform, components: readonly DiscoveredComponent[]): PlatformIndex => ({
  platform, rootLabel: 'r', fileCount: 1, stacks: [], components, tokens: [], tokenFiles: [], issues: [],
});

export const source = (id: string, platform: Platform, label: string, components?: readonly DiscoveredComponent[]): MappingSource => ({
  id, platform, label, ...(components ? { index: indexOf(platform, components) } : {}),
});

export const fig = (key: string, name = key): FigmaComponentSummary => ({ key, name, nodeId: `${key}:1`, fileKey: 'F' });

export const PLATFORMS_COLLECTION: CollectionSummary = {
  id: 'plat', name: 'Platforms', isExtension: false, variableCount: 1, modes: [{ id: 'p0', name: 'iOS' }, { id: 'p1', name: 'Android' }, { id: 'p2', name: 'Web' }],
};
export const BRAND: CollectionSummary = { id: 'brand', name: 'Brand', isExtension: false, variableCount: 1, modes: [{ id: 'b0', name: 'Acme' }, { id: 'b1', name: 'Nova' }] };
export const BRAND_IOS: CollectionSummary = {
  id: 'ext', name: 'Brand · iOS', isExtension: true, parentId: 'brand', rootId: 'brand', variableCount: 0,
  modes: [{ id: 'e0', name: 'Acme', parentModeId: 'b0' }, { id: 'e1', name: 'Nova', parentModeId: 'b1' }],
};
export const NESTED: CollectionSummary = { id: 'nested', name: 'Nested', isExtension: true, parentId: 'ext', rootId: 'brand', variableCount: 0, modes: [{ id: 'n0', name: 'Acme', parentModeId: 'e0' }] };
export const COLLECTIONS = [PLATFORMS_COLLECTION, BRAND, BRAND_IOS, NESTED];

/** Freezes deeply, so a mutation of an input throws. */
export function frozen<T>(value: T): T {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(frozen);
  }
  return value;
}

export const mapping = (patch: Partial<ComponentMapping> & Pick<ComponentMapping, 'id'>): ComponentMapping => ({ name: patch.id, selected: true, links: [], ...patch });
