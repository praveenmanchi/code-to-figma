import { describe, expect, it } from 'vitest';
import {
  codeSyntaxPlatform, expectedType, fieldSlug, formatSpecValue, formatValue, isColorField, overrideScopeFor,
  resolvedTypeOf, scopeAllows, scopesForField, toVariableValue, valuesEqual,
} from './fields';
import { findAliasCandidate, findBindCandidate, nameSimilarity, normalizeSyntax, tokenWords } from './candidates';
import { newVariableName, uniqueName } from './naming';
import { labelsFor, missingInFigmaNote, reasonFor } from './reasons';
import { catalog, diff, iosTarget, newExtTarget, num, rgb, variable, webTarget } from './fixtures';

describe('fields', () => {
  it('classifies fields, scopes and types', () => {
    expect(isColorField('border-color')).toBe(true);
    expect(isColorField('radius')).toBe(false);
    expect(scopesForField('background')).toEqual(['FRAME_FILL', 'SHAPE_FILL']);
    expect(scopesForField('border-width')).toEqual(['STROKE_FLOAT']);
    expect(expectedType('foreground')).toBe('COLOR');
    expect(expectedType('font-family')).toBe('STRING');
    expect(expectedType('padding-x')).toBe('FLOAT');
    expect(fieldSlug('background')).toBe('bg');
    expect(fieldSlug('padding-x')).toBe('padding-x');
    expect(overrideScopeFor('foreground', iosTarget)).toBe('this-brand');
    expect(overrideScopeFor('gap', iosTarget)).toBe('all-brands');
    expect(codeSyntaxPlatform('android')).toBe('ANDROID');
    expect(codeSyntaxPlatform('web')).toBe('WEB');
  });
  it('checks variable scopes including umbrella scopes', () => {
    expect(scopeAllows(variable('a', 'a', 'c'), 'gap')).toBe(true);
    expect(scopeAllows(variable('a', 'a', 'c', { scopes: ['ALL_SCOPES'] }), 'gap')).toBe(true);
    expect(scopeAllows(variable('a', 'a', 'c', { scopes: ['ALL_FILLS'] }), 'foreground')).toBe(true);
    expect(scopeAllows(variable('a', 'a', 'c', { scopes: ['COLOR_OPACITY'] }), 'opacity')).toBe(true);
    expect(scopeAllows(variable('a', 'a', 'c', { scopes: ['CORNER_RADIUS'] }), 'gap')).toBe(false);
  });
  it('converts spec values to variable values', () => {
    expect(toVariableValue({ type: 'number', value: 16, unit: 'pt' }, 'font-size')).toEqual({ type: 'number', value: 16 });
    expect(toVariableValue({ type: 'string', value: 'Semi Bold' }, 'font-weight')).toEqual({ type: 'number', value: 600 });
    expect(toVariableValue({ type: 'string', value: ' 500 ' }, 'font-weight')).toEqual({ type: 'number', value: 500 });
    expect(toVariableValue({ type: 'string', value: 'wobbly' }, 'font-weight')).toEqual({ type: 'string', value: 'wobbly' });
    expect(toVariableValue({ type: 'string', value: 'Inter' }, 'font-family')).toEqual({ type: 'string', value: 'Inter' });
    expect(toVariableValue(rgb(1, 0, 0, 0.5), 'background')).toEqual(rgb(1, 0, 0, 0.5));
  });
  it('maps value types', () => {
    expect(resolvedTypeOf(rgb(0, 0, 0))).toBe('COLOR');
    expect(resolvedTypeOf(num(1))).toBe('FLOAT');
    expect(resolvedTypeOf({ type: 'string', value: 'x' })).toBe('STRING');
    expect(resolvedTypeOf({ type: 'boolean', value: true })).toBe('BOOLEAN');
    expect(resolvedTypeOf({ type: 'alias', id: 'x' })).toBeUndefined();
  });
  it('compares values at stored precision', () => {
    expect(valuesEqual(rgb(0.5, 0.5, 0.5), rgb(0.501, 0.5, 0.5))).toBe(true);
    expect(valuesEqual(rgb(0.5, 0.5, 0.5), rgb(0.52, 0.5, 0.5))).toBe(false);
    expect(valuesEqual(num(1), num(1.00001))).toBe(true);
    expect(valuesEqual(num(1), num(1.1))).toBe(false);
    expect(valuesEqual({ type: 'string', value: ' Inter' }, { type: 'string', value: 'inter' })).toBe(true);
    expect(valuesEqual({ type: 'boolean', value: true }, { type: 'boolean', value: true })).toBe(true);
    expect(valuesEqual({ type: 'alias', id: 'a' }, { type: 'alias', id: 'a' })).toBe(true);
    expect(valuesEqual(num(1), { type: 'string', value: '1' })).toBe(false);
  });
  it('formats values', () => {
    expect(formatValue(rgb(1, 0, 0))).toBe('#FF0000');
    expect(formatValue(rgb(1, 0, 0, 0.5))).toBe('#FF000080');
    expect(formatValue(num(1.23456))).toBe('1.23');
    expect(formatValue({ type: 'string', value: 'Inter' })).toBe('Inter');
    expect(formatValue({ type: 'boolean', value: false })).toBe('false');
    expect(formatValue({ type: 'alias', id: 'v-primary' }, () => 'brand/primary')).toBe('→ brand/primary');
    expect(formatValue({ type: 'alias', id: 'x' })).toBe('→ x');
    expect(formatSpecValue(undefined, 'gap')).toBe('—');
    expect(formatSpecValue({ type: 'number', value: 4, unit: 'dp' }, 'gap')).toBe('4');
  });
});

describe('candidates', () => {
  it('extracts meaningful token words', () => {
    expect(tokenWords('Color.brandPrimary')).toEqual(['brand', 'primary']);
    expect(tokenWords('@dimen/radius_md')).toEqual(['radius', 'md']);
    expect(tokenWords('var(--color-brand-primary)')).toEqual(['brand', 'primary']);
    expect(tokenWords('bg-brand-primary')).toEqual(['brand', 'primary']);
    expect(tokenWords('$spacing-md')).toEqual(['spacing', 'md']);
    expect(tokenWords('?attr/colorPrimary')).toEqual(['primary']);
    expect(tokenWords('Color.color')).toEqual(['color', 'color']);
    expect(tokenWords('HTTPSButton')).toEqual(['https', 'button']);
  });
  it('normalises code syntax', () => {
    expect(normalizeSyntax(' var(--Color-X) ')).toBe('--color-x');
  });
  it('scores name similarity', () => {
    expect(nameSimilarity('Color.brandPrimary', 'brand/primary')).toBe(1);
    expect(nameSimilarity('Radius.md', 'button/radius/md')).toBe(0.9);
    expect(nameSimilarity('Color.brandPrimary', 'brand/primary/pressed')).toBeCloseTo(2 / 3);
    expect(nameSimilarity('Spacing.md', 'radius/md')).toBeCloseTo(1 / 3);
    expect(nameSimilarity('', 'x')).toBe(0);
  });
  it('ignores extension collections and wrong types when binding', () => {
    const extCatalog = { ...catalog, variables: [...catalog.variables, variable('ext-var', 'gap/7', 'ios', { valuesByMode: { 'ios-acme': num(7) } })] };
    expect(findBindCandidate({ catalog: extCatalog, target: iosTarget, field: 'gap', value: num(7) })).toBeUndefined();
    expect(findBindCandidate({ catalog, target: iosTarget, field: 'gap' })).toBeUndefined();
    expect(findBindCandidate({ catalog, target: iosTarget, field: 'radius', tokenRef: '  ', value: num(12) })?.reason).toBe('value');
  });
  it('resolves values through the extension when matching', () => {
    expect(findBindCandidate({ catalog, target: iosTarget, field: 'height', value: num(48) })?.variable.id).toBe('v-height');
    expect(findBindCandidate({ catalog, target: webTarget, field: 'height', value: num(48) })).toBeUndefined();
  });
  it('finds no alias for an unmatched value', () => {
    const bound = catalog.variables.find((v) => v.id === 'v-radius');
    if (!bound) throw new Error('fixture');
    expect(findAliasCandidate(catalog, iosTarget, bound, num(999))).toBeUndefined();
  });
});

describe('naming', () => {
  it('derives platform-neutral names from component/field/state', () => {
    expect(newVariableName({ componentName: 'X', fieldSlug: 'radius', state: 'default' })).toBe('x/radius/default');
    expect(newVariableName({ componentName: 'Button', fieldSlug: 'bg', state: 'pressed' })).toBe('button/bg/pressed');
    expect(newVariableName({ componentName: 'PrimaryButton', fieldSlug: 'fg', state: 'default', variant: { size: 'Large', style: 'primary' } }))
      .toBe('primary-button/large/primary/fg/default');
    expect(newVariableName({ componentName: '***', fieldSlug: 'gap', state: 'hover' })).toBe('component/gap/hover');
  });
  it('makes names unique within the collection only', () => {
    const c = { ...catalog, variables: [...catalog.variables, variable('x', 'radius/md-2', 'brand')] };
    expect(uniqueName(c, 'brand', 'Radius/MD')).toBe('Radius/MD-3');
    expect(uniqueName(catalog, 'prim', 'radius/md')).toBe('radius/md');
  });
});

describe('reasons', () => {
  it('builds labels for existing, unnamed, new and absent extensions', () => {
    expect(labelsFor(catalog, iosTarget).extensionName).toBe('Brand · iOS');
    expect(labelsFor(catalog, { ...iosTarget, extensionCollectionId: 'gone' }).extensionName).toBe('the platform extension');
    expect(labelsFor(catalog, newExtTarget).extensionName).toBe('Brand · Android');
    expect(labelsFor(catalog, webTarget).extensionName).toBeNull();
    expect(labelsFor(catalog, webTarget).nameOf?.('v-primary')).toBe('brand/primary');
  });
  it('notes missing states and defaults', () => {
    expect(missingInFigmaNote(diff({ field: 'background', status: 'missing-in-figma', state: 'disabled' }))).toContain('add a Disabled variant');
  });
  it('falls back when an action lacks its data', () => {
    expect(reasonFor('override', { scope: 'all-brands' }, {})).toBe('Kept as is — nothing will be written');
    expect(reasonFor('alias', { scope: 'this-brand', variable: { id: 'a', name: 'a', collectionId: 'c' } }, {}, {}, 'fallback')).toBe('fallback');
    expect(reasonFor('override', { scope: 'this-brand', variable: { id: 'a', name: 'a', collectionId: 'c' } }, {})).toBe('Override a = ? (this brand)');
  });
});
