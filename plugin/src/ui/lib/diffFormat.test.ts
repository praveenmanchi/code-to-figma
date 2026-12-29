import { describe, expect, it } from 'vitest';
import type { PropertyDiff } from '../../shared/spec';
import { deltaText, formatValue, plural, swatchColor } from './diffFormat';

const base: PropertyDiff = { id: 'd', field: 'opacity', label: 'Opacity', state: 'default', status: 'mismatch', delta: 0.1 };

describe('diffFormat', () => {
  it('shows a colour distance for any field that holds a colour', () => {
    const color = { field: 'gap', state: 'default', raw: 'red', file: 'a.css', line: 1, confidence: 1, value: { type: 'color', r: 1, g: 0, b: 0, a: 1 } } as const;
    expect(deltaText(base)).toBe('Δ0.1');
    expect(deltaText({ ...base, field: 'gap', delta: 2.34, code: color })).toBe('ΔE 2.3');
  });

  it('builds on core formatSpecValue: field parsing and rounding match the report, units are kept', () => {
    expect(formatValue({ type: 'string', value: 'bold' }, 'font-weight')).toBe('700');
    expect(formatValue({ type: 'string', value: 'bold' })).toBe('bold');
    expect(formatValue({ type: 'number', value: 0.5, unit: 'em' }, 'font-size')).toBe('0.5em');
    expect(formatValue({ type: 'number', value: 12.345, unit: 'px' }, 'radius')).toBe('12.35');
  });

  it('formats values, swatches, deltas and plurals', () => {
    expect(formatValue(undefined)).toBe('—');
    expect(formatValue({ type: 'color', r: 0, g: 0, b: 1, a: 1 })).toBe('#0000FF');
    expect(formatValue({ type: 'number', value: 1.255, unit: 'rem' })).toBe('1.25rem');
    expect(formatValue({ type: 'number', value: 48, unit: 'px' })).toBe('48');
    expect(swatchColor({ type: 'string', value: 'x' })).toBeUndefined();
    expect(deltaText({ field: 'height', status: 'near', delta: 2.04 })).toBe('Δ2px');
    expect(deltaText({ field: 'background', status: 'near', delta: 3.14 })).toBe('ΔE 3.1');
    expect(deltaText({ field: 'height', status: 'match', delta: 1 })).toBeUndefined();
    expect(plural(2, 'property', 'properties')).toBe('2 properties');
  });
});
