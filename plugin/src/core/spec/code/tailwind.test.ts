import { describe, expect, it } from 'vitest';
import type { CodeToken } from '../../../shared/types';
import { classToDrafts, isKnownUtility, parseClass } from './tailwindClasses';
import { cssValue, themeColor, themeFontFamily, themeRadius, themeSpacing } from './tailwindTheme';
import { createTokenLookup } from './tokenLookup';
import { color, dim, tok } from './testUtils';

const tokens: CodeToken[] = [
  tok('--color-brand', 'web', color(0.1216, 0.3686, 1)),
  tok('--color-alias', 'web', { type: 'alias', ref: 'var(--color-brand)' }),
  tok('--color-dark-only', 'web', color(0, 0, 0), ['dark']),
  tok('--radius-lg', 'web', dim(12)),
  tok('--radius', 'web', dim(5)),
  tok('--spacing-control', 'web', dim(2.75, 'rem')),
  tok('--text-label', 'web', dim(0.8125, 'rem')),
  tok('--font-weight-heavy', 'web', { type: 'number', value: 850, unit: 'none' }),
  tok('--font-display', 'web', { type: 'string', value: '"Inter Display", sans-serif' }),
  { ...tok('--font-body', 'web', undefined), rawValue: "'Inter', system-ui" },
  tok('accent', 'web', color(1, 0, 0)),
  tok('rounded-pill', 'web', dim(20)),
];
const lookup = createTokenLookup(tokens);
const ctx = { line: 3, state: 'default' as const };

function one(cls: string): ReturnType<typeof classToDrafts>[number] | undefined {
  return classToDrafts(cls, ctx, lookup)[0];
}

describe('parseClass', () => {
  it('maps state prefixes and rejects unsupported or stacked ones', () => {
    expect(parseClass('hover:bg-brand')).toEqual({ state: 'hover', utility: 'bg-brand' });
    expect(parseClass('data-[state=on]:bg-brand')).toEqual({ state: 'selected', utility: 'bg-brand' });
    expect(parseClass('!h-4')).toEqual({ utility: 'h-4' });
    expect(parseClass('dark:bg-brand')).toBeUndefined();
    expect(parseClass('hover:focus:bg-brand')).toBeUndefined();
    expect(parseClass('-mt-2')).toBeUndefined();
    expect(parseClass('')).toBeUndefined();
  });
});

describe('tailwind theme', () => {
  it('colours: tokens, aliases, v3 names, literals, opacity modifiers, arbitrary values', () => {
    expect(themeColor('brand/50', lookup)).toMatchObject({ tokenRef: '--color-brand', value: { a: 0.5 } });
    expect(themeColor('alias', lookup)).toMatchObject({ tokenRef: '--color-alias', value: { b: 1 } });
    expect(themeColor('accent', lookup)?.tokenRef).toBe('accent');
    expect(themeColor('white/[0.25]', lookup)?.value).toMatchObject({ r: 1, a: 0.25 });
    expect(themeColor('[#ff0000]', lookup)?.value).toMatchObject({ r: 1 });
    expect(themeColor('(--color-brand)', lookup)?.tokenRef).toBe('--color-brand');
    expect(themeColor('[url(x)]', lookup)).toBeUndefined();
    expect(themeColor('dark-only', lookup)).toBeUndefined();
    expect(themeColor('radius-lg', lookup)).toBeUndefined();
  });

  it('spacing, radius, font families and css values', () => {
    expect(themeSpacing('control', lookup)).toMatchObject({ tokenRef: '--spacing-control', value: { value: 44 } });
    expect(themeSpacing('[2rem]', lookup)?.value).toMatchObject({ value: 32 });
    expect(themeSpacing('[auto]', lookup)).toBeUndefined();
    expect(themeSpacing('0', lookup)?.value).toMatchObject({ value: 0 });
    expect(themeSpacing('full', lookup)).toBeUndefined();
    expect(themeRadius('', lookup)).toMatchObject({ tokenRef: '--radius', value: { value: 5 } });
    expect(themeRadius('pill', lookup)).toMatchObject({ tokenRef: 'rounded-pill' });
    expect(themeRadius('xl', lookup)).toEqual({ value: { type: 'number', value: 12, unit: 'px' } });
    expect(themeRadius('huge', lookup)).toBeUndefined();
    expect(themeFontFamily('display', lookup)?.value).toEqual({ type: 'string', value: 'Inter Display' });
    expect(themeFontFamily('body', lookup)?.value).toEqual({ type: 'string', value: 'Inter' });
    expect(cssValue('var(--radius-lg)', lookup, 'any').value).toMatchObject({ value: 12 });
    expect(cssValue('10%', lookup, 'any')).toEqual({});
  });

  it('uses --spacing as the multiplier when defined', () => {
    const custom = createTokenLookup([tok('--spacing', 'web', dim(0.5, 'rem'))]);
    expect(themeSpacing('2', custom)?.value).toMatchObject({ value: 16 });
  });
});

describe('classToDrafts', () => {
  it('sizes, padding and gap', () => {
    expect(classToDrafts('size-10', ctx, lookup).map((d) => d.field)).toEqual(['width', 'height']);
    expect(one('min-h-[44px]')).toMatchObject({ field: 'min-height', value: { value: 44 }, raw: 'min-h-[44px]', line: 3 });
    expect(classToDrafts('p-2.5', ctx, lookup).map((d) => d.value)).toEqual([
      { type: 'number', value: 10, unit: 'px' },
      { type: 'number', value: 10, unit: 'px' },
    ]);
    expect(one('gap-px')?.value).toMatchObject({ value: 1 });
    expect(classToDrafts('w-full', ctx, lookup)).toEqual([]);
  });

  it('radius including pills and per-corner skips', () => {
    expect(one('rounded-full')).toMatchObject({ field: 'radius', pill: true });
    expect(classToDrafts('rounded-t-lg', ctx, lookup)).toEqual([]);
    expect(classToDrafts('rounded-weird', ctx, lookup)).toEqual([]);
    expect(one('rounded-[10px]')?.value).toMatchObject({ value: 10 });
  });

  it('backgrounds, text sizes and colours, weights, families, leading, opacity', () => {
    expect(classToDrafts('bg-cover', ctx, lookup)).toEqual([]);
    expect(one('bg-blue-500')).toMatchObject({ field: 'background', raw: 'bg-blue-500' });
    expect(one('bg-blue-500')?.value).toBeUndefined();
    expect(classToDrafts('text-center', ctx, lookup)).toEqual([]);
    expect(classToDrafts('text-sm/6', ctx, lookup).map((d) => [d.field, d.value])).toEqual([
      ['font-size', { type: 'number', value: 14, unit: 'px' }],
      ['line-height', { type: 'number', value: 24, unit: 'px' }],
    ]);
    expect(one('text-label')).toMatchObject({ tokenRef: '--text-label', value: { value: 13 } });
    expect(one('text-[17px]')).toMatchObject({ field: 'font-size', value: { value: 17 } });
    expect(one('text-[#fff]')).toMatchObject({ field: 'foreground', value: { r: 1 } });
    expect(one('text-brand')?.tokenRef).toBe('--color-brand');
    expect(one('font-heavy')).toMatchObject({ field: 'font-weight', value: { value: 850 } });
    expect(one('font-[550]')?.value).toMatchObject({ value: 550 });
    expect(one('font-display')?.field).toBe('font-family');
    expect(classToDrafts('font-mono', ctx, lookup)).toEqual([]);
    expect(one('leading-[22px]')).toMatchObject({ field: 'line-height', value: { value: 22 } });
    expect(classToDrafts('leading-tight', ctx, lookup)).toEqual([]);
    expect(one('opacity-40')?.value).toMatchObject({ value: 0.4 });
    expect(one('opacity-[.35]')?.value).toMatchObject({ value: 0.35 });
    expect(classToDrafts('opacity-x', ctx, lookup)).toEqual([]);
  });

  it('borders', () => {
    expect(one('border')).toMatchObject({ field: 'border-width', value: { value: 1 } });
    expect(one('border-2')?.value).toMatchObject({ value: 2 });
    expect(one('border-[3px]')?.value).toMatchObject({ value: 3 });
    expect(one('border-brand')).toMatchObject({ field: 'border-color', tokenRef: '--color-brand' });
    expect(classToDrafts('border-dashed', ctx, lookup)).toEqual([]);
    expect(classToDrafts('border-t-2', ctx, lookup)).toEqual([]);
  });

  it('carries state, variant and confidence from context and prefix', () => {
    const d = classToDrafts('active:bg-brand', { line: 1, state: 'selected', variant: { size: 'sm' }, confidence: 0.6 }, lookup)[0];
    expect(d).toMatchObject({ state: 'pressed', variant: { size: 'sm' }, confidence: 0.6 });
    expect(classToDrafts('flex', ctx, lookup)).toEqual([]);
    expect(classToDrafts('md:h-4', ctx, lookup)).toEqual([]);
  });

  it('isKnownUtility', () => {
    expect(isKnownUtility('hover:bg-x')).toBe(true);
    expect(isKnownUtility('btn-primary')).toBe(false);
    expect(isKnownUtility('md:h-4')).toBe(false);
  });
});
