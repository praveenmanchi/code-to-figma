// In-memory Bridge for UI tests: answers requests from a handler map, records calls.
import type { InitInfo, RequestMap, RequestType } from '../../shared/messages';
import type { Bridge } from '../bridge';

export type FakeHandlers = { [K in RequestType]?: (payload: RequestMap[K]['req']) => unknown };

export interface FakeBridge extends Bridge {
  calls: Array<{ type: RequestType; payload: unknown }>;
  store: Map<string, unknown>;
  emitInit(info: InitInfo): void;
}

export function createFakeBridge(handlers: FakeHandlers = {}): FakeBridge {
  const store = new Map<string, unknown>();
  const calls: FakeBridge['calls'] = [];
  const listeners = new Set<(i: InitInfo) => void>();
  const defaults: FakeHandlers = {
    'storage:get': (p) => store.get(p.key) ?? null,
    'storage:set': (p) => { store.set(p.key, p.value); return null; },
    'setup:get': () => store.get('setup') ?? null,
    'setup:set': (p) => { store.set('setup', p.value); return null; },
    'storage:delete': (p) => { store.delete(p.key); return null; },
  };
  return {
    calls,
    store,
    emitInit: (info) => listeners.forEach((l) => l(info)),
    async request(type, payload) {
      calls.push({ type, payload });
      const h = (handlers[type] ?? defaults[type]) as ((p: unknown) => unknown) | undefined;
      if (!h) throw new Error(`No fake handler for ${type}`);
      return (await h(payload)) as never;
    },
    onInit(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose() {
      listeners.clear();
    },
  };
}
