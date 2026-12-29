import { afterEach, describe, expect, it, vi } from 'vitest';
import { installFakeInspect } from '../testing/fakeInspect';
import type { FakeInspect } from '../testing/fakeInspect';
import { BRAND_ID, buttonScene, EXT_ID, MODE_A, MODE_B, variablesSetup } from '../testing/inspectScene';
import { createInspectHandlers } from '../handlers/inspect';

afterEach(() => { vi.unstubAllGlobals(); });

const HUG = { layoutSizingHorizontal: 'HUG', layoutSizingVertical: 'FIXED' };
/** Button hugs its label, which is narrower in mode B. */
function setup(root: Record<string, unknown> = HUG): FakeInspect {
  const { set } = buttonScene();
  set.children?.forEach((c) => Object.assign(c, root));
  const { collections, opts } = variablesSetup();
  return installFakeInspect({
    collections, scene: [set], ...opts,
    sizeInModes: (own, modes) => (modes.includes(MODE_B) ? { width: 78, height: 30 } : own),
  });
}
const inspect = async (target: { modeId: string; extensionCollectionId?: string }) => {
  const spec = await createInspectHandlers()['figma:inspect']({ nodeId: '10:0', target: { collectionId: BRAND_ID, ...target } });
  return (field: string) => spec.props.filter((p) => p.field === field).map((p) => (p.value?.type === 'number' ? p.value.value : undefined));
};

describe('sizes of a layer that hugs its content', () => {
  it('are measured in the mode that is read, and leave nothing behind', async () => {
    const fake = setup();
    const values = await inspect({ modeId: MODE_B });
    expect(values('width')).toEqual([78, 78, 78]);
    // The height is set by a variable, not by the content.
    expect(values('height')).toEqual([48, 48, 48]);
    expect(fake.instances.map((i) => [i.x, i.removed])).toEqual([[-100_000, true], [-100_000, true], [-100_000, true]]);
  });
  it('are measured in the mode of the platform extension too', async () => {
    const fake = setup();
    await inspect({ modeId: MODE_A, extensionCollectionId: EXT_ID });
    expect(fake.instances[0].setExplicitVariableModeForCollection.mock.calls.map(([c, m]) => [(c as { id: string }).id, m])).toEqual([[BRAND_ID, MODE_A], [EXT_ID, `${EXT_ID}-m0`]]);
  });
  it('are taken as they are when the layer already is in that mode, or does not hug', async () => {
    const same = setup({ ...HUG, resolvedVariableModes: { [BRAND_ID]: MODE_B } });
    expect((await inspect({ modeId: MODE_B }))('width')).toEqual([120, 120, 120]);
    expect(same.instances).toEqual([]);
    const fixed = setup({ layoutSizingHorizontal: 'FIXED', layoutSizingVertical: 'FIXED' });
    expect((await inspect({ modeId: MODE_B }))('width')).toEqual([120, 120, 120]);
    expect(fixed.instances).toEqual([]);
  });
  it('stay as they are when they cannot be measured, and still nothing is left behind', async () => {
    const fake = setup();
    const node = (await fake.getNodeByIdAsync('10:0')) as { children: { createInstance: () => { setExplicitVariableModeForCollection: ReturnType<typeof vi.fn> } }[] };
    node.children.forEach((c) => {
      const create = c.createInstance;
      c.createInstance = () => { const i = create(); i.setExplicitVariableModeForCollection.mockImplementation(() => { throw new Error('unloaded font'); }); return i; };
    });
    expect((await inspect({ modeId: MODE_B }))('width')).toEqual([120, 120, 120]);
    expect(fake.instances.map((i) => i.removed)).toEqual([true, true, true]);
    setup();
    expect((await inspect({ modeId: MODE_A, extensionCollectionId: 'gone' }))('width')).toEqual([120, 120, 120]);
  });
});
