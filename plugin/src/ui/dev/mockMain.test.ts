import { describe, expect, it, vi } from 'vitest';
import type { ChangeSet } from '../../shared/spec';
import { FAKE_TARGET } from '../testing/fakeWorkflow';
import { applyToCatalog } from './applyToCatalog';
import { ANDROID_EXT_ID, BRAND_ID, IOS_MODE_ID, MOCK_CATALOG, PLATFORM_ID, vid, WEB_MODE_ID } from './mockCatalog';
import { createMockBridge, createMockHandlers } from './mockMain';
import { MOCK_SNAPSHOTS, mockInspect, mockRenderProps } from './mockScene';

vi.mock('../lib/specRender', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../lib/specRender')>()),
  renderSpec: vi.fn(async (box: { width: number; height: number }) => ({ png: new Uint8Array([1]), width: box.width * 2, height: box.height * 2, image: {} })),
}));

const nova = { collectionId: BRAND_ID, modeId: '1:1' };
const changeSet: ChangeSet = {
  version: 1, createdAt: 'now', fileName: 'DS', targets: [FAKE_TARGET], pairs: [],
  ops: [
    { op: 'create-extension', tempId: 'tmp:ext', parentCollectionId: BRAND_ID, name: 'Brand · iOS' },
    { op: 'create-variable', tempId: 'tmp:v', name: 'button/font', collectionId: BRAND_ID, resolvedType: 'STRING', scopes: [], values: { '1:0': { type: 'string', value: 'SF Pro' } } },
    { op: 'set-override', variableId: vid('opacity/disabled'), collectionId: 'tmp:ext', parentModeIds: ['1:1'], value: { type: 'number', value: 12 } },
    { op: 'bind', nodeId: '1:1', field: 'radius', variableId: vid('button/radius') },
  ],
};

describe('mock scene', () => {
  it('inspects every component with the real snapshotToSpec', () => {
    const button = mockInspect('10:0', nova);
    expect(button.variantProps.map((p) => p.name)).toEqual(['Variant', 'Size']);
    const bg = button.props.find((p) => p.field === 'background' && p.state === 'default' && p.variant?.Variant === 'Primary');
    expect(bg?.variable?.name).toBe('brand/primary');
    expect(bg?.value).toMatchObject({ type: 'color', r: 0, b: 1 });
    expect(Object.keys(MOCK_SNAPSHOTS)).toEqual(['10:0', '20:0', '30:0', '40:0']);
    expect(MOCK_SNAPSHOTS['10:0'].variants.some((v) => v.selection.Variant === 'Tertiary' && v.selection.State === 'Pressed')).toBe(false);
    expect(mockInspect('40:0', nova).props.length).toBeGreaterThan(0);
    expect(() => mockInspect('nope', nova)).toThrow(/not a component/);
  });

  it('resolves render props for a variant and state', () => {
    const r = mockRenderProps('10:0', { Variant: 'Secondary', Size: 'Large', State: 'Disabled' }, nova);
    expect(r).toMatchObject({ state: 'disabled', label: 'Button' });
    expect(r.props.find((p) => p.field === 'height')?.value).toMatchObject({ value: 48 });
    expect(mockRenderProps('40:0', undefined, nova)).toMatchObject({ state: 'default', label: 'Card' });
  });
});

describe('mock catalog', () => {
  it('applies extensions, variables and overrides', () => {
    const { catalog, result } = applyToCatalog(MOCK_CATALOG, changeSet);
    expect(result.applied).toBe(4);
    const ext = catalog.collections.find((c) => c.name === 'Brand · iOS')!;
    expect(ext.modes).toHaveLength(5);
    expect(result.createdIds['tmp:ext']).toBe(ext.id);
    expect(catalog.variables.some((v) => v.name === 'button/font')).toBe(true);
    expect(catalog.overrides[ext.id][vid('opacity/disabled')]).toEqual({ [`${ext.id}:1`]: { type: 'number', value: 12 } });
    const orphan = applyToCatalog(MOCK_CATALOG, { ...changeSet, ops: [{ op: 'create-extension', tempId: 't', parentCollectionId: 'zz', name: 'X' }] });
    expect(orphan.catalog.collections[orphan.catalog.collections.length - 1]?.modes).toEqual([]);
  });
});

describe('mock apply — new modes and bindings', () => {
  const MODE = 'tmp:mode:promo';
  const promo: ChangeSet = {
    ...changeSet,
    ops: [
      { op: 'create-mode', tempId: MODE, collectionId: PLATFORM_ID, name: 'Web promo', copyFromModeId: WEB_MODE_ID },
      { op: 'create-variable', tempId: 'tmp:v', name: 'card/radius', collectionId: PLATFORM_ID, resolvedType: 'FLOAT', scopes: [], values: { [IOS_MODE_ID]: { type: 'number', value: 4 } } },
      { op: 'set-value', variableId: 'tmp:v', modeIds: [MODE], value: { type: 'number', value: 24 } },
      { op: 'set-value', variableId: vid('button/height'), modeIds: [MODE], value: { type: 'number', value: 56 } },
      { op: 'bind', nodeId: '40:0', field: 'radius', variableId: 'tmp:v' },
    ],
  };

  it('creates a mode as a copy, then writes only that mode', () => {
    const { catalog, result } = applyToCatalog(MOCK_CATALOG, promo);
    const modeId = result.createdIds[MODE]!;
    expect(catalog.collections.find((c) => c.id === PLATFORM_ID)?.modes.map((m) => m.name)).toEqual(['iOS', 'Android', 'Web', 'Web promo']);
    const value = (name: string, mode: string) => catalog.variables.find((v) => v.name === name)?.valuesByMode[mode];
    expect(value('button/height', modeId)).toEqual({ type: 'number', value: 56 });
    expect(value('button/height', WEB_MODE_ID)).toEqual({ type: 'number', value: 40 });
    expect(value('type/size/label', modeId)).toEqual({ type: 'number', value: 15 });
    expect(value('card/radius', modeId)).toEqual({ type: 'number', value: 24 });
    expect(MOCK_CATALOG.collections.find((c) => c.id === PLATFORM_ID)?.modes).toHaveLength(3);
  });

  it('mirrors a new mode in the extensions of the collection', () => {
    const cs: ChangeSet = { ...promo, ops: [{ op: 'create-mode', tempId: MODE, collectionId: BRAND_ID, name: 'Sub', copyFromModeId: '1:0' }] };
    const { catalog, result } = applyToCatalog(MOCK_CATALOG, cs);
    expect(catalog.collections.find((c) => c.id === ANDROID_EXT_ID)?.modes[5]).toMatchObject({ name: 'Sub', parentModeId: result.createdIds[MODE] });
  });

  it('shows the bound variable and the new mode on the next inspection', async () => {
    const h = createMockHandlers();
    const { createdIds } = await h['changeset:apply']({ changeSet: promo });
    const card = await h['figma:inspect']({ nodeId: '40:0', target: { collectionId: PLATFORM_ID, modeId: createdIds[MODE]! } });
    expect(card.props.find((p) => p.field === 'radius')).toMatchObject({ variable: { name: 'card/radius' }, value: { value: 24 } });
  });
});

describe('mock main thread', () => {
  it('answers every request type', async () => {
    const h = createMockHandlers();
    expect(h['storage:get']({ key: 'k' })).toBeNull();
    h['storage:set']({ key: 'k', value: 1 });
    expect(h['storage:get']({ key: 'k' })).toBe(1);
    h['storage:delete']({ key: 'k' });
    expect(h['storage:get']({ key: 'k' })).toBeNull();
    const summary = await h['library:local-summary']({});
    expect(summary.components?.map((c) => c.name)).toEqual(['Button', 'TextField', 'Chip', 'Card']);
    const ext = await h['library:create-extension']({ parentCollectionId: BRAND_ID, name: 'Brand · iOS' });
    expect(ext).toMatchObject({ isExtension: true, parentId: BRAND_ID });
    expect((await h['variables:catalog']({})).collections).toContainEqual(ext);
    expect(await h['variables:usage']({ variableIds: [vid('button/radius'), 'x'] })).toEqual({ [vid('button/radius')]: ['Button', 'IconButton', 'SplitButton'], x: ['Button'] });
    expect((await h['figma:inspect']({ nodeId: '20:0', target: nova })).component.name).toBe('TextField');
    expect(await h['figma:render']({ nodeId: '30:0', variant: { State: 'Selected' }, target: nova })).toMatchObject({ width: expect.any(Number) });
    expect((await h['changeset:apply']({ changeSet })).applied).toBe(4);
    expect(await h['report:place']({ options: { renders: true, diffTable: true, recommendations: true, snippets: false, unmatched: false, pageName: 'A', layout: 'single' }, items: [], unmatched: [], generatedAt: '' })).toEqual({ pageId: '99:1', frameIds: [], simulated: true });
    expect(await h['diagnostics:run']({ includeExtendProbe: false })).toHaveLength(1);
    expect(await h['ui:resize']({ width: 1, height: 2 })).toEqual({ width: 1, height: 2 });
  });

  it('is a Bridge with init info', async () => {
    const bridge = createMockBridge(0);
    const init = vi.fn();
    bridge.onInit(init)();
    expect(init).toHaveBeenCalledWith(expect.objectContaining({ fileKey: 'DEVFILEKEY' }));
    expect((await bridge.request('variables:catalog', {})).collections).toHaveLength(4);
    bridge.dispose();
  });
});
