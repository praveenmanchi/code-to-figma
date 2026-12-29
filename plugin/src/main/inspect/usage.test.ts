import { afterEach, describe, expect, it, vi } from 'vitest';
import { installFakeInspect } from '../testing/fakeInspect';
import type { FakeSceneNode } from '../testing/fakeInspect';
import { aliasIds, boundIdsDeep, variableUsage } from './usage';

afterEach(() => {
  vi.unstubAllGlobals();
});

const alias = (id: string): { type: 'VARIABLE_ALIAS'; id: string } => ({ type: 'VARIABLE_ALIAS', id });

describe('aliasIds', () => {
  it('collects aliases from single values, arrays and nested records', () => {
    expect(aliasIds({ width: alias('a'), fontSize: [alias('b')], componentProperties: { x: alias('c') } })).toEqual(['a', 'b', 'c']);
    expect(aliasIds('x')).toEqual([]);
    expect(aliasIds([[[[[[alias('deep')]]]]]])).toEqual([]);
  });
});

describe('boundIdsDeep', () => {
  it('includes paint-level bindings and descendants', () => {
    const ids = boundIdsDeep({
      boundVariables: { height: alias('h') },
      fills: [{ boundVariables: { color: alias('f') } }, 'junk'],
      strokes: [{ boundVariables: { color: alias('s') } }],
      children: [{ boundVariables: { fontFamily: [alias('t')] }, fills: 'mixed' }],
    });
    expect([...ids].sort()).toEqual(['f', 'h', 's', 't']);
  });
});

describe('variableUsage', () => {
  it('uses the set name for variants and the component name otherwise, sorted and unique', async () => {
    const scene: FakeSceneNode[] = [
      { id: 's', type: 'COMPONENT_SET', name: 'Button', children: [
        { id: 'v1', type: 'COMPONENT', name: 'A', boundVariables: { height: alias('x') } },
        { id: 'v2', type: 'COMPONENT', name: 'B', boundVariables: { height: alias('x') } },
      ] },
      { id: 'c', type: 'COMPONENT', name: 'Avatar', fills: [{ boundVariables: { color: alias('x') } }] },
      { id: 'n', type: 'COMPONENT', boundVariables: { width: alias('y') } } as unknown as FakeSceneNode,
    ];
    installFakeInspect({ scene });
    expect(await variableUsage(['x', 'y', 'z'])).toEqual({ x: ['Avatar', 'Button'], y: [''] });
  });

  it('returns {} for no ids without loading pages, and validates input', async () => {
    const fake = installFakeInspect();
    expect(await variableUsage([])).toEqual({});
    expect(fake.loadAllPagesAsync).not.toHaveBeenCalled();
    await expect(variableUsage(undefined as unknown as string[])).rejects.toThrow(/must be a list/);
  });
});
