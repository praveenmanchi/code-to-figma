import { describe, expect, it } from 'vitest';
import { FONT_WEIGHTS, parseFontWeight, styleFromWeight, weightFromStyle } from './fontWeight';
import { compareValues } from '../compare/values';
import { toVariableValue } from '../recommend/fields';
import { specBox } from '../../ui/lib/specRender';

const thresholds = { colorMatch: 1, colorNear: 3, dimensionNear: 1, opacityNear: 0.05 };

describe('canonical font weights (findings 9 / 37)', () => {
  it('maps Heavy to 800 and Black to 900 everywhere', () => {
    expect(FONT_WEIGHTS.heavy).toBe(800);
    expect(weightFromStyle('Heavy')).toBe(800);
    expect(weightFromStyle('Heavy Italic')).toBe(800);
    expect(weightFromStyle('Black')).toBe(900);
    expect(weightFromStyle('Ultra Light')).toBe(200);
    expect(weightFromStyle('Italic')).toBe(400);
    expect(weightFromStyle('Fancy')).toBeUndefined();
  });

  it('parses keywords and numbers, rejects junk', () => {
    expect(parseFontWeight('Semi Bold')).toBe(600);
    expect(parseFontWeight('extra-bold')).toBe(800);
    expect(parseFontWeight('700')).toBe(700);
    expect(parseFontWeight(500)).toBe(500);
    expect(parseFontWeight('')).toBeUndefined();
    expect(parseFontWeight('wide')).toBeUndefined();
    expect(parseFontWeight(0)).toBeUndefined();
    expect(parseFontWeight(Number.NaN)).toBeUndefined();
    expect(styleFromWeight(700)).toBe('Bold');
    expect(styleFromWeight(650)).toBeUndefined();
  });

  it('compare, recommend and the spec preview agree that "Heavy" is 800', () => {
    const heavy = { type: 'string' as const, value: 'Heavy' };
    const n800 = { type: 'number' as const, value: 800, unit: 'none' as const };
    expect(compareValues('font-weight', n800, heavy, { thresholds, platform: 'ios' }).status).toBe('match');
    expect(toVariableValue(heavy, 'font-weight')).toEqual({ type: 'number', value: 800 });
    const box = specBox([{ field: 'font-weight', state: 'default', value: heavy, nodePath: 'B', nodeId: '1:1' }], 'default');
    expect(box.fontWeight).toBe(800);
  });
});
