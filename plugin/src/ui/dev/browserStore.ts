// Keeps what the plugin saves in this browser, so that the browser preview also remembers the setup after a reload.
import type { MockStore } from './mockMain';

export function browserStore(storage: Storage): MockStore {
  return {
    get: (key) => {
      const text = storage.getItem(key);
      return text === null ? undefined : (JSON.parse(text) as unknown);
    },
    set: (key, value) => storage.setItem(key, JSON.stringify(value)),
    delete: (key) => storage.removeItem(key),
  };
}
