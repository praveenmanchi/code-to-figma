// Code sources and the components in them. A component is identified by name + file.
import type { CodeSourceInfo, DiscoveredComponent, Platform, PlatformIndex, SourceId } from '../../shared/types';
import type { CodeComponentRef } from '../../shared/spec';

/** A code source with its index once it has been scanned (absent while empty, scanning or failed). */
export interface MappingSource extends CodeSourceInfo {
  readonly index?: PlatformIndex;
}

/** Identity of a component inside its source (name + file, never the line). Use it as the option value of pickers. */
export function componentId(ref: Pick<CodeComponentRef, 'name' | 'file'>): string {
  return `${ref.name}@${ref.file}`;
}

export function componentRef(component: Pick<DiscoveredComponent, 'name' | 'file' | 'line'>): CodeComponentRef {
  return { name: component.name, file: component.file, line: component.line };
}

/** Every component that can be picked in a source, including several with the same normalised name; scan order. */
export function componentsOf(source: Pick<MappingSource, 'index'> | undefined): DiscoveredComponent[] {
  return [...new Map((source?.index?.components ?? []).map((c) => [componentId(c), c])).values()];
}

export function findComponent(source: Pick<MappingSource, 'index'> | undefined, ref: Pick<CodeComponentRef, 'name' | 'file'>): DiscoveredComponent | undefined {
  return source?.index?.components.find((c) => c.name === ref.name && c.file === ref.file);
}

/** Id for another source of a platform: 'web', then 'web-2', 'web-3' … (one above the highest in use). */
export function nextSourceId(sources: readonly Pick<CodeSourceInfo, 'id'>[], platform: Platform): SourceId {
  const numbers = sources.flatMap(({ id }) => {
    if (id === platform) return [1];
    const n = id.startsWith(`${platform}-`) ? Number(id.slice(platform.length + 1)) : NaN;
    return Number.isInteger(n) ? [n] : [];
  });
  return numbers.length === 0 ? platform : `${platform}-${Math.max(...numbers) + 1}`;
}
