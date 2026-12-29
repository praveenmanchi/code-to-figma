// Coverage check for screen 2: how many code components have a Figma counterpart by normalised name.
import type { ComponentGroup, FigmaComponentSummary, PlatformIndex } from '../shared/types';
import { groupComponents, normalizeComponentName } from './discovery/group';

export interface CoverageResult {
  readonly pairs: number;
  readonly codeOnly: number;
  readonly figmaOnly: number;
  readonly tokenRefs: number;
  readonly matched: ReadonlyArray<{ key: string; figmaName: string }>;
  readonly unmatched: readonly string[];
}

/** Figma names like "Button/Primary" or "Button, Size=md" — the component (set) name is the first segment. */
export function figmaComponentKey(component: FigmaComponentSummary): string {
  const base = component.setName ?? component.name;
  const first = base.split(/[/,=]/)[0] ?? base;
  return normalizeComponentName(first.trim());
}

export function computeCoverage(indexes: readonly PlatformIndex[], figmaComponents: readonly FigmaComponentSummary[]): CoverageResult {
  const groups: ComponentGroup[] = groupComponents(indexes.flatMap((i) => i.components));
  const figmaByKey = new Map<string, string>();
  for (const c of figmaComponents) {
    const key = figmaComponentKey(c);
    if (key && !figmaByKey.has(key)) figmaByKey.set(key, c.setName ?? c.name);
  }
  const matched = groups.filter((g) => figmaByKey.has(g.key)).map((g) => ({ key: g.key, figmaName: figmaByKey.get(g.key) ?? '' }));
  const matchedKeys = new Set(matched.map((m) => m.key));
  const unmatched = groups.filter((g) => !matchedKeys.has(g.key)).map((g) => g.displayName);
  const tokenRefs = indexes.reduce((n, i) => n + i.components.reduce((m, c) => m + c.tokenRefs.length, 0), 0);
  return {
    pairs: matched.length,
    codeOnly: unmatched.length,
    figmaOnly: [...figmaByKey.keys()].filter((k) => !matchedKeys.has(k)).length,
    tokenRefs,
    matched,
    unmatched,
  };
}
