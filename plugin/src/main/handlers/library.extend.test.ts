import { afterEach, describe, expect, it, vi } from 'vitest';
import { probeExtend } from './diagnostics';
import { createLibraryHandlers } from './library';
import { fakeCollection, installFakeFigma } from '../testing/fakeFigma';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('library:create-extension — library collections (finding 10)', () => {
  it('extends a remote collection by key instead of calling extend()', async () => {
    const lib = fakeCollection({ id: 'VariableCollectionId:lib', name: 'Brand', remote: true });
    const fake = installFakeFigma({ collections: [lib] });
    const summary = await createLibraryHandlers().createExtension(lib.id, 'Brand · iOS');
    expect(fake.variables.extendLibraryCollectionByKeyAsync).toHaveBeenCalledWith(lib.key, 'Brand · iOS');
    expect(summary).toMatchObject({ name: 'Brand · iOS', isExtension: true, parentId: lib.id });
  });
  it('still extends a local collection with extend()', async () => {
    const local = fakeCollection({ id: 'VariableCollectionId:loc', name: 'Brand' });
    const fake = installFakeFigma({ collections: [local] });
    await createLibraryHandlers().createExtension(local.id, 'Brand · Web');
    expect(fake.variables.extendLibraryCollectionByKeyAsync).not.toHaveBeenCalled();
    expect(fake.variables.collections.map((c) => c.name)).toContain('Brand · Web');
  });
});

describe('undo steps outside Apply (finding 13)', () => {
  it('commits the undo step after creating an extension and after the plan probe', async () => {
    const local = fakeCollection({ id: 'VariableCollectionId:loc2', name: 'Brand' });
    const fake = installFakeFigma({ collections: [local] });
    await createLibraryHandlers().createExtension(local.id, 'Brand · Android');
    expect(fake.commitUndo).toHaveBeenCalledTimes(1);
    await probeExtend();
    expect(fake.commitUndo).toHaveBeenCalledTimes(2);
  });
});
