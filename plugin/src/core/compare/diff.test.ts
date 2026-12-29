import { describe, expect, it } from 'vitest';
import type { FigmaComponentSummary } from '../../shared/types';
import type { ComponentSpec, FigmaComponentSpec, FigmaSpecProp, SpecProp, SpecValue, VariantMapping } from '../../shared/spec';
import { compareSpecs, summarizeDiffs, variantKey } from './diff';

const summary: FigmaComponentSummary = { key: 'k', name: 'Button', nodeId: '1:1', fileKey: 'f' };
const color = (r: number, g: number, b: number, a = 1): SpecValue => ({ type: 'color', r, g, b, a });
const num = (value: number, unit: 'px' | 'pt' | 'dp' | 'rem' | '%' | 'none' = 'px'): SpecValue => ({ type: 'number', value, unit });
const str = (value: string): SpecValue => ({ type: 'string', value });

function cp(field: SpecProp['field'], value: SpecValue | undefined, over: Partial<SpecProp> = {}): SpecProp {
  return { field, state: 'default', raw: 'raw', file: 'B.swift', line: 1, confidence: 1, ...(value ? { value } : {}), ...over };
}
function fp(field: FigmaSpecProp['field'], value: SpecValue | undefined, over: Partial<FigmaSpecProp> = {}): FigmaSpecProp {
  return {
    field, state: 'default', nodePath: 'Button', nodeId: '1:1',
    variable: { id: 'v', name: 'x', collectionId: 'c' }, ...(value ? { value } : {}), ...over,
  };
}
function code(props: SpecProp[], platform: ComponentSpec['platform'] = 'ios'): ComponentSpec {
  return { platform, componentName: 'Button', file: 'B.swift', variantProps: [], props };
}
function figma(props: FigmaSpecProp[], variantProps: FigmaComponentSpec['variantProps'] = []): FigmaComponentSpec {
  return { component: summary, variantProps, otherProps: [], props };
}
const none = { codeVariant: {}, variantMap: [] as VariantMapping[] };

describe('compareSpecs statuses', () => {
  it('grades colours by ΔE2000 and alpha', () => {
    const diffs = compareSpecs(
      code([cp('background', color(0, 0.4, 1)), cp('foreground', color(1, 1, 1)), cp('border-color', color(0, 0, 0, 0.5))]),
      figma([fp('background', color(0, 0.4, 1)), fp('foreground', color(0.98, 0.98, 0.98)), fp('border-color', color(0, 0, 0, 0.6))]),
      none,
    );
    const by = Object.fromEntries(diffs.map((d) => [d.field, d]));
    expect(by.background.status).toBe('match');
    expect(by.background.delta).toBeCloseTo(0);
    expect(by.foreground.status).toBe('near');
    expect(by['border-color'].status).toBe('mismatch');
    expect(diffs[0].field).toBe('border-color');
  });

  it('marks a large colour difference as a mismatch', () => {
    const [d] = compareSpecs(code([cp('background', color(1, 0, 0))]), figma([fp('background', color(0, 0, 1))]), none);
    expect(d.status).toBe('mismatch');
    expect(d.delta).toBeGreaterThan(3);
  });

  it('grades dimensions by px difference across units', () => {
    const diffs = compareSpecs(
      code([cp('height', num(44, 'pt')), cp('radius', num(0.5, 'rem')), cp('padding-x', num(16, 'dp')), cp('gap', num(4))]),
      figma([fp('height', num(44)), fp('radius', num(9)), fp('padding-x', num(20)), fp('gap', num(4, 'none'))]),
      none,
    );
    const by = Object.fromEntries(diffs.map((d) => [d.field, d]));
    expect(by.height).toMatchObject({ status: 'match', delta: 0 });
    expect(by.radius).toMatchObject({ status: 'near', delta: 1 });
    expect(by['padding-x']).toMatchObject({ status: 'mismatch', delta: 4 });
    expect(by.gap.status).toBe('match');
  });

  it('resolves % line heights against the font size', () => {
    const diffs = compareSpecs(
      code([cp('font-size', num(16)), cp('line-height', num(150, '%'))]),
      figma([fp('font-size', num(16)), fp('line-height', num(24))]),
      none,
    );
    expect(diffs.find((d) => d.field === 'line-height')?.status).toBe('match');
  });

  it('compares font weight exactly, including named weights', () => {
    const diffs = compareSpecs(
      code([cp('font-weight', str('semibold')), cp('font-size', num(15))]),
      figma([fp('font-weight', num(600, 'none')), fp('font-size', num(15))]),
      none,
    );
    expect(diffs.find((d) => d.field === 'font-weight')?.status).toBe('match');
    const [w] = compareSpecs(code([cp('font-weight', num(500, 'none'))]), figma([fp('font-weight', str('700'))]), none);
    expect(w).toMatchObject({ status: 'mismatch', delta: 200 });
    const [bad] = compareSpecs(code([cp('font-weight', str('heavyish'))]), figma([fp('font-weight', num(700, 'none'))]), none);
    expect(bad.status).toBe('mismatch');
    expect(bad.delta).toBeUndefined();
  });

  it('folds font family aliases per platform', () => {
    const ios = compareSpecs(code([cp('font-family', str('.AppleSystemUIFont'))]), figma([fp('font-family', str('SF Pro Text'))]), none);
    expect(ios[0].status).toBe('match');
    const web = compareSpecs(code([cp('font-family', str('system-ui'))], 'web'), figma([fp('font-family', str('SF Pro'))]), none);
    expect(web[0].status).toBe('mismatch');
    const android = compareSpecs(code([cp('font-family', str('sans-serif'))], 'android'), figma([fp('font-family', str('Roboto'))]), none);
    expect(android[0].status).toBe('match');
    const list = compareSpecs(code([cp('font-family', str('"Inter", sans-serif'))], 'web'), figma([fp('font-family', str('inter'))]), none);
    expect(list[0].status).toBe('match');
    const typed = compareSpecs(code([cp('font-family', num(1))]), figma([fp('font-family', str('Inter'))]), none);
    expect(typed[0].status).toBe('mismatch');
  });

  it('grades opacity by absolute difference, with % units', () => {
    const diffs = compareSpecs(
      code([cp('opacity', num(40, '%'), { state: 'disabled' }), cp('opacity', num(1, 'none'))]),
      figma([fp('opacity', num(0.42, 'none'), { state: 'disabled' }), fp('opacity', num(0.8, 'none'))]),
      none,
    );
    expect(diffs.find((d) => d.state === 'disabled')).toMatchObject({ status: 'near', label: 'Disabled opacity' });
    expect(diffs.find((d) => d.state === 'default')?.status).toBe('mismatch');
    const [x] = compareSpecs(code([cp('opacity', str('half'))]), figma([fp('opacity', num(0.5, 'none'))]), none);
    expect(x.status).toBe('mismatch');
  });

  it('handles missing sides, undefined values and type mismatches', () => {
    const diffs = compareSpecs(
      code([cp('width', num(100)), cp('height', undefined), cp('gap', undefined), cp('radius', color(0, 0, 0))]),
      figma([fp('min-height', num(44)), fp('height', num(44)), fp('gap', undefined), fp('radius', num(8))]),
      none,
    );
    const by = Object.fromEntries(diffs.map((d) => [d.field, d]));
    expect(by.width.status).toBe('missing-in-figma');
    expect(by.width.figma).toBeUndefined();
    expect(by['min-height'].status).toBe('missing-in-code');
    expect(by.height).toMatchObject({ status: 'mismatch' });
    expect(by.height.delta).toBeUndefined();
    expect(by.gap.status).toBe('match');
    expect(by.radius.status).toBe('mismatch');
  });

  it('compares generic strings case-insensitively and mismatches a string against a number', () => {
    const [s] = compareSpecs(code([cp('width', str('Auto'))]), figma([fp('width', str('auto'))]), none);
    expect(s.status).toBe('match');
    const [m] = compareSpecs(code([cp('width', str('auto'))]), figma([fp('width', num(10))]), none);
    expect(m.status).toBe('mismatch');
  });

  it('flags unbound when values match but Figma has no variable and code has a token', () => {
    const diffs = compareSpecs(
      code([cp('radius', num(8), { tokenRef: 'Radius.md' }), cp('gap', num(8))]),
      figma([fp('radius', num(8.5), { variable: undefined }), fp('gap', num(8), { variable: undefined })]),
      none,
    );
    expect(diffs.find((d) => d.field === 'radius')).toMatchObject({ status: 'unbound', delta: 0.5 });
    expect(diffs.find((d) => d.field === 'gap')?.status).toBe('match');
  });
});

describe('compareSpecs variants, states, ids and order', () => {
  const variantMap: VariantMapping[] = [
    { codeProp: 'style', codeValues: ['primary', 'secondary'], figmaProp: 'Variant', valueMap: { primary: 'Primary', secondary: 'Secondary' }, status: 'mapped' },
  ];
  const figmaVariantProps = [
    { name: 'Variant', values: ['Primary', 'Secondary'] },
    { name: 'Size', values: ['Small', 'Medium'], defaultValue: 'Medium' },
    { name: 'State', values: ['Default', 'Pressed', 'Disabled'] },
  ];

  it('picks the most specific applicable props on both sides', () => {
    const c = code([
      cp('background', color(0, 0, 0)),
      cp('background', color(0, 0.4, 1), { variant: { style: 'primary' } }),
      cp('background', color(1, 1, 1), { variant: { style: 'secondary' } }),
      cp('background', color(1, 0, 0), { variant: { style: 'primary', tone: 'danger' } }),
      cp('background', color(0, 0.3, 0.8), { state: 'pressed', variant: { style: 'primary' } }),
    ]);
    const f = figma(
      [
        fp('background', color(0, 0.4, 1), { variant: { Variant: 'Primary', Size: 'Medium', State: 'Default' } }),
        fp('background', color(0.5, 0.5, 0.5), { variant: { Variant: 'Primary', Size: 'Small', State: 'Default' } }),
        fp('background', color(1, 1, 1), { variant: { Variant: 'Secondary', Size: 'Medium', State: 'Default' } }),
        fp('background', color(0, 0.3, 0.8), { state: 'pressed', variant: { Variant: 'Primary', Size: 'Medium', State: 'Pressed' } }),
        fp('radius', num(8)),
      ],
      figmaVariantProps,
    );
    const diffs = compareSpecs(c, f, { codeVariant: { style: 'primary', size: 'md' }, variantMap });
    const bg = diffs.find((d) => d.id === 'background|default|size=md,style=primary');
    expect(bg).toMatchObject({ status: 'match', label: 'Background', variant: { style: 'primary', size: 'md' } });
    expect(bg?.figma?.variant?.Size).toBe('Medium');
    expect(diffs.find((d) => d.state === 'pressed')).toMatchObject({ status: 'match', label: 'Pressed background' });
    expect(diffs.find((d) => d.field === 'radius')?.status).toBe('missing-in-code');
  });

  it('filters by states and omits variant for the default selection', () => {
    const diffs = compareSpecs(
      code([cp('background', color(0, 0, 0)), cp('background', color(1, 1, 1), { state: 'disabled' })]),
      figma([fp('background', color(0, 0, 0)), fp('background', color(0, 0, 0), { state: 'disabled' })]),
      { ...none, states: ['disabled'] },
    );
    expect(diffs).toHaveLength(1);
    expect(diffs[0]).toMatchObject({ id: 'background|disabled|', state: 'disabled', status: 'mismatch' });
    expect(diffs[0].variant).toBeUndefined();
  });

  it('sorts by status then field order then state', () => {
    const diffs = compareSpecs(
      code([cp('radius', num(8)), cp('height', num(40)), cp('background', color(0, 0, 0)), cp('width', num(10)), cp('gap', num(1), { state: 'pressed' }), cp('gap', num(1))]),
      figma([fp('radius', num(8)), fp('height', num(44)), fp('background', color(0, 0, 0)), fp('opacity', num(1, 'none')), fp('gap', num(1, 'px'), { state: 'pressed' }), fp('gap', num(1))]),
      { ...none, thresholds: { colorMatch: 1, colorNear: 3, dimensionNear: 1, opacityNear: 0.05 } },
    );
    expect(diffs.map((d) => `${d.status}:${d.field}:${d.state}`)).toEqual([
      'mismatch:height:default', 'missing-in-figma:width:default', 'missing-in-code:opacity:default',
      'match:background:default', 'match:radius:default', 'match:gap:default', 'match:gap:pressed',
    ]);
  });

  it('respects custom thresholds', () => {
    const [d] = compareSpecs(code([cp('height', num(40))]), figma([fp('height', num(44))]), { ...none, thresholds: { colorMatch: 1, colorNear: 3, dimensionNear: 4, opacityNear: 0.05 } });
    expect(d.status).toBe('near');
  });
});

describe('variantKey and summarizeDiffs', () => {
  it('builds a sorted variant key', () => {
    expect(variantKey({ style: 'primary', size: 'md' })).toBe('size=md,style=primary');
    expect(variantKey({})).toBe('');
  });
  it('counts statuses', () => {
    const diffs = compareSpecs(
      code([cp('radius', num(8), { tokenRef: 'r' }), cp('height', num(40)), cp('width', num(1)), cp('gap', num(2)), cp('padding-x', num(16.5))]),
      figma([fp('radius', num(8), { variable: undefined }), fp('height', num(44)), fp('opacity', num(1, 'none')), fp('gap', num(2)), fp('padding-x', num(16))]),
      none,
    );
    expect(summarizeDiffs(diffs)).toEqual({ match: 1, near: 2, mismatch: 1, missing: 2 });
    expect(summarizeDiffs([])).toEqual({ match: 0, near: 0, mismatch: 0, missing: 0 });
  });
});
