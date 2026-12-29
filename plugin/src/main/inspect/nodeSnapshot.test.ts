import { describe, expect, it } from 'vitest';
import { MIXED } from '../testing/fakeInspect';
import { pluginNodeSnapshot, pluginPaints, pluginText } from './nodeSnapshot';

describe('pluginPaints', () => {
  it('reads paints and treats mixed as none', () => {
    expect(pluginPaints(MIXED)).toEqual([]);
    expect(pluginPaints([{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }, null])).toEqual([{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 1 }, opacity: 1, visible: true }]);
  });
});

describe('pluginText', () => {
  it('reads px and percent line heights and drops AUTO / mixed values', () => {
    expect(pluginText({ fontName: { family: 'Inter', style: 'Bold' }, fontSize: 14, fontWeight: 700, lineHeight: { unit: 'PIXELS', value: 18 } })).toEqual({
      fontFamily: 'Inter', fontStyle: 'Bold', fontWeight: 700, fontSize: 14, lineHeightPx: 18,
    });
    expect(pluginText({ fontSize: 10, lineHeight: { unit: 'PERCENT', value: 150 } }).lineHeightPx).toBe(15);
    expect(pluginText({ fontSize: 10, lineHeight: { unit: 'AUTO' } }).lineHeightPx).toBeUndefined();
    expect(pluginText({ fontSize: MIXED, fontName: MIXED, lineHeight: { unit: 'PERCENT', value: 150 } })).toEqual({});
    expect(pluginText({ lineHeight: MIXED })).toEqual({});
  });
});

describe('pluginNodeSnapshot', () => {
  it('returns null for non-nodes', () => {
    expect(pluginNodeSnapshot(null)).toBeNull();
    expect(pluginNodeSnapshot({ id: 'x' })).toBeNull();
  });

  it('reads geometry, falls back to topLeftRadius for mixed radius, and skips padding without auto layout', () => {
    const snap = pluginNodeSnapshot({
      id: '1', type: 'FRAME', name: 'Box', width: 10, height: 20, minHeight: null, cornerRadius: MIXED, topLeftRadius: 4,
      layoutMode: 'NONE', paddingLeft: 8, strokeWeight: MIXED, visible: false,
      children: [{ id: '2', type: 'TEXT', fontSize: 12 }, 'junk'],
    });
    expect(snap).toMatchObject({ id: '1', name: 'Box', width: 10, height: 20, cornerRadius: 4, layoutMode: 'NONE', visible: false });
    expect(snap?.minHeight).toBeUndefined();
    expect(snap?.paddingLeft).toBeUndefined();
    expect(snap?.strokeWeight).toBeUndefined();
    expect(snap?.children).toHaveLength(1);
    expect(snap?.children[0].text).toEqual({ fontSize: 12 });
    expect(snap?.children[0].name).toBe('');
  });

  it('reads auto-layout spacing and field bindings', () => {
    const snap = pluginNodeSnapshot({ id: '1', type: 'COMPONENT', layoutMode: 'VERTICAL', layoutSizingVertical: 'HUG', paddingLeft: 8, itemSpacing: 4, boundVariables: { itemSpacing: { type: 'VARIABLE_ALIAS', id: 'g' } } });
    expect(snap).toMatchObject({ layoutMode: 'VERTICAL', layoutSizingVertical: 'HUG', paddingLeft: 8, itemSpacing: 4, boundVariables: { itemSpacing: 'g' } });
    expect(pluginNodeSnapshot({ id: '1', type: 'FRAME' })?.layoutMode).toBeUndefined();
  });

  it('stops at the maximum depth', () => {
    let node: Record<string, unknown> = { id: 'leaf', type: 'FRAME' };
    for (let i = 0; i < 40; i++) node = { id: `n${i}`, type: 'FRAME', children: [node] };
    let depth = 0;
    for (let cur = pluginNodeSnapshot(node); cur && cur.children.length > 0; cur = cur.children[0]) depth += 1;
    expect(depth).toBe(32);
  });
});
