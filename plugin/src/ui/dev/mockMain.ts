// Dev-only stand-in for the Figma main thread, used when the UI runs standalone in a browser (vite dev).
// Components come from a MockScene through the real snapshotToSpec; updates only change the scene's catalog in memory.
import type { Bridge } from '../bridge';
import type { RequestMap, RequestType } from '../../shared/messages';
import type { ApplyResult, ChangeSet, VariableCatalog } from '../../shared/spec';
import type { CollectionSummary, DiagnosticResult, LocalLibrarySummary } from '../../shared/types';
import { renderSpec, specBox } from '../lib/specRender';
import { applyToCatalog, extensionOf } from './applyToCatalog';
import { bindingsOf } from './mockBindings';
import type { MockBinding } from './mockBindings';
import { branchHandlers } from './mockBranches';
import { MOCK_USAGE } from './mockCatalog';
import { MOCK_FILE_KEY, MOCK_SCENE, mockInspect, mockRenderProps } from './mockScene';
import type { MockScene } from './mockScene';

const LATENCY_MS = 150;

export type MockHandlers = { [K in RequestType]: (p: RequestMap[K]['req']) => RequestMap[K]['res'] | Promise<RequestMap[K]['res']> };

/** What the mock keeps: in memory, or in the browser for `npx vite`. */
export interface MockStore {
  get(key: string): unknown;
  set(key: string, value: unknown): unknown;
  delete(key: string): unknown;
}

const SETUP_KEY = 'c2f.file.mock';

interface MockState {
  catalog: VariableCatalog;
  /** Layer bindings added by applied change sets. */
  bindings: readonly MockBinding[];
  readonly store: MockStore;
  readonly scene: MockScene;
}

function summaryOf({ catalog, scene }: MockState): LocalLibrarySummary {
  const { components, fileName } = scene;
  const sets = components.filter((c) => c.setName !== undefined).length;
  return { fileName, fileKey: MOCK_FILE_KEY, componentCount: components.length - sets, componentSetCount: sets, collections: catalog.collections, components };
}

function createExtension(s: MockState, p: { parentCollectionId: string; name: string }): CollectionSummary {
  const parent = s.catalog.collections.find((c) => c.id === p.parentCollectionId);
  const id = `VariableCollectionId:8:${s.catalog.collections.length}`;
  const ext = extensionOf(parent, id, p.name, p.parentCollectionId);
  s.catalog = { ...s.catalog, collections: [...s.catalog.collections, ext] };
  return ext;
}

function storageHandlers(s: MockState): Pick<MockHandlers, 'storage:get' | 'storage:set' | 'storage:delete' | 'setup:get' | 'setup:set'> {
  return {
    'setup:get': () => s.store.get(SETUP_KEY) ?? null,
    'setup:set': (p) => { s.store.set(SETUP_KEY, p.value); return null; },
    'storage:get': (p) => s.store.get(p.key) ?? null,
    'storage:set': (p) => { s.store.set(p.key, p.value); return null; },
    'storage:delete': (p) => { s.store.delete(p.key); return null; },
  };
}

function apply(s: MockState, changeSet: ChangeSet): ApplyResult {
  const out = applyToCatalog(s.catalog, changeSet);
  s.catalog = out.catalog;
  s.bindings = [...s.bindings, ...bindingsOf(changeSet, out.result)];
  return out.result;
}

function workflowHandlers(s: MockState): Pick<MockHandlers, 'variables:catalog' | 'variables:usage' | 'figma:inspect' | 'figma:render' | 'changeset:apply' | 'report:place'> {
  return {
    'variables:catalog': () => s.catalog,
    'variables:usage': (p) => Object.fromEntries(p.variableIds.map((id) => [id, [...(MOCK_USAGE[id] ?? ['Button'])]])),
    'figma:inspect': (p) => mockInspect(p.nodeId, p.target, s.catalog, s.bindings, s.scene.snapshots),
    'figma:render': async (p) => {
      const { props, state, label } = mockRenderProps(p.nodeId, p.variant, p.target, s.catalog, s.bindings, s.scene.snapshots);
      const box = specBox(props, state, { label });
      return { png: (await renderSpec(box, 4)).png, width: box.width * 2, height: box.height * 2 };
    },
    'changeset:apply': (p) => apply(s, p.changeSet),
    'report:place': (p) => ({ pageId: p.options.pageId ?? '99:1', frameIds: [...(p.frames ?? []), ...p.items].map((_, i) => `99:${i + 2}`), simulated: true }),
  };
}

export function createMockHandlers(initial?: VariableCatalog, scene: MockScene = MOCK_SCENE, store: MockStore = new Map()): MockHandlers {
  const s: MockState = { catalog: initial ?? scene.catalog, bindings: [], store, scene };
  return {
    ...storageHandlers(s),
    ...workflowHandlers(s),
    ...branchHandlers((changeSet) => apply(s, changeSet)),
    'library:local-summary': () => summaryOf(s),
    'library:create-extension': (p) => createExtension(s, p),
    'diagnostics:run': (): DiagnosticResult[] => [{ id: 'main', label: 'Main thread', status: 'skip', detail: 'Dev mock — run inside Figma for real results' }],
    'ui:resize': (p) => p,
  };
}

export function createMockBridge(latencyMs = LATENCY_MS, scene: MockScene = MOCK_SCENE, store?: MockStore): Bridge {
  const handlers = createMockHandlers(undefined, scene, store);
  return {
    async request(type, payload) {
      await new Promise((r) => setTimeout(r, latencyMs));
      const handler = handlers[type] as (p: typeof payload) => unknown;
      return (await handler(payload)) as never;
    },
    onInit(listener) {
      listener({ fileName: `${scene.fileName} (dev mock)`, fileKey: MOCK_FILE_KEY, editorType: 'figma' });
      return () => undefined;
    },
    dispose() {},
  };
}
