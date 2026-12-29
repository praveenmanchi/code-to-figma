import { describe, expect, it } from 'vitest';
import type { FigmaComponentSpec, FigmaSpecProp, SpecField, VariableCatalog } from '../../shared/spec';
import { catalogFromRest } from './catalogFromRest';
import { restNodeToSnapshot } from './restNodes';
import type { ComponentSnapshot, NodeSnapshot } from './snapshot';
import { findFirstText, mapStateValue, REST_RENDER_NOTE, snapshotToSpec, weightFromStyle } from './snapshotToSpec';
import { BRAND, BUTTON_SET, EXT_IOS, LOCAL_VARIABLES, MODE_A, MODE_B, SUMMARY, VAR_FAMILY, VAR_PRIMARY } from './testFixtures';

const catalog = catalogFromRest(LOCAL_VARIABLES);
const snapshot = restNodeToSnapshot(BUTTON_SET, SUMMARY);

function prop(spec: FigmaComponentSpec, field: SpecField, match: (p: FigmaSpecProp) => boolean = () => true): FigmaSpecProp | undefined {
  return spec.props.find((p) => p.field === field && match(p));
}

const isDefaultPrimary = (p: FigmaSpecProp): boolean => p.state === 'default' && p.variant?.Style === 'Primary';

describe('mapStateValue', () => {
  it.each([
    ['Default', 'default'], ['rest', 'default'], ['Enabled', 'default'], ['idle', 'default'],
    ['Pressed', 'pressed'], ['active', 'pressed'], ['Hover', 'hover'], ['Hovered', 'hover'],
    ['Focus', 'focused'], ['focused', 'focused'], ['Disabled', 'disabled'], ['Inactive', 'disabled'],
    ['Selected', 'selected'], ['On', 'selected'], ['checked', 'selected'], ['Active selected', 'selected'], ['active_selected', 'selected'],
  ])('%s → %s', (value, state) => {
    expect(mapStateValue(value)).toBe(state);
  });
  it('returns undefined for unknown values', () => {
    expect(mapStateValue('Loading')).toBeUndefined();
  });
});

describe('weightFromStyle', () => {
  it.each([
    ['Thin', 100], ['Extra Light', 200], ['UltraLight', 200], ['Light', 300], ['Regular', 400], ['Italic', 400],
    ['Medium', 500], ['Semi Bold', 600], ['SemiBold', 600], ['Demi-Bold', 600], ['Bold', 700], ['Bold Italic', 700],
    ['Extra Bold', 800], ['Black', 900], ['Heavy', 800],
  ])('%s → %d', (style, weight) => {
    expect(weightFromStyle(style)).toBe(weight);
  });
  it('returns undefined for unknown styles', () => {
    expect(weightFromStyle('Condensed Wide')).toBeUndefined();
  });
});

describe('snapshotToSpec — Brand mode A', () => {
  const spec = snapshotToSpec(snapshot, catalog, { collectionId: BRAND, modeId: MODE_A });

  it('keeps the component, other props and drops a fully-mapped state prop values', () => {
    expect(spec.component).toBe(SUMMARY);
    expect(spec.otherProps).toEqual(['Has icon', 'Label']);
    expect(spec.variantProps).toEqual([
      { name: 'Style', values: ['Primary', 'Secondary'], defaultValue: 'Primary' },
      { name: 'State', values: ['Loading'] },
    ]);
    expect(spec.note).toBeUndefined();
  });

  it('resolves a bound fill through an alias into another collection', () => {
    expect(prop(spec, 'background', isDefaultPrimary)).toEqual({
      field: 'background', state: 'default', variant: { Style: 'Primary' },
      value: { type: 'color', r: 0, g: 0.4, b: 1, a: 1 },
      variable: { id: VAR_PRIMARY, name: 'color/primary', collectionId: BRAND },
      nodePath: 'Button', nodeId: '10:1',
    });
  });

  it('reads root dimensions, padding and gap in px and opacity unitless', () => {
    const v = (f: SpecField): unknown => prop(spec, f, isDefaultPrimary)?.value;
    expect(v('radius')).toEqual({ type: 'number', value: 8, unit: 'px' });
    expect(v('height')).toEqual({ type: 'number', value: 44, unit: 'px' });
    expect(v('width')).toEqual({ type: 'number', value: 120, unit: 'px' });
    expect(v('padding-x')).toEqual({ type: 'number', value: 16, unit: 'px' });
    expect(v('padding-y')).toEqual({ type: 'number', value: 12, unit: 'px' });
    expect(v('gap')).toEqual({ type: 'number', value: 8, unit: 'px' });
    expect(v('opacity')).toEqual({ type: 'number', value: 1, unit: 'none' });
    expect(prop(spec, 'border-color', isDefaultPrimary)).toBeUndefined();
    expect(prop(spec, 'min-height', isDefaultPrimary)).toBeUndefined();
  });

  it('reads the first visible text descendant with its layer path', () => {
    const fg = prop(spec, 'foreground', isDefaultPrimary);
    expect(fg?.nodePath).toBe('Button / Content / Label');
    expect(fg?.nodeId).toBe('10:1-label');
    expect(fg?.value).toEqual({ type: 'color', r: 1, g: 1, b: 1, a: 1 });
    expect(prop(spec, 'font-family', isDefaultPrimary)?.value).toEqual({ type: 'string', value: 'Inter' });
    expect(prop(spec, 'font-family', isDefaultPrimary)?.variable?.id).toBe(VAR_FAMILY);
    expect(prop(spec, 'font-weight', isDefaultPrimary)?.value).toEqual({ type: 'number', value: 600, unit: 'none' });
    expect(prop(spec, 'font-size', isDefaultPrimary)?.value).toEqual({ type: 'number', value: 16, unit: 'px' });
    expect(prop(spec, 'line-height', isDefaultPrimary)?.value).toEqual({ type: 'number', value: 20, unit: 'px' });
  });

  it('maps the state variant and multiplies paint opacity into bound colours', () => {
    const pressed = prop(spec, 'background', (p) => p.state === 'pressed');
    expect(pressed?.variant).toEqual({ Style: 'Primary' });
    expect(pressed?.value).toEqual({ type: 'color', r: 0, g: 0.4, b: 1, a: 0.5 });
  });

  it('reports the REST paint opacity on the colour prop so writes can divide it back out', () => {
    expect(prop(spec, 'background', (p) => p.state === 'pressed')?.paintOpacity).toBe(0.5);
    expect(prop(spec, 'background', isDefaultPrimary)).not.toHaveProperty('paintOpacity');
  });

  it('keeps unmapped state values as a variant and reads strokes', () => {
    const loading = (p: FigmaSpecProp): boolean => p.variant?.State === 'Loading';
    expect(prop(spec, 'background', loading)?.state).toBe('default');
    expect(prop(spec, 'background', loading)?.variable).toBeUndefined();
    expect(prop(spec, 'border-color', loading)?.value).toEqual({ type: 'color', r: 0.2, g: 0.2, b: 0.2, a: 1 });
    expect(prop(spec, 'border-width', loading)?.value).toEqual({ type: 'number', value: 2, unit: 'px' });
    expect(prop(spec, 'opacity', loading)?.value).toEqual({ type: 'number', value: 0.8, unit: 'none' });
  });
});

describe('snapshotToSpec — other targets', () => {
  it('uses Brand mode B values', () => {
    const spec = snapshotToSpec(snapshot, catalog, { collectionId: BRAND, modeId: MODE_B });
    expect(prop(spec, 'background', isDefaultPrimary)?.value).toEqual({ type: 'color', r: 1, g: 0, b: 0, a: 1 });
    expect(prop(spec, 'radius', isDefaultPrimary)?.value).toMatchObject({ value: 12 });
    expect(prop(spec, 'font-family', isDefaultPrimary)?.value).toEqual({ type: 'string', value: 'Roboto' });
    expect(prop(spec, 'font-weight', isDefaultPrimary)?.value).toMatchObject({ value: 700 });
  });

  it('applies platform-extension overrides and ignores invalid ones', () => {
    const spec = snapshotToSpec(snapshot, catalog, { collectionId: BRAND, modeId: MODE_A, extensionCollectionId: EXT_IOS }, REST_RENDER_NOTE);
    expect(prop(spec, 'radius', isDefaultPrimary)?.value).toMatchObject({ value: 10 });
    expect(prop(spec, 'height', isDefaultPrimary)?.value).toMatchObject({ value: 44 });
    expect(spec.note).toBe(REST_RENDER_NOTE);
  });
});

const node = (over: Partial<NodeSnapshot>): NodeSnapshot => ({ id: 'n', name: 'Root', type: 'COMPONENT', visible: true, fills: [], strokes: [], boundVariables: {}, children: [], ...over });
const single = (root: NodeSnapshot, variantProps: ComponentSnapshot['variantProps'] = [], selection = {}): ComponentSnapshot => ({
  component: { key: 'k', name: 'Chip', nodeId: 'n', fileKey: 'F' }, variantProps, otherProps: [], variants: [{ selection, root }],
});
const empty: VariableCatalog = { collections: [], variables: [], overrides: {} };

describe('snapshotToSpec — edge cases', () => {
  it('keeps an unresolvable binding with a fallback ref and the literal value', () => {
    const spec = snapshotToSpec(single(node({ height: 30, boundVariables: { height: 'missing' } })), empty, { collectionId: 'c', modeId: 'm' });
    expect(prop(spec, 'height')).toMatchObject({ value: { type: 'number', value: 30, unit: 'px' }, variable: { id: 'missing', name: 'missing', collectionId: '' }, nodePath: 'Chip' });
    expect(prop(spec, 'height')?.variant).toBeUndefined();
  });

  it('emits a bound-only prop without a value when nothing resolves', () => {
    const spec = snapshotToSpec(single(node({ boundVariables: { minHeight: 'x' } })), empty, { collectionId: 'c', modeId: 'm' });
    expect(prop(spec, 'min-height')).toMatchObject({ variable: { id: 'x' } });
    expect(prop(spec, 'min-height')?.value).toBeUndefined();
  });

  it('skips padding for non auto-layout roots and invisible / non-solid paints', () => {
    const root = node({ paddingLeft: 4, layoutMode: 'NONE', fills: [{ type: 'SOLID', opacity: 1, visible: false, color: { r: 0, g: 0, b: 0, a: 1 } }, { type: 'IMAGE', opacity: 1, visible: true }] });
    const spec = snapshotToSpec(single(root), empty, { collectionId: 'c', modeId: 'm' });
    expect(prop(spec, 'padding-x')).toBeUndefined();
    expect(prop(spec, 'background')).toBeUndefined();
  });

  it('derives font weight from style names and from numeric / string weight variables', () => {
    const vars: VariableCatalog = {
      collections: [{ id: 'c', name: 'C', modes: [{ id: 'm', name: 'M' }], variableCount: 3, isExtension: false }],
      variables: [
        { id: 'w', name: 'w', collectionId: 'c', resolvedType: 'FLOAT', scopes: [], codeSyntax: {}, valuesByMode: { m: { type: 'number', value: 500 } } },
        { id: 's', name: 's', collectionId: 'c', resolvedType: 'STRING', scopes: [], codeSyntax: {}, valuesByMode: { m: { type: 'string', value: 'Wide' } } },
        { id: 'b', name: 'b', collectionId: 'c', resolvedType: 'BOOLEAN', scopes: [], codeSyntax: {}, valuesByMode: { m: { type: 'boolean', value: true } } },
      ],
      overrides: {},
    };
    const text = (bound: NodeSnapshot['boundVariables'], style = 'Medium'): NodeSnapshot =>
      node({ children: [node({ id: 't', name: 'T', type: 'TEXT', text: { fontStyle: style }, boundVariables: bound })] });
    const t = { collectionId: 'c', modeId: 'm' };
    expect(prop(snapshotToSpec(single(text({})), vars, t), 'font-weight')?.value).toMatchObject({ value: 500 });
    expect(prop(snapshotToSpec(single(text({ fontWeight: 'w' }, 'Unknown')), vars, t), 'font-weight')?.value).toEqual({ type: 'number', value: 500, unit: 'none' });
    expect(prop(snapshotToSpec(single(text({ fontStyle: 's' }, 'Bold')), vars, t), 'font-weight')?.value).toMatchObject({ value: 700 });
    expect(prop(snapshotToSpec(single(text({ opacity: 'b' })), vars, t), 'opacity')?.value).toBeUndefined();
    expect(prop(snapshotToSpec(single(text({}, 'Odd')), vars, t), 'font-weight')).toBeUndefined();
  });

  it('leaves a state prop as-is when its value is unmapped, and handles a state default that stays', () => {
    const spec = snapshotToSpec(single(node({ opacity: 1 }), [{ name: 'Status', values: ['Busy', 'Hover'], defaultValue: 'Busy' }], { Status: 'Busy' }), empty, { collectionId: 'c', modeId: 'm' });
    expect(spec.variantProps).toEqual([{ name: 'Status', values: ['Busy'], defaultValue: 'Busy' }]);
    expect(spec.props[0]).toMatchObject({ state: 'default', variant: { Status: 'Busy' } });
    const noValue = snapshotToSpec(single(node({ opacity: 1 }), [{ name: 'State', values: ['Hover'] }], { Size: 'sm' }), empty, { collectionId: 'c', modeId: 'm' });
    expect(noValue.variantProps).toEqual([]);
    expect(noValue.props[0]).toMatchObject({ state: 'default', variant: { Size: 'sm' } });
  });
});

describe('findFirstText', () => {
  it('skips invisible subtrees and returns undefined without text', () => {
    const root = node({ children: [node({ visible: false, children: [node({ id: 'hidden', type: 'TEXT' })] }), node({ name: 'Frame' })] });
    expect(findFirstText(root)).toBeUndefined();
  });
});

describe('a layer that hugs its content', () => {
  const raw = { id: '9:1', type: 'COMPONENT', name: 'Card', layoutMode: 'VERTICAL', size: { x: 240, y: 53 }, layoutSizingHorizontal: 'FIXED', layoutSizingVertical: 'HUG' };
  const sizes = (extra: object) => snapshotToSpec(restNodeToSnapshot({ ...raw, ...extra }, SUMMARY), catalog, { collectionId: BRAND, modeId: MODE_A }).props;
  const hugs = (props: readonly FigmaSpecProp[], field: SpecField) => props.find((p) => p.field === field)?.hugs;
  it('marks only the side that hugs', () => {
    expect([hugs(sizes({}), 'height'), hugs(sizes({}), 'width')]).toEqual([true, undefined]);
  });
  it('does not mark a side that a variable sets', () => {
    expect(hugs(sizes({ boundVariables: { size: { y: { type: 'VARIABLE_ALIAS', id: VAR_PRIMARY } } } }), 'height')).toBeUndefined();
  });
});
