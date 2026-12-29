// Regression tests for the last fix-check round: opacity value matching, attached italic suffix.
import { describe, expect, it } from 'vitest';
import { findAliasCandidate, findBindCandidate } from './candidates';
import { styleConventionOf, styleFromWeight } from '../units/fontWeight';
import type { CompareTarget, VariableCatalog, VariableInfo } from '../../shared/spec';

const v = (id: string, name: string, value: number, scopes: readonly string[] = ['ALL_SCOPES']): VariableInfo => ({
  id, name, collectionId: 'prim', resolvedType: 'FLOAT', scopes, codeSyntax: {}, valuesByMode: { p0: { type: 'number', value } },
} as unknown as VariableInfo);

const catalog = (vars: readonly VariableInfo[]): VariableCatalog => ({
  collections: [
    { id: 'prim', name: 'Primitives', modes: [{ id: 'p0', name: 'Default' }], defaultModeId: 'p0', isExtension: false, remote: false },
    { id: 'brand', name: 'Brand', modes: [{ id: 'm', name: 'Acme' }], defaultModeId: 'm', isExtension: false, remote: false },
  ],
  variables: vars,
  overrides: {},
} as unknown as VariableCatalog);

const target = { brandCollectionId: 'brand', brandModeId: 'm', brandModeName: 'Acme', platform: 'ios', scope: { dimensions: 'this-brand', colors: 'this-brand' } } as unknown as CompareTarget;
const twelve = { type: 'number', value: 12 } as const;

describe('opacity value matches ignore spacing/radius primitives', () => {
  it('does not bind 12 % opacity to radius/12', () => {
    const cat = catalog([v('r12', 'radius/12', 12), v('o12', 'opacity/hover', 12, ['OPACITY'])]);
    expect(findBindCandidate({ catalog: cat, target, field: 'opacity', value: twelve })?.variable.id).toBe('o12');
    expect(findBindCandidate({ catalog: catalog([v('r12', 'radius/12', 12)]), target, field: 'opacity', value: twelve })).toBeUndefined();
  });
  it('does not alias an opacity variable to radius/12, but accepts an unscoped opacity primitive', () => {
    const bound = v('b', 'opacity/disabled', 50, ['OPACITY']);
    expect(findAliasCandidate(catalog([bound, v('r12', 'radius/12', 12)]), target, bound, twelve, 'this-brand', 'opacity')).toBeUndefined();
    expect(findAliasCandidate(catalog([bound, v('o', 'opacity/12', 12)]), target, bound, twelve, 'this-brand', 'opacity')?.id).toBe('o');
  });
});

describe('attached italic suffix', () => {
  it('keeps "BoldItalic" spelling without inserting a space', () => {
    expect(styleFromWeight(600, styleConventionOf('BoldItalic'))).toBe('SemiBoldItalic');
    expect(styleFromWeight(600, styleConventionOf('Bold Italic'))).toBe('Semi Bold Italic');
    expect(styleFromWeight(700, styleConventionOf('Italic'))).toBe('Bold Italic');
  });
});
