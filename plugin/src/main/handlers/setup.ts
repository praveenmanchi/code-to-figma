// What the user set up for the open Figma file (modes, linked components, unsaved values), kept on this device.
import type { RequestMap } from '../../shared/messages';
import type { ClientStorageLike } from './storage';

const LIST_KEY = 'c2f.files';
const setupKey = (id: string): string => `c2f.file.${id}`;
/** Files whose setup is kept. The one changed longest ago goes first, but not while others have no unsaved values. All storage of the plugin shares 5 MB. */
export const MAX_FILES = 20;

interface KnownFile {
  readonly id: string;
  readonly unsaved: boolean;
}

const isKnownFile = (v: unknown): v is KnownFile => typeof v === 'object' && v !== null && 'id' in v && typeof v.id === 'string' && 'unsaved' in v && typeof v.unsaved === 'boolean';

export interface OpenFile {
  readonly key?: string;
  readonly name: string;
}

/** FNV-1a. */
function hash(text: string): string {
  return [...text].reduce((h, c) => Math.imul(h ^ (c.codePointAt(0) ?? 0), 0x01000193) >>> 0, 0x811c9dc5).toString(36);
}

/** Figma only tells some plugins the key of a file; then its name has to do. */
export const fileId = ({ key, name }: OpenFile): string => (key ? key.replace(/[^A-Za-z0-9_-]/g, '') : `name-${hash(name)}`);

export function createSetupHandlers(store: ClientStorageLike, openFile: () => OpenFile): {
  'setup:get': () => Promise<unknown>;
  'setup:set': (p: RequestMap['setup:set']['req']) => Promise<null>;
} {
  const files = async (): Promise<KnownFile[]> => {
    const list = await store.getAsync(LIST_KEY);
    return Array.isArray(list) ? list.filter(isKnownFile) : [];
  };
  return {
    'setup:get': async () => (await store.getAsync(setupKey(fileId(openFile())))) ?? null,
    'setup:set': async ({ value, unsaved = false }) => {
      const id = fileId(openFile());
      const known = await files();
      if (known[0]?.id !== id || known[0].unsaved !== unsaved) {
        const others = known.filter((k) => k.id !== id);
        const old = others.length < MAX_FILES ? undefined : [...others].reverse().find((k) => !k.unsaved) ?? others[others.length - 1];
        if (old) await store.deleteAsync(setupKey(old.id));
        await store.setAsync(LIST_KEY, [{ id, unsaved }, ...others.filter((k) => k !== old)]);
      }
      await store.setAsync(setupKey(id), value);
      return null;
    },
  };
}
