// clientStorage-backed key/value handlers. Keys are restricted to the plugin's own namespace.
import type { RequestMap } from '../../shared/messages';

export interface ClientStorageLike {
  getAsync(key: string): Promise<unknown>;
  setAsync(key: string, value: unknown): Promise<void>;
  deleteAsync(key: string): Promise<void>;
}

const KEY_PATTERN = /^c2f\.[A-Za-z0-9._-]{1,64}$/;

function assertKey(key: unknown): string {
  if (typeof key !== 'string' || !KEY_PATTERN.test(key)) {
    throw new Error(`Invalid storage key: ${String(key)}`);
  }
  return key;
}

export function createStorageHandlers(store: ClientStorageLike): {
  'storage:get': (p: RequestMap['storage:get']['req']) => Promise<unknown>;
  'storage:set': (p: RequestMap['storage:set']['req']) => Promise<null>;
  'storage:delete': (p: RequestMap['storage:delete']['req']) => Promise<null>;
} {
  return {
    'storage:get': async (p) => (await store.getAsync(assertKey(p.key))) ?? null,
    'storage:set': async (p) => {
      await store.setAsync(assertKey(p.key), p.value);
      return null;
    },
    'storage:delete': async (p) => {
      await store.deleteAsync(assertKey(p.key));
      return null;
    },
  };
}
