// Parses a component-index.json produced by the companion CLI (or a stored index) defensively.

import { PLATFORMS, type CodeIndex, type Platform, type PlatformIndex } from '../../shared/types';
import { platformIndex } from './codeIndexSchema';
import { oneOf, record, str, ValidationError } from './validate';

export type CodeIndexParseResult = { ok: true; index: CodeIndex } | { ok: false; error: string };

function parseJsonText(json: unknown): unknown {
  if (typeof json !== 'string') return json;
  try {
    return JSON.parse(json) as unknown;
  } catch {
    throw new ValidationError('index', 'valid JSON text');
  }
}

function platforms(value: unknown): Partial<Record<Platform, PlatformIndex>> {
  const o = record(value, 'index.platforms');
  return Object.keys(o).reduce<Partial<Record<Platform, PlatformIndex>>>((acc, key) => {
    const platform = oneOf(key, PLATFORMS, `index.platforms.${key}`);
    return { ...acc, [platform]: platformIndex(o[key], platform, `index.platforms.${key}`) };
  }, {});
}

/** Validates the shape (version 1) and returns a fresh, typed copy. Never throws. */
export function parseCodeIndex(json: unknown): CodeIndexParseResult {
  try {
    const o = record(parseJsonText(json), 'index');
    if (o.version !== 1) throw new ValidationError('index.version', '1');
    const index: CodeIndex = {
      version: 1,
      generatedAt: str(o, 'generatedAt', 'index'),
      platforms: platforms(o.platforms),
    };
    return { ok: true, index };
  } catch (err: unknown) {
    if (err instanceof ValidationError) return { ok: false, error: `Invalid code index: ${err.message}` };
    return { ok: false, error: 'Invalid code index: unexpected error while reading it' };
  }
}
