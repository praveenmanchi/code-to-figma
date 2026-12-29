import { describe, expect, it } from 'vitest';
import type { DiscoveredComponent, FigmaComponentSummary } from '../../shared/types';
import type { FigmaComponentSpec, PairCandidate } from '../../shared/spec';
import { assignMasters, figmaCandidates, MIN_PAIR_CONFIDENCE, variantMapOf } from './pair';
import type { MatchSubject } from './pair';

const subject = (name: string, key: string, variantProps: MatchSubject['variantProps'] = []): MatchSubject => ({ name, key, variantProps });
const fig = (key: string, name: string, setName?: string): FigmaComponentSummary => ({ key, name, nodeId: `${key}:1`, fileKey: 'file', ...(setName ? { setName } : {}) });

describe('figmaCandidates', () => {
  const figma = [fig('btn', 'Button'), fig('tf', 'State=Default', 'Text Field'), fig('av', 'Avatar'), fig('ib', 'Icon Button')];

  it('puts exact name matches first, with a reason', () => {
    expect(figmaCandidates([subject('AcmeButton', 'button')], figma)[0]).toMatchObject({ figma: { key: 'btn' }, confidence: 1, reasons: ['Name match'] });
    expect(figmaCandidates([subject('TextFieldView', 'textfield')], figma)[0].figma.key).toBe('tf');
  });

  it('scores a Figma component by its best subject and lists it once', () => {
    const out = figmaCandidates([subject('btn_primary', 'button'), subject('Avatar', 'avatar')], figma);
    expect(out.slice(0, 2).map((c) => [c.figma.key, c.confidence])).toEqual([['av', 1], ['btn', 1]]);
    expect(out.filter((c) => c.figma.key === 'btn')).toHaveLength(1);
    expect(figmaCandidates([], figma)).toEqual([]);
  });

  it('blends variant-prop overlap when Figma variant props are known', () => {
    const props = [{ name: 'style', values: ['primary'] }, { name: 'size', values: ['sm'] }, { name: 'shape', values: ['round'] }];
    const [best] = figmaCandidates([subject('Button', 'button', props)], [fig('btn', 'Button')], {
      figmaVariantProps: { btn: [{ name: 'Variant', values: ['Primary'] }, { name: 'Size', values: ['Small'] }] },
    });
    expect(best.reasons).toEqual(['Name match', '2 of 3 variant props']);
    expect(best.confidence).toBeCloseTo(0.8 + 0.2 * (2 / 3), 3);
  });

  it('labels similar names', () => {
    const [best] = figmaCandidates([subject('IconButton', 'iconbutton')], [fig('x', 'Icon Buttons')]);
    expect(best.reasons[0]).toMatch(/Similar name|Weak name similarity/);
  });
});

describe('assignMasters', () => {
  const cand = (key: string, confidence: number): PairCandidate => ({ figma: fig(key, key), confidence, reasons: [] });

  it('gives each Figma component to at most one request (highest score wins)', () => {
    const out = assignMasters([{ id: 'buttons', candidates: [cand('btn', 0.9), cand('ib', 0.5)] }, { id: 'button', candidates: [cand('btn', 1)] }]);
    expect(out.get('button')?.figma.key).toBe('btn');
    expect(out.get('buttons')?.figma.key).toBe('ib');
  });

  it('respects the confidence floor and taken components', () => {
    expect(assignMasters([{ id: 'a', candidates: [cand('x', MIN_PAIR_CONFIDENCE - 0.01)] }]).size).toBe(0);
    expect(assignMasters([{ id: 'a', candidates: [cand('x', 1)] }], new Set(['x'])).size).toBe(0);
  });
});

describe('variantMapOf', () => {
  const component: DiscoveredComponent = { name: 'btn', key: 'button', platform: 'android', stack: 'android-xml', file: 'f', line: 1, variantHints: ['size=sm', 'size=lg', 'hasIcon=true'], tokenRefs: [] };
  const spec: FigmaComponentSpec = { component: fig('btn', 'Button'), variantProps: [{ name: 'Size', values: ['Small', 'Large'] }], otherProps: ['Has icon'], props: [] };

  it('maps the variants of the code component', () => {
    const map = variantMapOf(component, spec);
    expect(map.map((m) => m.status)).toEqual(['mapped', 'partial']);
    expect(map[0]).toMatchObject({ figmaProp: 'Size', valueMap: { sm: 'Small' } });
  });

  it('prefers the extracted spec and is empty until both sides are known', () => {
    const withSpec: DiscoveredComponent = { ...component, spec: { platform: 'android', componentName: 'btn', file: 'f', props: [], variantProps: [{ name: 'size', values: ['sm'] }] } };
    expect(variantMapOf(withSpec, spec).map((m) => m.codeProp)).toEqual(['size']);
    expect(variantMapOf(component, undefined)).toEqual([]);
    expect(variantMapOf(undefined, spec)).toEqual([]);
  });
});
