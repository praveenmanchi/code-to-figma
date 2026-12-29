import { describe, expect, it } from 'vitest';
import type { VariableCatalog, VariableInfo } from '../../shared/spec';
import { extensionModeFor, resolveVariable } from './resolve';

const color = (r: number) => ({ type: 'color' as const, r, g: 0, b: 0, a: 1 });
const v = (id: string, collectionId: string, valuesByMode: VariableInfo['valuesByMode']): VariableInfo => ({
  id, name: id, collectionId, resolvedType: 'COLOR', scopes: [], codeSyntax: {}, valuesByMode,
});

const catalog: VariableCatalog = {
  collections: [
    { id: 'prim', name: 'Primitives', modes: [{ id: 'p0', name: 'Default' }], variableCount: 1, isExtension: false },
    { id: 'brand', name: 'Brand', modes: [{ id: 'acme', name: 'Acme' }, { id: 'nova', name: 'Nova' }], variableCount: 3, isExtension: false },
    { id: 'ios', name: 'Brand · iOS', modes: [{ id: 'ios-acme', name: 'Acme', parentModeId: 'acme' }, { id: 'ios-nova', name: 'Nova', parentModeId: 'nova' }], variableCount: 0, isExtension: true, parentId: 'brand' },
  ],
  variables: [
    v('blue', 'prim', { p0: color(0.1) }),
    v('primary', 'brand', { acme: { type: 'alias', id: 'blue' }, nova: color(0.5) }),
    v('loopA', 'brand', { acme: { type: 'alias', id: 'loopB' } }),
    v('loopB', 'brand', { acme: { type: 'alias', id: 'loopA' } }),
  ],
  overrides: { ios: { primary: { 'ios-nova': color(0.9) } } },
};

describe('resolveVariable', () => {
  it('follows an alias into another collection', () => {
    expect(resolveVariable(catalog, 'primary', { modeId: 'acme' })).toEqual({ value: color(0.1), chain: ['primary', 'blue'], overridden: false });
  });
  it('uses the base value when there is no override for that brand', () => {
    expect(resolveVariable(catalog, 'primary', { modeId: 'nova' })?.value).toEqual(color(0.5));
    expect(resolveVariable(catalog, 'primary', { modeId: 'acme', extensionCollectionId: 'ios' })?.overridden).toBe(false);
  });
  it('lets an extension override win', () => {
    expect(resolveVariable(catalog, 'primary', { modeId: 'nova', extensionCollectionId: 'ios' })).toMatchObject({ value: color(0.9), overridden: true });
  });
  it('returns undefined for cycles and unknown ids', () => {
    expect(resolveVariable(catalog, 'loopA', { modeId: 'acme' })).toBeUndefined();
    expect(resolveVariable(catalog, 'nope', { modeId: 'acme' })).toBeUndefined();
  });
  it('maps parent modes to extension modes', () => {
    expect(extensionModeFor(catalog, 'ios', 'nova')).toBe('ios-nova');
    expect(extensionModeFor(catalog, 'ios', 'zest')).toBeUndefined();
  });
});
