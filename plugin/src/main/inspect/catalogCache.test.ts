import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VariableCatalog } from '../../shared/spec';
import { installFakeInspect } from '../testing/fakeInspect';
import { BRAND_ID, buttonScene, LIB_ID, MODE_A, VAR_REMOTE, variablesSetup } from '../testing/inspectScene';
import { createInspectHandlers } from '../handlers/inspect';
import { buildLocalCatalog, buildVariableCatalog, withAliasedVariables } from './catalog';
import { CATALOG_TTL_MS, createCatalogCache, invalidating } from './catalogCache';

afterEach(() => {
  vi.unstubAllGlobals();
});

const EMPTY: VariableCatalog = { collections: [], variables: [], overrides: {} };

describe('createCatalogCache (finding 39)', () => {
  it('reuses the catalog until the TTL passes or it is invalidated', async () => {
    let t = 0;
    const build = vi.fn(async () => EMPTY);
    const cache = createCatalogCache({ build, now: () => t });
    await cache.cached();
    await cache.cached();
    expect(build).toHaveBeenCalledTimes(1);
    t = CATALOG_TTL_MS;
    await cache.cached();
    expect(build).toHaveBeenCalledTimes(2);
    cache.invalidate();
    await cache.cached();
    expect(build).toHaveBeenCalledTimes(3);
    await cache.fresh();
    expect(build).toHaveBeenCalledTimes(4);
  });
  it('forgets a failed build', async () => {
    const build = vi.fn().mockRejectedValueOnce(new Error('boom')).mockResolvedValue(EMPTY);
    const cache = createCatalogCache({ build, now: () => 0 });
    await expect(cache.cached()).rejects.toThrow('boom');
    await expect(cache.cached()).resolves.toBe(EMPTY);
  });
  it('invalidating() drops the cache after the action, even when it fails', async () => {
    const build = vi.fn(async () => EMPTY);
    const cache = createCatalogCache({ build, now: () => 0 });
    await cache.cached();
    await expect(invalidating(cache, async () => { throw new Error('apply failed'); })).rejects.toThrow('apply failed');
    await cache.cached();
    expect(build).toHaveBeenCalledTimes(2);
  });
});

describe('figma:inspect uses the cached local catalog (finding 39)', () => {
  it('scans local variables once for several inspects', async () => {
    const { set, standalone, frame } = buttonScene();
    const { collections, opts } = variablesSetup();
    const fake = installFakeInspect({ fileKey: 'FILE', collections, scene: [set, standalone, frame], ...opts });
    const handlers = createInspectHandlers(createCatalogCache({ now: () => 0 }));
    const target = { collectionId: BRAND_ID, modeId: MODE_A };
    await handlers['figma:inspect']({ nodeId: '10:0', target });
    await handlers['figma:inspect']({ nodeId: '20:0', target });
    const getLocal = (fake.variables as unknown as { getLocalVariablesAsync: ReturnType<typeof vi.fn> }).getLocalVariablesAsync;
    expect(getLocal).toHaveBeenCalledTimes(1);
    await handlers['variables:catalog']({});
    expect(getLocal).toHaveBeenCalledTimes(2);
  });
});

describe('buildVariableCatalog — colour profile (finding 5)', () => {
  it('carries figma.root.documentColorProfile', async () => {
    const { collections, opts } = variablesSetup();
    installFakeInspect({ collections, ...opts, colorProfile: 'DISPLAY_P3' });
    expect((await buildVariableCatalog()).colorProfile).toBe('DISPLAY_P3');
  });
});

describe('withAliasedVariables', () => {
  it('adds the library variables that local values point at, with their collection', async () => {
    const { collections, opts } = variablesSetup();
    installFakeInspect({ fileKey: 'FILE', collections, scene: [], ...opts });
    const local = await buildLocalCatalog();
    expect(await withAliasedVariables(local)).toBe(local);
    const [first, ...rest] = local.variables;
    const pointing = { ...local, variables: [{ ...first, valuesByMode: { [MODE_A]: { type: 'alias', id: VAR_REMOTE } as const } }, ...rest] };
    const full = await withAliasedVariables(pointing);
    expect(full.variables.find((v) => v.id === VAR_REMOTE)).toMatchObject({ name: 'size/height', remote: true });
    expect(full.collections.find((c) => c.id === LIB_ID)).toMatchObject({ remote: true });
  });

  it('still loads the local variables when a library cannot be read', async () => {
    const { collections, opts } = variablesSetup();
    installFakeInspect({ fileKey: 'FILE', collections, scene: [], ...opts });
    const local = await buildLocalCatalog();
    vi.spyOn(figma.variables, 'getVariableByIdAsync').mockRejectedValue(new Error('No access'));
    const pointing = { ...local, variables: local.variables.map((v) => ({ ...v, valuesByMode: { [MODE_A]: { type: 'alias', id: VAR_REMOTE } as const } })) };
    expect(await withAliasedVariables(pointing)).toBe(pointing);
  });
});
