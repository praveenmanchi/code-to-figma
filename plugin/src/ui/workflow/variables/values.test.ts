import { describe, expect, it } from 'vitest';
import type { CompareTarget } from '../../../shared/spec';
import { DEMO_CATALOG, demoId } from '../../dev/demoCatalog';
import { DEMO_PLATFORM } from '../../testing/demoView';
import { codeToVariable, fitsRow, parseCustom, sameAsCode, shownPlain, shownRaw, toSpecValue } from './values';

const target: CompareTarget = { brandCollectionId: DEMO_PLATFORM.id, brandModeId: DEMO_PLATFORM.modes[0].id, brandModeName: 'iOS', platform: 'ios', scope: { dimensions: 'this-brand', colors: 'this-brand' } };
const variable = (name: string) => DEMO_CATALOG.variables.find((v) => v.name === name)!;
const num = (value: number) => ({ type: 'number', value }) as const;

describe('parseCustom', () => {
  it.each([
    ['#1A73E8', 'background', '#1A73E8'], ['1a73e8', 'background', '#1A73E8'], ['rgb(255, 0, 0)', 'foreground', '#FF0000'],
    ['48', 'height', '48'], [' 48 px ', 'height', '48'], ['.5', 'opacity', '0.5'], ['Inter', 'font-family', 'Inter'],
  ] as const)('reads %s as %s', (text, field, shown) => {
    expect(shownPlain(parseCustom(text, field)!).text).toBe(shown);
  });
  it.each([['', 'height'], ['tall', 'height'], ['-4', 'height'], ['1.5', 'opacity'], ['48', 'background-x'], ['nope', 'background']] as const)('rejects "%s" for %s', (text, field) => {
    expect(parseCustom(text, field === 'background-x' ? 'background' : field)).toBeUndefined();
  });
});

describe('shown values', () => {
  it('shows the variable an alias points at, with its value and swatch', () => {
    expect(shownRaw(DEMO_CATALOG, { type: 'alias', id: demoId('blue/500') }, 'background', target)).toMatchObject({ name: 'blue/500', text: '#0066FF', swatch: '#0066FF' });
    expect(shownRaw(DEMO_CATALOG, { type: 'alias', id: 'gone' }, 'background', target)).toEqual({ id: 'gone', name: 'Missing variable', text: 'Missing variable' });
    expect(shownRaw(DEMO_CATALOG, num(12), 'radius', target)).toEqual({ value: num(12), text: '12' });
  });
});

describe('code values', () => {
  it('converts units to what variables store', () => {
    expect(codeToVariable({ type: 'number', value: 1, unit: 'rem' }, 'font-size')).toEqual(num(16));
    expect(codeToVariable({ type: 'number', value: 40, unit: '%' }, 'opacity')).toEqual(num(0.4));
    expect(toSpecValue({ type: 'alias', id: 'x' })).toBeUndefined();
  });
  it('compares with the opacity of the layer applied', () => {
    const half = { type: 'color', r: 0, g: 0, b: 0, a: 0.5 } as const;
    expect(sameAsCode('background', half, { ...half, a: 1 }, 'web')).toBe(false);
    expect(sameAsCode('background', half, { ...half, a: 1 }, 'web', 0.5)).toBe(true);
    expect(sameAsCode('background', half, undefined, 'web')).toBe(false);
  });
  it('offers only variables of the right type and scope', () => {
    expect(fitsRow(variable('radius/md'), 'radius', 'FLOAT')).toBe(true);
    expect(fitsRow(variable('radius/md'), 'height', 'FLOAT')).toBe(false);
    expect(fitsRow(variable('blue/500'), 'radius', 'FLOAT')).toBe(false);
  });
});
