import { afterEach, describe, expect, it, vi } from 'vitest';
import { createLibraryHandlers, friendlyExtendError, toCollectionSummary } from './library';
import { fakeCollection, installFakeFigma } from '../testing/fakeFigma';
import type { FakeNode } from '../testing/fakeFigma';

afterEach(() => {
  vi.unstubAllGlobals();
});

const semantic = (): ReturnType<typeof fakeCollection> =>
  fakeCollection({
    id: 'VariableCollectionId:1:2',
    name: 'Semantic',
    modes: [
      { modeId: '1:0', name: 'Light' },
      { modeId: '1:1', name: 'Dark' },
    ],
    variableIds: ['VariableID:1:10', 'VariableID:1:11', 'VariableID:1:12'],
  });

describe('toCollectionSummary', () => {
  it('maps a plain VariableCollection', () => {
    const c = semantic();
    expect(toCollectionSummary(c)).toEqual({
      id: 'VariableCollectionId:1:2',
      key: 'key_VariableCollectionId:1:2',
      name: 'Semantic',
      modes: [
        { id: '1:0', name: 'Light' },
        { id: '1:1', name: 'Dark' },
      ],
      variableCount: 3,
      isExtension: false,
      remote: false,
      hiddenFromPublishing: false,
    });
  });

  it('maps an ExtendedVariableCollection with overrides', () => {
    const parent = semantic();
    const ext = fakeCollection({
      id: 'VariableCollectionId:9:1',
      name: 'Semantic / iOS',
      parent,
      variableOverrides: {
        'VariableID:1:10': { '9:0': { r: 0, g: 0, b: 1, a: 1 }, '9:1': { r: 1, g: 1, b: 1, a: 1 } },
        'VariableID:1:11': { '9:0': 12 },
      },
    });
    const s = toCollectionSummary(ext);
    expect(s.isExtension).toBe(true);
    expect(s.parentId).toBe('VariableCollectionId:1:2');
    expect(s.rootId).toBe('VariableCollectionId:1:2');
    expect(s.overrideCount).toBe(3);
    expect(s.modes).toEqual([
      { id: 'VariableCollectionId:9:1-m0', name: 'Light', parentModeId: '1:0' },
      { id: 'VariableCollectionId:9:1-m1', name: 'Dark', parentModeId: '1:1' },
    ]);
  });

  it('does not mutate its input and tolerates missing optional fields', () => {
    const input = Object.freeze({
      id: 'c1',
      name: 'Odd',
      modes: Object.freeze([Object.freeze({ modeId: 'm', name: 'M' })]),
      variableIds: Object.freeze([] as string[]),
      isExtension: true,
    });
    const s = toCollectionSummary(input);
    expect(s).toEqual({ id: 'c1', name: 'Odd', modes: [{ id: 'm', name: 'M' }], variableCount: 0, isExtension: true, overrideCount: 0 });
  });
});

describe('friendlyExtendError', () => {
  it('maps enterprise plan errors', () => {
    expect(friendlyExtendError(new Error('in extend: Cannot create extended collections outside of enterprise plan.'))).toBe(
      'Extended collections need a Figma Enterprise plan.',
    );
  });
  it('maps local collection errors', () => {
    expect(friendlyExtendError(new Error('Cannot extend a local collection that is not published'))).toMatch(/can't be extended/);
  });
  it('passes other errors through', () => {
    expect(friendlyExtendError(new Error('boom'))).toBe('Could not create the extension: boom');
    expect(friendlyExtendError('weird')).toBe('Could not create the extension: weird');
  });
});

describe('createLibraryHandlers.localSummary', () => {
  it('counts sets and standalone components and lists collections parents first', async () => {
    const parent = semantic();
    const ext = fakeCollection({ name: 'Semantic / Android', parent });
    const nodes: FakeNode[] = [
      { id: '1', type: 'COMPONENT_SET', parent: { type: 'PAGE' } },
      { id: '2', type: 'COMPONENT', parent: { type: 'COMPONENT_SET' } },
      { id: '3', type: 'COMPONENT', parent: { type: 'COMPONENT_SET' } },
      { id: '4', type: 'COMPONENT', parent: { type: 'FRAME' } },
      { id: '5', type: 'COMPONENT', parent: null },
    ];
    const fake = installFakeFigma({ fileName: 'Acme DS', fileKey: 'abc123', nodes, collections: [ext, parent] });
    const summary = await createLibraryHandlers().localSummary();
    expect(fake.loadAllPagesAsync).toHaveBeenCalledOnce();
    expect(fake.root.findAllWithCriteria).toHaveBeenCalledWith({ types: ['COMPONENT', 'COMPONENT_SET'] });
    expect(summary.fileName).toBe('Acme DS');
    expect(summary.fileKey).toBe('abc123');
    expect(summary.componentSetCount).toBe(1);
    expect(summary.componentCount).toBe(2);
    expect(summary.collections.map((c) => c.name)).toEqual(['Semantic', 'Semantic / Android']);
  });

  it('omits fileKey when unavailable', async () => {
    installFakeFigma({});
    const summary = await createLibraryHandlers().localSummary();
    expect(summary).toEqual({ fileName: 'Acme Design System', componentCount: 0, componentSetCount: 0, collections: [], components: [] });
  });
});

describe('createLibraryHandlers.createExtension', () => {
  it('extends the parent collection', async () => {
    const parent = semantic();
    const fake = installFakeFigma({ collections: [parent] });
    const s = await createLibraryHandlers().createExtension(parent.id, '  Semantic / iOS ');
    expect(fake.variables.getVariableCollectionByIdAsync).toHaveBeenCalledWith(parent.id);
    expect(s.name).toBe('Semantic / iOS');
    expect(s.isExtension).toBe(true);
    expect(s.parentId).toBe(parent.id);
    expect(s.modes.map((m) => m.parentModeId)).toEqual(['1:0', '1:1']);
  });

  it('rejects bad input and unknown collections', async () => {
    installFakeFigma({ collections: [semantic()] });
    const h = createLibraryHandlers();
    await expect(h.createExtension('', 'x')).rejects.toThrow('Choose a collection to extend.');
    await expect(h.createExtension('VariableCollectionId:1:2', '   ')).rejects.toThrow('Enter a name for the extension.');
    await expect(h.createExtension('nope', 'x')).rejects.toThrow('Collection not found. It may have been deleted.');
    await expect(h.createExtension(42 as unknown as string, 'x')).rejects.toThrow('Choose a collection to extend.');
  });

  it('maps enterprise plan errors', async () => {
    const parent = semantic();
    installFakeFigma({
      collections: [parent],
      extendError: new Error('in extend: Cannot create extended collections outside of enterprise plan.'),
    });
    await expect(createLibraryHandlers().createExtension(parent.id, 'iOS')).rejects.toThrow(
      'Extended collections need a Figma Enterprise plan.',
    );
  });
});

import { toComponentList } from './library';
describe('toComponentList', () => {
  it('keeps sets and standalone components, drops variants', () => {
    const list = toComponentList([
      { id: '1', type: 'COMPONENT_SET', name: 'Button', key: 'k1' },
      { id: '2', type: 'COMPONENT', name: 'Size=md', parent: { type: 'COMPONENT_SET' } },
      { id: '3', type: 'COMPONENT', name: 'Divider', description: 'Line', parent: { type: 'FRAME' } },
    ], 'FILE');
    expect(list).toEqual([
      { key: 'k1', name: 'Button', nodeId: '1', fileKey: 'FILE', setName: 'Button' },
      { key: '3', name: 'Divider', nodeId: '3', fileKey: 'FILE', description: 'Line' },
    ]);
  });
});
