import { afterEach, describe, expect, it, vi } from 'vitest';
import { installFakeInspect } from '../testing/fakeInspect';
import { BRAND_ID, buttonScene, EXT_ID, MODE_A, variablesSetup } from '../testing/inspectScene';
import { pickVariant, renderVariant } from './render';

afterEach(() => {
  vi.unstubAllGlobals();
});

function setup(extra: Parameters<typeof installFakeInspect>[0] = {}) {
  const { set, standalone } = buttonScene();
  const { collections } = variablesSetup();
  return { fake: installFakeInspect({ collections, scene: [set, standalone], ...extra }), set };
}

describe('pickVariant', () => {
  it('matches case-insensitively, ignores unknown keys and falls back to the default variant', () => {
    const { set } = setup();
    expect(pickVariant(set, { Style: 'Primary', State: 'pressed', Unknown: 'x' }).id).toBe('10:2');
    expect(pickVariant(set, { Style: 'Tertiary' }).id).toBe('10:1');
    expect(pickVariant(set, undefined).id).toBe('10:1');
    expect(pickVariant({ ...set, defaultVariant: undefined }, {}).id).toBe('10:1');
  });
  it('uses the default variant, not children[0], when the wanted prop is not in the set', () => {
    const { set } = setup();
    const children = (set as unknown as { children: readonly { id: string }[] }).children;
    const last = children[children.length - 1];
    expect(pickVariant({ ...set, defaultVariant: last }, { Size: 'lg' }).id).toBe(last.id);
  });
  it('returns a component as-is and rejects empty sets', () => {
    expect(pickVariant({ id: 'c', type: 'COMPONENT' }, { a: 'b' }).id).toBe('c');
    expect(() => pickVariant({ id: 's', type: 'COMPONENT_SET', children: [] }, undefined)).toThrow(/no variants/);
  });
});

describe('renderVariant', () => {
  it('renders a standalone component with only the brand mode', async () => {
    const { fake } = setup();
    const res = await renderVariant('20:0', undefined, { collectionId: BRAND_ID, modeId: MODE_A });
    expect(res).toMatchObject({ width: 80, height: 40 });
    expect(fake.instances[0].setExplicitVariableModeForCollection).toHaveBeenCalledTimes(1);
    expect(fake.instances[0].removed).toBe(true);
  });

  it('removes the instance when the brand collection is missing', async () => {
    const { fake } = setup();
    await expect(renderVariant('10:0', undefined, { collectionId: 'nope', modeId: MODE_A })).rejects.toThrow(/Brand collection was not found/);
    expect(fake.instances[0].removed).toBe(true);
  });

  it('removes the instance when the extension is missing or has no matching mode', async () => {
    const { fake } = setup();
    await expect(renderVariant('10:0', undefined, { collectionId: BRAND_ID, modeId: MODE_A, extensionCollectionId: 'nope' })).rejects.toThrow(/extension was not found/);
    await expect(renderVariant('10:0', undefined, { collectionId: BRAND_ID, modeId: 'other', extensionCollectionId: EXT_ID })).rejects.toThrow(/has no mode for the selected brand/);
    expect(fake.instances.map((i) => i.removed)).toEqual([true, true]);
  });

  it('rejects components that cannot be instantiated', async () => {
    const { set } = setup();
    set.children?.forEach((c) => delete c.createInstance);
    await expect(renderVariant('10:0', undefined, { collectionId: BRAND_ID, modeId: MODE_A })).rejects.toThrow(/cannot be instantiated/);
  });

  it('reports 0 size when the instance has no dimensions', async () => {
    const { fake } = setup();
    const node = (await fake.getNodeByIdAsync('20:0')) as Record<string, unknown>;
    delete node.width;
    delete node.height;
    expect(await renderVariant('20:0', undefined, { collectionId: BRAND_ID, modeId: MODE_A })).toMatchObject({ width: 0, height: 0 });
  });
});

describe('pickVariant — state values by meaning (finding 34)', () => {
  it('picks State=Active for Pressed and State=Hovered for Hover, like REST mode', () => {
    const { set } = setup();
    const kids = set.children ?? [];
    kids[0].variantProperties = { Style: 'Primary', State: 'Rest' };
    kids[1].variantProperties = { Style: 'Primary', State: 'Active' };
    kids[2].variantProperties = { Style: 'Primary', State: 'Hovered' };
    expect(pickVariant(set, { Style: 'Primary', State: 'Pressed' }).id).toBe('10:2');
    expect(pickVariant(set, { Style: 'Primary', State: 'Hover' }).id).toBe('10:3');
  });
  it('matches a wanted State against a state prop named Status', () => {
    const { set } = setup();
    const kids = set.children ?? [];
    kids[0].variantProperties = { Style: 'Primary', Status: 'Default' };
    kids[1].variantProperties = { Style: 'Primary', Status: 'Pressed' };
    expect(pickVariant(set, { State: 'Pressed' }).id).toBe('10:2');
  });
});
