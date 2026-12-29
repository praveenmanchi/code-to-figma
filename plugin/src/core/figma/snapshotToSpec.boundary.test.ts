import { describe, expect, it } from 'vitest';
import type { FigmaComponentSpec, SpecField, VariableCatalog, VariableInfo } from '../../shared/spec';
import { displayP3ToSrgb } from '../units/color';
import type { ComponentSnapshot, NodeSnapshot } from './snapshot';
import { snapshotToSpec } from './snapshotToSpec';

const node = (over: Partial<NodeSnapshot>): NodeSnapshot => ({ id: 'n', name: 'Root', type: 'COMPONENT', visible: true, fills: [], strokes: [], boundVariables: {}, children: [], ...over });
const single = (root: NodeSnapshot): ComponentSnapshot => ({
  component: { key: 'k', name: 'Chip', nodeId: 'n', fileKey: 'F' }, variantProps: [], otherProps: [], variants: [{ selection: {}, root }],
});
const variable = (over: Partial<VariableInfo> & Pick<VariableInfo, 'id' | 'resolvedType' | 'valuesByMode'>): VariableInfo => ({
  name: over.id, collectionId: 'c', scopes: [], codeSyntax: {}, ...over,
});
const catalogOf = (variables: readonly VariableInfo[], extra: Partial<VariableCatalog> = {}): VariableCatalog => ({
  collections: [{ id: 'c', name: 'C', modes: [{ id: 'm', name: 'M' }], variableCount: variables.length, isExtension: false }],
  variables,
  overrides: {},
  ...extra,
});
const target = { collectionId: 'c', modeId: 'm' };
const value = (spec: FigmaComponentSpec, field: SpecField) => spec.props.find((p) => p.field === field)?.value;

describe('snapshotToSpec — opacity variable scale (findings 3/12)', () => {
  it('reads a bound opacity variable (0–100) as a 0–1 fraction', () => {
    const cat = catalogOf([variable({ id: 'op', resolvedType: 'FLOAT', scopes: ['OPACITY'], valuesByMode: { m: { type: 'number', value: 40 } } })]);
    const spec = snapshotToSpec(single(node({ opacity: 0.4, boundVariables: { opacity: 'op' } })), cat, target);
    expect(value(spec, 'opacity')).toEqual({ type: 'number', value: 0.4, unit: 'none' });
  });
  it('keeps a literal node opacity on 0–1', () => {
    const spec = snapshotToSpec(single(node({ opacity: 0.5 })), catalogOf([]), target);
    expect(value(spec, 'opacity')).toEqual({ type: 'number', value: 0.5, unit: 'none' });
  });
});

describe('snapshotToSpec — document colour profile (finding 5)', () => {
  const p3Red = { r: 0.918, g: 0.2, b: 0.139, a: 1 };
  const colorVar = variable({ id: 'col', resolvedType: 'COLOR', valuesByMode: { m: { type: 'color', ...p3Red } } });
  const root = (bound: boolean): NodeSnapshot => node({
    fills: [{ type: 'SOLID', opacity: 1, visible: true, color: p3Red, ...(bound ? { variableId: 'col' } : {}) }],
  });

  it('converts Display-P3 variable and literal colours to sRGB', () => {
    const cat = catalogOf([colorVar], { colorProfile: 'DISPLAY_P3' });
    const expected = displayP3ToSrgb(p3Red);
    for (const bound of [true, false]) {
      const bg = value(snapshotToSpec(single(root(bound)), cat, target), 'background');
      expect(bg).toMatchObject({ type: 'color' });
      if (bg?.type !== 'color') throw new Error('expected a colour');
      expect(bg.r).toBeCloseTo(expected.r, 4);
      expect(bg.g).toBeCloseTo(expected.g, 4);
      expect(bg.r).toBeGreaterThan(0.99);
    }
  });
  it('leaves colours untouched in sRGB documents and when the profile is unknown (REST)', () => {
    for (const colorProfile of ['SRGB', undefined] as const) {
      const cat = catalogOf([colorVar], colorProfile ? { colorProfile } : {});
      expect(value(snapshotToSpec(single(root(true)), cat, target), 'background')).toEqual({ type: 'color', ...p3Red });
    }
  });
});

describe('snapshotToSpec — font weight table (findings 9/37)', () => {
  it('maps a "Heavy" font style variable to 800, like SwiftUI .heavy', () => {
    const cat = catalogOf([variable({ id: 's', resolvedType: 'STRING', valuesByMode: { m: { type: 'string', value: 'Heavy' } } })]);
    const text = node({ children: [node({ id: 't', name: 'T', type: 'TEXT', text: { fontStyle: 'Heavy' }, boundVariables: { fontStyle: 's' } })] });
    expect(value(snapshotToSpec(single(text), cat, target), 'font-weight')).toEqual({ type: 'number', value: 800, unit: 'none' });
  });
});

describe('snapshotToSpec — paint opacity on colour props', () => {
  const black = { r: 0, g: 0, b: 0, a: 1 };
  const paint = (opacity: number) => [{ type: 'SOLID', opacity, visible: true, color: black }];
  const prop = (spec: FigmaComponentSpec, field: SpecField) => spec.props.find((p) => p.field === field);

  it('sets paintOpacity on background, border-color and foreground when below 1, keeping it folded into value.a', () => {
    const text = node({ id: 't', name: 'T', type: 'TEXT', fills: paint(0.25), text: { fontSize: 12 } });
    const spec = snapshotToSpec(single(node({ fills: paint(0.5), strokes: paint(0.75), strokeWeight: 1, children: [text] })), catalogOf([]), target);
    expect(prop(spec, 'background')).toMatchObject({ paintOpacity: 0.5, value: { type: 'color', a: 0.5 } });
    expect(prop(spec, 'border-color')).toMatchObject({ paintOpacity: 0.75, value: { type: 'color', a: 0.75 } });
    expect(prop(spec, 'foreground')).toMatchObject({ paintOpacity: 0.25, value: { type: 'color', a: 0.25 } });
  });
  it('omits paintOpacity for opaque paints and non-colour fields', () => {
    const spec = snapshotToSpec(single(node({ fills: paint(1), opacity: 0.5 })), catalogOf([]), target);
    expect(prop(spec, 'background')).not.toHaveProperty('paintOpacity');
    expect(prop(spec, 'opacity')).not.toHaveProperty('paintOpacity');
  });
});
