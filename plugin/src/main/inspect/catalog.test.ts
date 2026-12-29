import { afterEach, describe, expect, it, vi } from 'vitest';
import { installFakeInspect } from '../testing/fakeInspect';
import { buildVariableCatalog, toVariableInfo } from './catalog';

afterEach(() => {
  vi.unstubAllGlobals();
});

const brand = { id: 'B', name: 'Brand', modes: [{ modeId: 'b0', name: 'Acme' }, { modeId: 'b1', name: 'Globex' }], variableIds: ['r', 'c'], isExtension: false };
const legacyExt = { id: 'X', name: 'Brand · Android', isExtension: true, parentVariableCollectionId: 'B', modes: [{ modeId: 'x0', name: 'Acme', parentModeId: 'b0' }, { modeId: 'x1', name: 'Globex', parentModeId: 'b1' }], variableIds: ['r', 'c'] };

function variable(id: string, type: string, values: Record<string, unknown>, inherited?: Record<string, unknown> | Error): Record<string, unknown> {
  return {
    id, name: id, variableCollectionId: 'B', resolvedType: type, valuesByMode: values,
    ...(inherited !== undefined
      ? { valuesByModeForCollectionAsync: vi.fn(async () => { if (inherited instanceof Error) throw inherited; return inherited; }) }
      : {}),
  };
}

describe('toVariableInfo', () => {
  it('maps a Plugin API variable and flags remote ones', () => {
    expect(toVariableInfo({ id: 'v', name: 'n', variableCollectionId: 'c', resolvedType: 'FLOAT', valuesByMode: { m: 2 }, scopes: ['GAP', 1], key: 'k' }, true)).toEqual({
      id: 'v', key: 'k', name: 'n', collectionId: 'c', resolvedType: 'FLOAT', scopes: ['GAP'], codeSyntax: {}, valuesByMode: { m: { type: 'number', value: 2 } }, remote: true,
    });
    expect(toVariableInfo({ id: 'v', name: 'n', variableCollectionId: 'c', resolvedType: 'FLOAT', remote: true })?.remote).toBe(true);
  });
  it('rejects malformed and unsupported variables', () => {
    expect(toVariableInfo(null)).toBeNull();
    expect(toVariableInfo({ id: 'v', name: 'n' })).toBeNull();
    expect(toVariableInfo({ id: 'v', name: 'n', variableCollectionId: 'c', resolvedType: 'TIMING' })).toBeNull();
  });
});

describe('buildVariableCatalog — extensions without variableOverrides', () => {
  it('diffs inherited values against the parent and ignores variables the API refuses', async () => {
    installFakeInspect({
      rawLocalCollections: [brand, legacyExt],
      localVariables: [
        variable('r', 'FLOAT', { b0: 8, b1: 12 }, { x0: 10, x1: 12 }),
        variable('c', 'COLOR', { b0: { r: 0, g: 0, b: 0, a: 1 } }, new Error('not in collection')),
        variable('s', 'STRING', { b0: 'a' }),
      ],
    });
    const catalog = await buildVariableCatalog();
    expect(catalog.overrides).toEqual({ X: { r: { x0: { type: 'number', value: 10 } } } });
    expect(catalog.collections.find((c) => c.id === 'X')?.overrideCount).toBe(0);
  });

  it('skips extensions with no overrides and unknown remote ids', async () => {
    installFakeInspect({ rawLocalCollections: [brand, { ...legacyExt, variableOverrides: {} }], localVariables: [variable('r', 'FLOAT', { b0: 8 })] });
    const catalog = await buildVariableCatalog(['r', 'missing']);
    expect(catalog.overrides).toEqual({});
    expect(catalog.variables.map((v) => v.id)).toEqual(['r']);
  });

  it('adds remote variables whose collection is already known without duplicating it', async () => {
    installFakeInspect({
      rawLocalCollections: [brand],
      localVariables: [],
      remoteVariables: [{ id: 'lib', name: 'lib', variableCollectionId: 'B', resolvedType: 'BOOLEAN', valuesByMode: { b0: true } }],
    });
    const catalog = await buildVariableCatalog(['lib', 'lib']);
    expect(catalog.variables).toEqual([expect.objectContaining({ id: 'lib', remote: true })]);
    expect(catalog.collections.map((c) => c.id)).toEqual(['B']);
  });
});
