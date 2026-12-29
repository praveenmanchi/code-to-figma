import { describe, expect, it, vi } from 'vitest';
import type { FigmaRestClient } from '../../core/figma/rest';
import { BRAND, EXT_IOS, LOCAL_VARIABLES, MODE_A, MODE_B, SUMMARY, BUTTON_SET } from '../../core/figma/testFixtures';
import { REST_RENDER_NOTE } from '../../core/figma/snapshotToSpec';
import { restNodeToSnapshot } from '../../core/figma/restNodes';
import type { ChangeSet } from '../../shared/spec';
import { MOCK_CATALOG, PLATFORM_ID, WEB_MODE_ID } from '../dev/mockCatalog';
import { createFakeBridge } from '../testing/fakeBridge';
import { fakeClient } from '../testing/fakeRest';
import { FAKE_TARGET } from '../testing/fakeWorkflow';
import { createFigmaData, pickSnapshotVariant, pngSize } from './figmaData';

const target = { collectionId: BRAND, modeId: MODE_B, extensionCollectionId: EXT_IOS };
const first = { collectionId: BRAND, modeId: MODE_A };
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 80, 0, 0, 0, 40]);
const changeSet: ChangeSet = {
  version: 1, createdAt: 'now', fileName: 'DS', targets: [FAKE_TARGET], pairs: [],
  ops: [
    { op: 'create-extension', tempId: 'tmp:ext', parentCollectionId: 'VariableCollectionId:1:1', name: 'Brand · iOS' },
    { op: 'set-override', variableId: 'VariableID:opacity/disabled', collectionId: 'tmp:ext', parentModeIds: ['1:1'], value: { type: 'number', value: 12 } },
    { op: 'bind', nodeId: '1:1', field: 'radius', variableId: 'VariableID:button/radius' },
  ],
};
const report = { options: { renders: true, diffTable: true, recommendations: true, snippets: false, unmatched: false, pageName: 'A', layout: 'single' as const }, items: [], unmatched: [], generatedAt: 'now' };

describe('figmaData — library mode', () => {
  it('forwards every call to the main thread', async () => {
    const bridge = createFakeBridge({
      'variables:catalog': () => MOCK_CATALOG,
      'figma:inspect': (p) => ({ component: SUMMARY, variantProps: [], otherProps: [], props: [], note: p.nodeId }),
      'figma:render': () => ({ png: PNG, width: 80, height: 40 }),
      'variables:usage': (p) => ({ [p.variableIds[0]]: ['Button'] }),
      'changeset:apply': () => ({ applied: 3, skipped: [], createdIds: {} }),
      'report:place': () => ({ pageId: 'p', frameIds: ['f'] }),
    });
    const data = createFigmaData({ mode: 'library', bridge, libraries: [] });
    expect(await data.catalog()).toBe(MOCK_CATALOG);
    expect((await data.inspect(SUMMARY, target)).note).toBe('10:0');
    expect((await data.render(SUMMARY, { Style: 'Primary' }, target)).width).toBe(80);
    await data.render(SUMMARY, undefined, target);
    expect(await data.usage(['v'])).toEqual({ v: ['Button'] });
    expect(await data.usage([])).toEqual({});
    expect((await data.apply(changeSet, MOCK_CATALOG)).applied).toBe(3);
    expect(await data.placeReport(report)).toEqual({ pageId: 'p', frameIds: ['f'] });
    expect(bridge.calls.find((c) => c.type === 'figma:render')?.payload).toEqual({ nodeId: '10:0', variant: { Style: 'Primary' }, target });
    expect(bridge.calls.filter((c) => c.type === 'variables:usage')).toHaveLength(1);
  });
});

function restClient(overrides: Partial<FigmaRestClient> = {}): FigmaRestClient {
  return fakeClient({
    localVariables: vi.fn(async () => LOCAL_VARIABLES),
    nodes: vi.fn(async () => ({ name: 'F', nodes: { '10:0': { document: BUTTON_SET } } })),
    images: vi.fn(async (_k: string, ids: readonly string[]) => ({ err: null, images: { [ids[0]]: 'https://cdn/x.png' } })),
    fetchImageBytes: vi.fn(async () => PNG),
    postVariables: vi.fn(async () => ({ status: 200, error: false, meta: { tempIdToRealId: { 'tmp:ext': 'VariableCollectionId:9:9' } } })),
    ...overrides,
  });
}

describe('figmaData — REST mode', () => {
  const reportBridge = createFakeBridge({ 'report:place': () => ({ pageId: 'p', frameIds: ['f'] }) });
  const opts = { mode: 'rest' as const, bridge: reportBridge, libraries: [], variablesFileKey: 'VARS' };

  it('reads the catalog once from the variables file', async () => {
    const rest = restClient();
    const data = createFigmaData({ ...opts, rest });
    const catalog = await data.catalog();
    await data.catalog();
    expect(catalog.collections.map((c) => c.name)).toContain('Brand · iOS');
    expect(rest.localVariables).toHaveBeenCalledTimes(1);
    expect(rest.localVariables).toHaveBeenCalledWith('VARS');
  });

  it('retries the catalog after a failure and explains a missing variables file', async () => {
    const localVariables = vi.fn().mockRejectedValueOnce(new Error('403')).mockResolvedValue(LOCAL_VARIABLES);
    const data = createFigmaData({ ...opts, rest: restClient({ localVariables }) });
    await expect(data.catalog()).rejects.toThrow('403');
    await expect(data.catalog()).resolves.toBeDefined();
    const noFile = createFigmaData({ ...opts, variablesFileKey: undefined, rest: restClient() });
    await expect(noFile.catalog()).rejects.toThrow(/variables on screen 2/);
    await expect(noFile.apply(changeSet, MOCK_CATALOG)).rejects.toThrow(/variables on screen 2/);
  });

  it('inspects through /nodes with the REST note', async () => {
    const data = createFigmaData({ ...opts, rest: restClient() });
    const spec = await data.inspect(SUMMARY, target);
    expect(spec.note).toBe(REST_RENDER_NOTE);
    expect(spec.variantProps.map((p) => p.name)).toContain('Style');
    const missing = createFigmaData({ ...opts, rest: restClient({ nodes: vi.fn(async () => ({ name: 'F', nodes: { '10:0': null } })) }) });
    await expect(missing.inspect(SUMMARY, target)).rejects.toThrow(/not found/);
  });

  it('does not pass a picture of the first mode for another one', async () => {
    const rest = restClient();
    const data = createFigmaData({ ...opts, rest });
    await expect(data.render(SUMMARY, undefined, { collectionId: BRAND, modeId: MODE_B })).rejects.toThrow(/only exports the first mode/);
    await expect(data.render(SUMMARY, undefined, { ...first, extensionCollectionId: EXT_IOS })).rejects.toThrow(/only exports the first mode/);
    expect(rest.images).not.toHaveBeenCalled();
    // A file without collections has no other mode.
    const plain = createFigmaData({ ...opts, variablesFileKey: undefined, rest });
    await expect(plain.render(SUMMARY, undefined, { collectionId: '', modeId: '' })).resolves.toMatchObject({ width: 240 });
  });

  it('gives the size of the component, not of its shadow', async () => {
    const area = { absoluteBoundingBox: { x: 100, y: 50, width: 30, height: 10 }, absoluteRenderBounds: { x: 96, y: 48, width: 40, height: 20 } };
    const document = { ...BUTTON_SET, children: (BUTTON_SET.children as readonly object[]).map((c) => ({ ...c, ...area })) };
    const data = createFigmaData({ ...opts, rest: restClient({ nodes: vi.fn(async () => ({ name: 'F', nodes: { '10:0': { document } } })) }) });
    expect(await data.render(SUMMARY, undefined, first)).toEqual({ png: PNG, width: 60, height: 20, bounds: { left: -4, top: -2, width: 40, height: 20 } });
  });

  it('asks for a smaller image of a very large component, with the same size', async () => {
    const document = { ...BUTTON_SET, children: (BUTTON_SET.children as readonly object[]).map((c) => ({ ...c, absoluteBoundingBox: { x: 0, y: 0, width: 4096, height: 100 } })) };
    const rest = restClient({ nodes: vi.fn(async () => ({ name: 'F', nodes: { '10:0': { document } } })) });
    expect(await createFigmaData({ ...opts, rest }).render(SUMMARY, undefined, first)).toMatchObject({ width: 8192, height: 200 });
    expect(rest.images).toHaveBeenCalledWith(expect.anything(), expect.anything(), expect.objectContaining({ scale: 1 }));
  });

  it('renders the matching variant through /images', async () => {
    const rest = restClient();
    const data = createFigmaData({ ...opts, rest });
    const out = await data.render(SUMMARY, { Style: 'Primary', State: 'Pressed' }, first);
    expect(out).toEqual({ png: PNG, width: 240, height: 88 });
    expect(rest.images).toHaveBeenCalledWith('FILE', ['10:2'], { scale: 2, format: 'png' });
    const failing = createFigmaData({ ...opts, rest: restClient({ images: vi.fn(async () => ({ err: 'boom', images: {} })) }) });
    await expect(failing.render(SUMMARY, undefined, first)).rejects.toThrow('boom');
    const nullUrl = createFigmaData({ ...opts, rest: restClient({ images: vi.fn(async () => ({ err: null, images: {} })) }) });
    await expect(nullUrl.render(SUMMARY, undefined, first)).rejects.toThrow(/could not render Button/);
  });

  it('has no usage, applies through POST variables and places reports through the plugin', async () => {
    const rest = restClient();
    const data = createFigmaData({ ...opts, rest });
    expect(await data.usage(['v'])).toEqual({});
    const result = await data.apply(changeSet, MOCK_CATALOG);
    expect(result.applied).toBe(2);
    expect(result.skipped).toEqual([{ index: 2, reason: 'Layer bindings need the plugin running in the library file' }]);
    expect(result.createdIds).toEqual({ 'tmp:ext': 'VariableCollectionId:9:9' });
    expect(rest.postVariables).toHaveBeenCalledWith('VARS', expect.objectContaining({ variableCollections: expect.any(Array) }));
    const onlyBinds = await data.apply({ ...changeSet, ops: [changeSet.ops[2]] }, MOCK_CATALOG);
    expect(onlyBinds.applied).toBe(0);
    expect(await data.placeReport(report)).toEqual({ pageId: 'p', frameIds: ['f'] });
  });

  it('sends a change set that only creates a mode', async () => {
    const rest = restClient();
    const data = createFigmaData({ ...opts, rest });
    const op = { op: 'create-mode' as const, tempId: 'tmp:mode', collectionId: PLATFORM_ID, name: 'Web promo', copyFromModeId: WEB_MODE_ID };
    // Without variables in the collection there are no values to copy: the body has only the mode.
    const result = await data.apply({ ...changeSet, ops: [op] }, { ...MOCK_CATALOG, variables: [] });
    expect(result.applied).toBe(1);
    expect(rest.postVariables).toHaveBeenCalledWith('VARS', expect.objectContaining({ variableModes: [expect.objectContaining({ action: 'CREATE', name: 'Web promo' })] }));
  });

  it('asks for a token when there is no client', async () => {
    const data = createFigmaData({ ...opts });
    await expect(data.catalog()).rejects.toThrow(/access token/);
    expect(await data.placeReport(report)).toEqual({ pageId: 'p', frameIds: ['f'] });
    expect(await data.usage(['v'])).toEqual({});
    expect(createFigmaData({ ...opts, token: 'figd_abcdefghijklmnopqrstuvwxyz' })).toBeDefined();
  });
});

describe('helpers', () => {
  it('reads PNG sizes', () => {
    expect(pngSize(PNG)).toEqual({ width: 80, height: 40 });
    expect(pngSize(new Uint8Array([1, 2]))).toEqual({ width: 0, height: 0 });
  });

  it('picks variants by prop, comparing state values as states', () => {
    const snap = restNodeToSnapshot(BUTTON_SET, SUMMARY);
    expect(pickSnapshotVariant(snap, { style: 'primary', State: 'Active' })?.root.id).toBe('10:2');
    expect(pickSnapshotVariant(snap, { Style: 'Secondary', Size: 'Large' })?.root.id).toBe('10:3');
    expect(pickSnapshotVariant(snap, { Style: 'Ghost' })?.root.id).toBe('10:1');
    expect(pickSnapshotVariant(snap, undefined)?.root.id).toBe('10:1');
  });
});
