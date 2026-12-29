import { describe, expect, it } from 'vitest';
import {
  aliasId,
  propertyDefinitions,
  restBoundVariables,
  restNodeSnapshot,
  restNodeToSnapshot,
  restPaint,
  restText,
} from './restNodes';
import { BUTTON_SET, SUMMARY, VAR_FAMILY, VAR_HEIGHT, VAR_PRIMARY, VAR_RADIUS, VAR_WEIGHT } from './testFixtures';

describe('aliasId / restPaint', () => {
  it('reads single aliases and the first alias of arrays', () => {
    expect(aliasId({ type: 'VARIABLE_ALIAS', id: 'a' })).toBe('a');
    expect(aliasId([{ id: 'b' }, { id: 'c' }])).toBe('b');
    expect(aliasId([])).toBeUndefined();
    expect(aliasId('a')).toBeUndefined();
  });

  it('reads solid paints with defaults and bindings', () => {
    expect(restPaint({ type: 'SOLID', color: { r: 1, g: 0, b: 0 }, boundVariables: { color: { id: 'v' } } })).toEqual({
      type: 'SOLID', color: { r: 1, g: 0, b: 0, a: 1 }, opacity: 1, visible: true, variableId: 'v',
    });
    expect(restPaint({ type: 'GRADIENT_LINEAR', visible: false, opacity: 0.3 })).toEqual({ type: 'GRADIENT_LINEAR', opacity: 0.3, visible: false });
    expect(restPaint({ color: {} })).toBeNull();
    expect(restPaint(null)).toBeNull();
  });
});

describe('restBoundVariables', () => {
  it('maps size.x/y, rectangle radii and text arrays', () => {
    expect(
      restBoundVariables({
        size: { x: { id: 'w' }, y: { id: 'h' } },
        rectangleCornerRadii: { RECTANGLE_TOP_LEFT_CORNER_RADIUS: { id: 'r' } },
        fontSize: [{ id: 'fs' }],
        paddingLeft: { id: 'pl' },
      }),
    ).toEqual({ width: 'w', height: 'h', cornerRadius: 'r', fontSize: 'fs', paddingLeft: 'pl' });
  });
  it('prefers direct width/height and cornerRadius/topLeftRadius names', () => {
    expect(restBoundVariables({ width: { id: 'w2' }, topLeftRadius: { id: 'tl' } })).toEqual({ width: 'w2', cornerRadius: 'tl' });
    expect(restBoundVariables({ cornerRadius: { id: 'cr' } })).toEqual({ cornerRadius: 'cr' });
    expect(restBoundVariables(undefined)).toEqual({});
  });
});

describe('restText', () => {
  it('reads absolute line height', () => {
    expect(restText({ fontFamily: 'Inter', fontStyle: 'Bold', fontWeight: 700, fontSize: 14, lineHeightPx: 18 })).toEqual({
      fontFamily: 'Inter', fontStyle: 'Bold', fontWeight: 700, fontSize: 14, lineHeightPx: 18,
    });
  });
  it('derives line height from percent font size, and drops intrinsic', () => {
    expect(restText({ fontSize: 10, lineHeightPercentFontSize: 150 }).lineHeightPx).toBe(15);
    expect(restText({ fontSize: 10, lineHeightPx: 12, lineHeightUnit: 'INTRINSIC_%' }).lineHeightPx).toBeUndefined();
    expect(restText({ lineHeightPercentFontSize: 150 }).lineHeightPx).toBeUndefined();
    expect(restText(null)).toEqual({});
  });
});

describe('restNodeSnapshot', () => {
  it('returns null for malformed nodes', () => {
    expect(restNodeSnapshot({ id: 1, type: 'FRAME' })).toBeNull();
    expect(restNodeSnapshot('x')).toBeNull();
  });

  it('defaults padding to 0 for auto layout and omits it otherwise', () => {
    const auto = restNodeSnapshot({ id: '1', type: 'FRAME', layoutMode: 'VERTICAL', paddingTop: 4 });
    expect(auto).toMatchObject({ layoutMode: 'VERTICAL', paddingTop: 4, paddingLeft: 0, itemSpacing: 0, name: '', opacity: 1 });
    const none = restNodeSnapshot({ id: '1', type: 'FRAME', layoutMode: 'NONE', paddingTop: 4 });
    expect(none?.layoutMode).toBe('NONE');
    expect(none?.paddingTop).toBeUndefined();
    expect(restNodeSnapshot({ id: '1', type: 'FRAME' })?.layoutMode).toBeUndefined();
  });

  it('reads size, radii array and stroke weight default', () => {
    const n = restNodeSnapshot({ id: '1', type: 'RECTANGLE', size: { x: 10, y: 20 }, rectangleCornerRadii: [3, 4, 5, 6], strokes: [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }] });
    expect(n).toMatchObject({ width: 10, height: 20, cornerRadius: 3, strokeWeight: 1 });
    expect(restNodeSnapshot({ id: '1', type: 'RECTANGLE', strokeWeight: 2 })?.strokeWeight).toBe(2);
  });

  it('stops at the maximum depth', () => {
    let node: Record<string, unknown> = { id: 'leaf', type: 'FRAME' };
    for (let i = 0; i < 40; i++) node = { id: `n${i}`, type: 'FRAME', children: [node] };
    let depth = 0;
    let cur = restNodeSnapshot(node);
    while (cur && cur.children.length > 0) {
      depth += 1;
      cur = cur.children[0];
    }
    expect(depth).toBe(32);
  });
});

describe('propertyDefinitions', () => {
  it('splits variant props and strips ids from the others', () => {
    expect(propertyDefinitions(BUTTON_SET.componentPropertyDefinitions)).toEqual({
      variantProps: [
        { name: 'Style', values: ['Primary', 'Secondary'], defaultValue: 'Primary' },
        { name: 'State', values: ['Default', 'Hover', 'Pressed', 'Disabled', 'Loading'], defaultValue: 'Default' },
      ],
      otherProps: ['Has icon', 'Label'],
    });
    expect(propertyDefinitions({ X: { type: 'VARIANT' }, bad: 3 })).toEqual({ variantProps: [{ name: 'X', values: [] }], otherProps: [] });
    expect(propertyDefinitions(undefined)).toEqual({ variantProps: [], otherProps: [] });
  });
});

describe('restNodeToSnapshot', () => {
  it('builds one variant per component child with parsed selections', () => {
    const snap = restNodeToSnapshot(BUTTON_SET, SUMMARY);
    expect(snap.component).toBe(SUMMARY);
    expect(snap.otherProps).toEqual(['Has icon', 'Label']);
    expect(snap.variants.map((v) => v.selection)).toEqual([
      { Style: 'Primary', State: 'Default' },
      { Style: 'Primary', State: 'Pressed' },
      { Style: 'Secondary', State: 'Loading' },
    ]);
    const root = snap.variants[0].root;
    expect(root).toMatchObject({ width: 120, height: 44, cornerRadius: 8, paddingLeft: 16, boundVariables: { cornerRadius: VAR_RADIUS, height: VAR_HEIGHT } });
    expect(root.fills[0].variableId).toBe(VAR_PRIMARY);
    const label = root.children[1].children[0];
    expect(label.text).toEqual({ fontFamily: 'Inter', fontWeight: 600, fontSize: 16, lineHeightPx: 20 });
    expect(label.boundVariables).toEqual({ fontFamily: VAR_FAMILY, fontWeight: VAR_WEIGHT });
  });

  it('infers variant props from children when definitions are missing', () => {
    const doc = { id: 's', type: 'COMPONENT_SET', children: [{ id: 'a', type: 'COMPONENT', name: 'Size=sm' }, { id: 'b', type: 'COMPONENT', name: 'Size=lg' }, { id: 'c', type: 'COMPONENT' }] };
    expect(restNodeToSnapshot(doc, SUMMARY).variantProps).toEqual([{ name: 'Size', values: ['sm', 'lg'] }]);
    expect(restNodeToSnapshot({ id: 's', type: 'COMPONENT_SET' }, SUMMARY).variants).toEqual([]);
  });

  it('treats a standalone component as one default variant', () => {
    const snap = restNodeToSnapshot({ id: 'c', type: 'COMPONENT', name: 'Badge', componentPropertyDefinitions: { 'Text#1:2': { type: 'TEXT' } } }, SUMMARY);
    expect(snap.variants).toHaveLength(1);
    expect(snap.variants[0].selection).toEqual({});
    expect(snap.otherProps).toEqual(['Text']);
  });

  it('rejects other node types', () => {
    expect(() => restNodeToSnapshot({ id: 'f', type: 'FRAME' }, SUMMARY)).toThrow(/component or component set/);
  });
});
