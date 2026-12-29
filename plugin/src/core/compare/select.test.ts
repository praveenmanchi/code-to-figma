// Regression test for review finding 4: an unmapped State value (Loading) must not shadow the Default variant.
import { describe, expect, it } from 'vitest';
import { effectiveFigmaSelection, selectFigmaProps } from './select';
import type { FigmaComponentSpec, FigmaSpecProp, SpecValue } from '../../shared/spec';

const color = (r: number, g: number, b: number): SpecValue => ({ type: 'color', r, g, b, a: 1 });
const prop = (nodeId: string, value: SpecValue, variant?: Record<string, string>): FigmaSpecProp => ({
  field: 'background', state: 'default', value, nodePath: 'Button', nodeId, ...(variant ? { variant } : {}),
});

describe('selectFigmaProps', () => {
  it('prefers the Default variant over a leftover State = Loading variant listed first', () => {
    // After splitStateProp, Default maps to state 'default' (no State key) and Loading keeps State as a variant prop.
    const props = [prop('1:2', color(0.5, 0.5, 0.5), { State: 'Loading' }), prop('1:3', color(0, 0, 1))];
    const figma: FigmaComponentSpec = {
      component: { key: 'k', name: 'Button', nodeId: '1:1', fileKey: 'f' },
      variantProps: [{ name: 'State', values: ['Loading'] }],
      otherProps: [],
      props,
    };
    const picked = selectFigmaProps(props, effectiveFigmaSelection(figma, {}));
    expect(picked.get('background|default')?.nodeId).toBe('1:3');
  });

  it('still uses a variant with an extra key when it is the only one', () => {
    const props = [prop('1:2', color(0.5, 0.5, 0.5), { State: 'Loading' })];
    expect(selectFigmaProps(props, {}).get('background|default')?.nodeId).toBe('1:2');
  });

  it('a matched key still outweighs any number of unconstrained keys', () => {
    const props = [prop('1:2', color(0, 0, 0), { Size: 'L', State: 'Loading', Tone: 'X' }), prop('1:3', color(1, 1, 1))];
    expect(selectFigmaProps(props, { Size: 'L' }).get('background|default')?.nodeId).toBe('1:2');
  });
});

describe('loose scoring is independent of key order (regression)', () => {
  it('rejects a contradicting key that comes after an unconstrained one', () => {
    const props = [prop('1:2', color(1, 0, 0), { State: 'Loading', Size: 'S' })];
    expect(selectFigmaProps(props, { Size: 'L' }).get('background|default')).toBeUndefined();
  });

  it('a matched key after an unconstrained one still beats a key-less variant', () => {
    const props = [prop('1:2', color(1, 0, 0)), prop('1:3', color(0, 1, 0), { State: 'Loading', Size: 'L' })];
    expect(selectFigmaProps(props, { Size: 'L' }).get('background|default')?.nodeId).toBe('1:3');
  });
});
