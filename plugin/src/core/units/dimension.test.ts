import { describe, expect, it } from 'vitest';
import { parseDimension, toPx } from './dimension';

describe('parseDimension', () => {
  it.each([
    ['16dp', 16, 'dp'],
    ['14sp', 14, 'sp'],
    ['12pt', 12, 'pt'],
    ['1.5rem', 1.5, 'rem'],
    ['4px', 4, 'px'],
    ['50%', 50, '%'],
    ['0.75em', 0.75, 'em'],
    ['.5rem', 0.5, 'rem'],
    ['-8px', -8, 'px'],
    ['+2dp', 2, 'dp'],
    ['  24dp  ', 24, 'dp'],
    ['16 px', 16, 'px'],
    ['16DP', 16, 'dp'],
    ['8dip', 8, 'dp'],
    ['1e1px', 10, 'px'],
  ])('parses %s', (input, value, unit) => {
    expect(parseDimension(input)).toEqual({ value, unit });
  });

  it('treats bare numbers as unit "none" by default', () => {
    expect(parseDimension('16')).toEqual({ value: 16, unit: 'none' });
    expect(parseDimension('16.0')).toEqual({ value: 16, unit: 'none' });
  });

  it('uses the fallback unit for bare numbers', () => {
    expect(parseDimension('16', 'pt')).toEqual({ value: 16, unit: 'pt' });
    expect(parseDimension('16px', 'pt')).toEqual({ value: 16, unit: 'px' });
  });

  it.each(['', '   ', 'px', 'abc', '16vw', '1..5rem', '16 dp dp', 'calc(1rem + 2px)', '--', '12.px3'])(
    'returns null for %j',
    (input) => {
      expect(parseDimension(input)).toBeNull();
    },
  );

  it('returns null for non-string input without throwing', () => {
    expect(parseDimension(undefined as unknown as string)).toBeNull();
    expect(parseDimension(42 as unknown as string)).toBeNull();
  });
});

describe('toPx', () => {
  it('treats pt, dp, sp, px and none as 1x pixels', () => {
    expect(toPx({ value: 12, unit: 'pt' })).toBe(12);
    expect(toPx({ value: 16, unit: 'dp' })).toBe(16);
    expect(toPx({ value: 14, unit: 'sp' })).toBe(14);
    expect(toPx({ value: 4, unit: 'px' })).toBe(4);
    expect(toPx({ value: 8, unit: 'none' })).toBe(8);
  });

  it('multiplies rem and em by 16 by default', () => {
    expect(toPx({ value: 1.5, unit: 'rem' })).toBe(24);
    expect(toPx({ value: 0.5, unit: 'em' })).toBe(8);
  });

  it('honours a custom remBase', () => {
    expect(toPx({ value: 2, unit: 'rem' }, { remBase: 10 })).toBe(20);
  });

  it('ignores an invalid remBase', () => {
    expect(toPx({ value: 2, unit: 'rem' }, { remBase: -1 })).toBe(32);
    expect(toPx({ value: 2, unit: 'rem' }, { remBase: Number.NaN })).toBe(32);
  });

  it('returns percentages unchanged unless a percentBase is given', () => {
    expect(toPx({ value: 50, unit: '%' })).toBe(50);
    expect(toPx({ value: 50, unit: '%' }, { percentBase: 200 })).toBe(100);
  });

  it('does not mutate its input', () => {
    const d = Object.freeze({ value: 1, unit: 'rem' as const });
    expect(toPx(d)).toBe(16);
  });
});
