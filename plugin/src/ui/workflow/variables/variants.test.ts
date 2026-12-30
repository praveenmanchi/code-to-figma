// The code variant that belongs to a Figma variant, also when the code lacks the default of Figma.
import { describe, expect, it } from 'vitest';
import type { VariantMapping, VariantProp } from '../../../shared/spec';
import { codeVariantFor } from './variants';

const mapping = (codeProp: string, figmaProp: string | undefined, valueMap: Readonly<Record<string, string>>, codeValues = Object.keys(valueMap)): VariantMapping => ({
  codeProp, codeValues, valueMap, status: 'partial', ...(figmaProp ? { figmaProp } : {}),
});
const prop = (name: string, values: readonly string[], defaultValue?: string): VariantProp => ({ name, values, ...(defaultValue ? { defaultValue } : {}) });
const DEFAULTS = { Style: 'Primary' };

describe('codeVariantFor', () => {
  it('reports the default of Figma when the code maps the property but has no such value', () => {
    const found = codeVariantFor({ Style: 'Primary' }, [mapping('style', 'Style', { secondary: 'Secondary' })], [prop('style', ['secondary', 'ghost'], 'secondary')], DEFAULTS);
    expect(found.missing).toEqual(['Primary']);
    expect(found.selection).toEqual({ style: 'secondary' });
    expect(found.nearest).toEqual({ Style: 'Secondary' });
  });
  it('never gives a missing default as the nearest one', () => {
    const map = [mapping('style', 'Style', { secondary: 'Secondary' }, ['ghost', 'secondary'])];
    const props = [prop('style', ['ghost', 'secondary'])];
    expect(codeVariantFor({ Style: 'Tertiary' }, map, props, DEFAULTS).nearest).toEqual({ Style: 'Secondary' });
  });
  it('compares the default with the default when the code only names it differently', () => {
    const map = [mapping('style', 'Style', {}, ['brand', 'neutral'])];
    const props = [prop('style', ['brand', 'neutral'], 'brand')];
    expect(codeVariantFor({ Style: 'Primary' }, map, props, DEFAULTS)).toMatchObject({ missing: [], selection: { style: 'brand' } });
    expect(codeVariantFor({ Style: 'Secondary' }, map, props, DEFAULTS)).toMatchObject({ missing: ['Secondary'], nearest: { Style: 'Primary' }, unmatched: ['style'] });
    expect(codeVariantFor({ Style: 'Primary' }, [mapping('style', 'Style', { secondary: 'Secondary' }, ['cta', 'secondary'])], [prop('style', ['cta', 'secondary'], 'cta')], DEFAULTS).missing).toEqual([]);
  });
  it('goes back to the default when the code has that one', () => {
    const found = codeVariantFor({ Style: 'Secondary' }, [mapping('style', 'Style', { primary: 'Primary' })], [prop('style', ['primary'])], DEFAULTS);
    expect(found).toMatchObject({ missing: ['Secondary'], nearest: { Style: 'Primary' } });
  });
  it('compares the default of a property that the code does not have', () => {
    expect(codeVariantFor({ Style: 'Primary' }, [], [], DEFAULTS).missing).toEqual([]);
    expect(codeVariantFor({ Style: 'Primary' }, [mapping('tone', undefined, {}, ['a'])], [prop('tone', ['a'])], DEFAULTS).missing).toEqual([]);
    expect(codeVariantFor({ Style: 'Secondary' }, [], [], DEFAULTS)).toMatchObject({ missing: ['Secondary'], nearest: { Style: 'Primary' } });
  });
  it('takes a code value called "default", or an unmatched yes or no, for the default of Figma', () => {
    expect(codeVariantFor({ Style: 'Primary' }, [mapping('variant', 'Style', { secondary: 'Secondary' }, ['default', 'secondary'])], [prop('variant', ['default', 'secondary'], 'default')], DEFAULTS).missing).toEqual([]);
    expect(codeVariantFor({ Loading: 'No' }, [mapping('loading', 'Loading', {}, ['true', 'false'])], [prop('loading', ['true', 'false'], 'false')], { Loading: 'No' }).missing).toEqual([]);
  });
});
