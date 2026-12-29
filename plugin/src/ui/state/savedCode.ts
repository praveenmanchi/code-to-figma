// The copy of a code folder that is kept on this device. A plugin cannot open a folder again by itself, so without the copy
// every folder would have to be chosen each time.
import type { SourceFile, SourceId } from '../../shared/types';
import type { Bridge } from '../bridge';
import type { PickedFiles, SourceReader } from './model';
import { pack, unpack } from './packed';

const VERSION = 1;
/** A copy can be some megabytes. */
export const CODE_TIMEOUT_MS = 60_000;

export const codeKey = (id: SourceId): string => `c2f.code.${id}`;

export const packCode = ({ files, skipped, rootLabel }: PickedFiles): string => pack({ version: VERSION, rootLabel, skipped, files: files.map((f) => [f.path, f.content]) });

const isEntry = (e: unknown): e is [string, string] => Array.isArray(e) && typeof e[0] === 'string' && typeof e[1] === 'string';

/** undefined when it is not a copy this version can read. */
export function unpackCode(stored: unknown): PickedFiles | undefined {
  const data = unpack(stored) as { version?: unknown; rootLabel?: unknown; skipped?: unknown; files?: unknown } | null | undefined;
  if (data?.version !== VERSION || typeof data.rootLabel !== 'string' || !Array.isArray(data.files) || !data.files.every(isEntry)) return undefined;
  const files = data.files.map(([path, content]): SourceFile => ({ path, content }));
  return { files, rootLabel: data.rootLabel, skipped: typeof data.skipped === 'number' ? data.skipped : 0 };
}

export function savedReader(bridge: Bridge, id: SourceId, label: string): SourceReader {
  return async () => {
    const code = unpackCode(await bridge.request('storage:get', { key: codeKey(id) }, CODE_TIMEOUT_MS));
    if (!code) throw new Error(`The plugin has no copy of “${label}”. Choose the folder again in Settings.`);
    return code;
  };
}
