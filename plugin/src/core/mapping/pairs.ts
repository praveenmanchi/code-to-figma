// Derives the audit work: one pair per valid link of a selected mapping.
import type { ComponentMapping, ComponentPair } from '../../shared/spec';
import { issuesOfLink, resolveLinks, validateMapping } from './validate';
import type { MappingContext } from './validate';

export function pairId(mappingId: string, linkId: string): string {
  return `${mappingId}/${linkId}`;
}

/** Valid pairs of one mapping, whether it is selected or not. */
export function pairsOfMapping(mapping: ComponentMapping, ctx: MappingContext): ComponentPair[] {
  const { figma } = mapping;
  if (!figma) return [];
  const issues = validateMapping(mapping, ctx);
  return resolveLinks(mapping, ctx).flatMap(({ link, source, mode, target }) => {
    if (!source || !target || issuesOfLink(issues, link.id).length > 0) return [];
    return [{
      id: pairId(mapping.id, link.id),
      mappingId: mapping.id,
      linkId: link.id,
      sourceId: source.id,
      sourceLabel: source.label,
      component: link.component,
      platform: source.platform,
      figma,
      confidence: mapping.confidence ?? 1,
      variantMap: link.variantMap,
      target,
      ...(mode ? {} : { modeless: true as const }),
    }];
  });
}

/** Pairs to audit and write: every valid link of every selected mapping, in mapping order. */
export function pairsOf(mappings: readonly ComponentMapping[], ctx: MappingContext): ComponentPair[] {
  return mappings.filter((m) => m.selected).flatMap((m) => pairsOfMapping(m, ctx));
}
