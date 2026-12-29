import { describe, expect, it } from 'vitest';
import { collectVariableIds, parseVariantName, stripPropertyId } from './snapshot';
import type { ComponentSnapshot, NodeSnapshot } from './snapshot';
import { SUMMARY } from './testFixtures';

const node = (over: Partial<NodeSnapshot>): NodeSnapshot => ({ id: 'n', name: 'n', type: 'FRAME', visible: true, fills: [], strokes: [], boundVariables: {}, children: [], ...over });

describe('stripPropertyId', () => {
  it('removes the #id suffix only when it is a suffix', () => {
    expect(stripPropertyId('Has icon#12:0')).toBe('Has icon');
    expect(stripPropertyId('#hash')).toBe('#hash');
    expect(stripPropertyId('Plain')).toBe('Plain');
  });
});

describe('parseVariantName', () => {
  it('parses key=value pairs and trims', () => {
    expect(parseVariantName('Style=Primary,  State = Hover')).toEqual({ Style: 'Primary', State: 'Hover' });
  });
  it('ignores parts without a key or "="', () => {
    expect(parseVariantName('Button, =x, a=b=c, Size=sm')).toEqual({ Size: 'sm' });
    expect(parseVariantName('')).toEqual({});
  });
});

describe('collectVariableIds', () => {
  it('collects field and paint bindings across variants, unique and in order', () => {
    const snap: ComponentSnapshot = {
      component: SUMMARY,
      variantProps: [],
      otherProps: [],
      variants: [
        { selection: {}, root: node({ boundVariables: { height: 'a' }, fills: [{ type: 'SOLID', opacity: 1, visible: true, variableId: 'b' }], children: [node({ strokes: [{ type: 'SOLID', opacity: 1, visible: true, variableId: 'c' }], boundVariables: { fontSize: 'a' } })] }) },
        { selection: {}, root: node({ fills: [{ type: 'SOLID', opacity: 1, visible: true }] }) },
      ],
    };
    expect(collectVariableIds(snap)).toEqual(['a', 'b', 'c']);
  });
});
