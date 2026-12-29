import { describe, expect, it, vi } from 'vitest';
import type { FigmaRestClient } from '../../core/figma/rest';
import { LOCAL_VARIABLES } from '../../core/figma/testFixtures';
import type { ChangeSet, VariantSelection } from '../../shared/spec';
import type { ComponentSnapshot, NodeSnapshot } from '../../core/figma/snapshot';
import { MOCK_CATALOG } from '../dev/mockCatalog';
import { createFakeBridge } from '../testing/fakeBridge';
import { fakeClient } from '../testing/fakeRest';
import { FAKE_TARGET } from '../testing/fakeWorkflow';
import { createFigmaData, pickSnapshotVariant } from './figmaData';

const changeSet: ChangeSet = {
  version: 1, createdAt: 'now', fileName: 'DS', targets: [FAKE_TARGET], pairs: [],
  ops: [{ op: 'create-extension', tempId: 'tmp:ext', parentCollectionId: 'VariableCollectionId:1:1', name: 'Brand · iOS' }],
};

function restClient(overrides: Partial<FigmaRestClient> = {}): FigmaRestClient {
  return fakeClient({
    localVariables: vi.fn(async () => LOCAL_VARIABLES),
    postVariables: vi.fn(async () => ({ status: 200, error: false, meta: { tempIdToRealId: { 'tmp:ext': 'VariableCollectionId:9:9' } } })),
    ...overrides,
  });
}

describe('figmaData — REST catalog cache (finding 36)', () => {
  const opts = { mode: 'rest' as const, bridge: createFakeBridge(), libraries: [], variablesFileKey: 'VARS' };

  it('re-reads the catalog after a successful apply', async () => {
    const rest = restClient();
    const data = createFigmaData({ ...opts, rest });
    await data.catalog();
    await data.apply(changeSet, MOCK_CATALOG);
    await data.catalog();
    expect(rest.localVariables).toHaveBeenCalledTimes(2);
  });

  it('invalidate() drops the cached catalog', async () => {
    const rest = restClient();
    const data = createFigmaData({ ...opts, rest });
    await data.catalog();
    await data.catalog();
    data.invalidate();
    await data.catalog();
    expect(rest.localVariables).toHaveBeenCalledTimes(2);
  });

  it('keeps the cache when the POST fails', async () => {
    const rest = restClient({ postVariables: vi.fn(async () => { throw new Error('403'); }) });
    const data = createFigmaData({ ...opts, rest });
    await data.catalog();
    await expect(data.apply(changeSet, MOCK_CATALOG)).rejects.toThrow('403');
    await data.catalog();
    expect(rest.localVariables).toHaveBeenCalledTimes(1);
  });

  it('a failed older load does not clear the newer cache entry', async () => {
    let rejectFirst: (e: Error) => void = () => undefined;
    const first = new Promise<typeof LOCAL_VARIABLES>((_, reject) => { rejectFirst = reject; });
    const localVariables = vi.fn().mockReturnValueOnce(first).mockResolvedValue(LOCAL_VARIABLES);
    const rest = restClient({ localVariables });
    const data = createFigmaData({ ...opts, rest });
    const older = data.catalog();
    data.invalidate();
    await data.catalog();
    rejectFirst(new Error('network'));
    await expect(older).rejects.toThrow('network');
    await data.catalog();
    expect(localVariables).toHaveBeenCalledTimes(2);
  });

  it('is a safe no-op in library mode and without a token', () => {
    expect(() => createFigmaData({ ...opts, mode: 'library' }).invalidate()).not.toThrow();
    expect(() => createFigmaData({ ...opts }).invalidate()).not.toThrow();
  });
});

describe('pickSnapshotVariant — shared picker (finding 34)', () => {
  const root = (id: string): NodeSnapshot => ({ id, name: id, type: 'COMPONENT', visible: true, fills: [], strokes: [], boundVariables: {}, children: [] });
  const snap = (selections: readonly VariantSelection[]): ComponentSnapshot => ({
    component: { key: 'k', name: 'B', nodeId: 'n', fileKey: 'F' }, variantProps: [], otherProps: [],
    variants: selections.map((selection, i) => ({ selection, root: root(`v${i}`) })),
  });
  it('matches a wanted State against a "Status" property, like library mode', () => {
    const s = snap([{ Status: 'Default' }, { Status: 'Pressed' }]);
    expect(pickSnapshotVariant(s, { State: 'Pressed' })?.root.id).toBe('v1');
  });
  it('falls back to the default variant, not the first, when the wanted prop is not in the set', () => {
    const s = { ...snap([{ Style: 'Primary' }, { Style: 'Secondary' }]), variantProps: [{ name: 'Style', values: ['Primary', 'Secondary'], defaultValue: 'Secondary' }] };
    expect(pickSnapshotVariant(s, { Size: 'lg' })?.root.id).toBe('v1');
    expect(pickSnapshotVariant(s, undefined)?.root.id).toBe('v1');
  });
});
