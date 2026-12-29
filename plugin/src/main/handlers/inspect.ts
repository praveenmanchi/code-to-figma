// Inspect handlers: variable catalog + usage, component inspection, and mode-aware rendering (Plugin API mode).
import { snapshotToSpec } from '../../core/figma/snapshotToSpec';
import { collectVariableIds } from '../../core/figma/snapshot';
import type { ModeTarget, RequestMap } from '../../shared/messages';
import { withRemoteVariables } from '../inspect/catalog';
import { createCatalogCache } from '../inspect/catalogCache';
import type { CatalogCache } from '../inspect/catalogCache';
import { getComponentNode, snapshotFromNode } from '../inspect/componentSnapshot';
import { withModeSizes } from '../inspect/modeSizes';
import { renderVariant } from '../inspect/render';
import { variableUsage } from '../inspect/usage';

type Handler<K extends keyof RequestMap> = (p: RequestMap[K]['req']) => Promise<RequestMap[K]['res']>;

export interface InspectHandlers {
  'variables:catalog': Handler<'variables:catalog'>;
  'variables:usage': Handler<'variables:usage'>;
  'figma:inspect': Handler<'figma:inspect'>;
  'figma:render': Handler<'figma:render'>;
}

/** Validates a ModeTarget coming from the UI. Both ids are empty for a file without variable collections. */
export function assertTarget(target: unknown): asserts target is ModeTarget {
  const t = target as Partial<Record<keyof ModeTarget, unknown>> | null;
  if (!t || typeof t !== 'object' || typeof t.collectionId !== 'string' || typeof t.modeId !== 'string' || (t.collectionId === '') !== (t.modeId === '')) {
    throw new Error('Choose a brand (collection and mode) to compare against.');
  }
  if (t.extensionCollectionId !== undefined && typeof t.extensionCollectionId !== 'string') {
    throw new Error('The platform extension id is invalid.');
  }
}

function inspectWith(cache: CatalogCache): Handler<'figma:inspect'> {
  return async (p) => {
    assertTarget(p?.target);
    const node = await getComponentNode(p.nodeId);
    const snapshot = await withModeSizes(snapshotFromNode(node), node, p.target);
    const catalog = await withRemoteVariables(await cache.cached(), collectVariableIds(snapshot));
    return snapshotToSpec(snapshot, catalog, p.target);
  };
}

async function render(p: RequestMap['figma:render']['req']): Promise<RequestMap['figma:render']['res']> {
  assertTarget(p?.target);
  return renderVariant(p.nodeId, p.variant, p.target);
}

/** `cache` holds the local catalog between inspects; the caller invalidates it after variable writes. */
export function createInspectHandlers(cache: CatalogCache = createCatalogCache()): InspectHandlers {
  return {
    'variables:catalog': () => cache.fresh(),
    'variables:usage': (p) => variableUsage(p?.variableIds),
    'figma:inspect': inspectWith(cache),
    'figma:render': render,
  };
}
