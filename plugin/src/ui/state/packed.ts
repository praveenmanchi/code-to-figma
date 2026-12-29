// Compressed JSON for clientStorage. Text, because Figma counts what is stored as JSON.
import { deflateSync, inflateSync, strFromU8, strToU8 } from 'fflate';

const CHUNK = 0x8000;

function toBase64(bytes: Uint8Array): string {
  const parts = Array.from({ length: Math.ceil(bytes.length / CHUNK) }, (_, i) => String.fromCharCode(...bytes.subarray(i * CHUNK, (i + 1) * CHUNK)));
  return btoa(parts.join(''));
}

const fromBase64 = (text: string): Uint8Array => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

export const pack = (value: unknown): string => toBase64(deflateSync(strToU8(JSON.stringify(value))));

/** undefined for anything that pack() did not make, or that is damaged. */
export function unpack(stored: unknown): unknown {
  if (typeof stored !== 'string') return undefined;
  try {
    return JSON.parse(strFromU8(inflateSync(fromBase64(stored)))) as unknown;
  } catch {
    return undefined; // callers say what is missing
  }
}
