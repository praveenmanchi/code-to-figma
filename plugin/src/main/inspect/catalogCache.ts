// Caches the local VariableCatalog between requests: inspecting N components must not rescan every variable N times.
// Dropped after CATALOG_TTL_MS, on an explicit catalog request, and after anything that writes variables.
import type { VariableCatalog } from '../../shared/spec';
import { buildLocalCatalog, withAliasedVariables } from './catalog';

export const CATALOG_TTL_MS = 30_000;

export interface CatalogCache {
  /** Always rebuilds (the UI asked for the catalog) and stores the result. */
  fresh(): Promise<VariableCatalog>;
  /** The stored catalog while younger than the TTL, otherwise a rebuild. */
  cached(): Promise<VariableCatalog>;
  invalidate(): void;
}

export interface CatalogCacheOptions {
  readonly build?: () => Promise<VariableCatalog>;
  readonly now?: () => number;
  readonly ttlMs?: number;
}

export function createCatalogCache(opts: CatalogCacheOptions = {}): CatalogCache {
  const build = opts.build ?? (async () => withAliasedVariables(await buildLocalCatalog()));
  const now = opts.now ?? Date.now;
  const ttl = opts.ttlMs ?? CATALOG_TTL_MS;
  let entry: { readonly at: number; readonly value: Promise<VariableCatalog> } | undefined;
  const fresh = (): Promise<VariableCatalog> => {
    const value = build();
    const stored = { at: now(), value };
    entry = stored;
    value.catch(() => {
      if (entry === stored) entry = undefined;
    });
    return value;
  };
  return {
    fresh,
    cached: () => (entry && now() - entry.at < ttl ? entry.value : fresh()),
    invalidate: () => {
      entry = undefined;
    },
  };
}

/** Runs a variable-writing action and drops the cache afterwards, whether it succeeded or not. */
export async function invalidating<T>(cache: CatalogCache, action: () => Promise<T>): Promise<T> {
  try {
    return await action();
  } finally {
    cache.invalidate();
  }
}
