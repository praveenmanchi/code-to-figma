import { afterEach, describe, expect, it, vi } from 'vitest';
import { installFakeInspect } from '../testing/fakeInspect';
import { buttonScene } from '../testing/inspectScene';
import { getComponentNode, selectionOf, snapshotFromNode, variantChildren } from './componentSnapshot';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getComponentNode', () => {
  it('validates the id', async () => {
    installFakeInspect();
    await expect(getComponentNode('')).rejects.toThrow(/Choose a component/);
    await expect(getComponentNode(3 as unknown as string)).rejects.toThrow(/Choose a component/);
  });
});

describe('selectionOf / variantChildren', () => {
  it('prefers variantProperties and falls back to the name', () => {
    expect(selectionOf({ variantProperties: { Size: 'sm', Bad: 3 } })).toEqual({ Size: 'sm' });
    expect(selectionOf({ variantProperties: null, name: 'Size=lg' })).toEqual({ Size: 'lg' });
    expect(selectionOf({ variantProperties: {} })).toEqual({});
  });
  it('lists component children only', () => {
    expect(variantChildren({ children: [{ type: 'COMPONENT' }, { type: 'FRAME' }, null] })).toHaveLength(1);
    expect(variantChildren({})).toEqual([]);
  });
});

describe('snapshotFromNode', () => {
  it('reads a standalone component with a local file key fallback', async () => {
    const { standalone } = buttonScene();
    installFakeInspect({ scene: [standalone] });
    const snap = snapshotFromNode(await getComponentNode('20:0'));
    expect(snap.component).toEqual({ key: '20:0', name: 'Badge', nodeId: '20:0', fileKey: 'local' });
    expect(snap.otherProps).toEqual(['Text']);
    expect(snap.variants).toHaveLength(1);
    expect(snap.variants[0].selection).toEqual({});
    expect(snap.variants[0].root.fills).toEqual([]);
  });

  it('reads a single variant with its set name and selection', async () => {
    const { set } = buttonScene();
    installFakeInspect({ fileKey: 'F', scene: [set] });
    const snap = snapshotFromNode(await getComponentNode('10:2'));
    expect(snap.component.setName).toBe('Button');
    expect(snap.variants[0].selection).toEqual({ Style: 'Primary', State: 'Pressed' });
  });

  it('tolerates componentPropertyDefinitions that throw (variants) and unnamed nodes', () => {
    installFakeInspect();
    const node = { id: 'v', type: 'COMPONENT', get componentPropertyDefinitions(): never { throw new Error('variant'); } };
    const snap = snapshotFromNode(node);
    expect(snap.otherProps).toEqual([]);
    expect(snap.component.name).toBe('');
  });
});
