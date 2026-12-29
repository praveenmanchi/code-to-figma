// The sample Button as the Variables screen sees it: sample code scanned for real, compared with the sample library (tests only).
import { buildPlatformIndexAsync } from '../../core/indexer';
import type { VariableCatalog } from '../../shared/spec';
import { DEMO_CATALOG } from '../dev/demoCatalog';
import { sampleFolders } from '../dev/demoCode';
import { DEMO_SCENE } from '../dev/demoScene';
import { mockInspect } from '../dev/mockScene';
import { fromFileInput } from '../lib/intakeSources';
import { initialState, reducer } from '../state/reducer';
import type { Action, AppState } from '../state/reducer';
import { codeComponent, pairsFor } from '../workflow/selectors';
import { modeTargetOf } from '../workflow/target';
import type { ColumnInput, ViewInput } from '../workflow/variables/rows';

export const DEMO_PLATFORM = DEMO_CATALOG.collections[1];

async function scannedSources(): Promise<Action[]> {
  const actions = await Promise.all(sampleFolders().map(async (f): Promise<Action[]> => {
    const id = f.label ? 'web-2' : f.platform;
    const read = await fromFileInput(f.files);
    const index = await buildPlatformIndexAsync(f.platform, read.files, read.rootLabel, () => undefined);
    return [
      ...(f.label ? [{ type: 'source-add', source: { id, platform: f.platform, label: f.label } } as const] : []),
      { type: 'source', id, state: { status: 'ready', index } },
    ];
  }));
  return actions.flat();
}

/** All four sample folders scanned, one mode each. */
export async function demoState(): Promise<AppState> {
  const { modes, id: collectionId } = DEMO_PLATFORM;
  const ids = ['ios', 'android', 'web', 'web-2'];
  const actions: Action[] = [
    ...(await scannedSources()),
    { type: 'local', summary: { fileName: DEMO_SCENE.fileName, componentCount: 6, componentSetCount: 0, collections: DEMO_CATALOG.collections, components: DEMO_SCENE.components } },
    { type: 'mode-collection', collectionId, sourceModes: Object.fromEntries(ids.map((id, i) => [id, { kind: 'existing', collectionId, modeId: modes[i].id }])) },
  ];
  const state = actions.reduce(reducer, initialState);
  return reducer(state, { type: 'mapping-select', ids: state.mappings.map((m) => m.id), selected: true });
}

export async function demoInput(name = 'Button', catalog: VariableCatalog = DEMO_CATALOG): Promise<ViewInput> {
  const state = await demoState();
  const mapping = state.mappings.find((m) => m.name === name);
  const columns = pairsFor(state, catalog.collections).filter((p) => p.mappingId === mapping?.id).map((pair): ColumnInput => {
    const component = codeComponent(state, pair);
    return { pair, spec: mockInspect(pair.figma.nodeId, modeTargetOf(pair.target), catalog, [], DEMO_SCENE.snapshots), ...(component ? { component } : {}) };
  });
  return { name, columns, catalog, edits: {} };
}
