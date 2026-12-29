import { afterEach, describe, expect, it, vi } from 'vitest';
import { installFakeInspect } from '../testing/fakeInspect';
import type { FakeInspect } from '../testing/fakeInspect';
import { BRAND_ID, buttonScene, EXT_ID, LIB_ID, MODE_A, MODE_B, VAR_FAMILY, VAR_PRIMARY, VAR_RADIUS, VAR_REMOTE, variablesSetup } from '../testing/inspectScene';
import { assertTarget, createInspectHandlers } from './inspect';

function setup(extra: Parameters<typeof installFakeInspect>[0] = {}): FakeInspect {
  const { set, standalone, frame } = buttonScene();
  const { collections, opts } = variablesSetup();
  return installFakeInspect({ fileKey: 'FILE', collections, scene: [set, standalone, frame], ...opts, ...extra });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('assertTarget', () => {
  it('accepts a valid target and rejects broken ones', () => {
    expect(() => assertTarget({ collectionId: 'c', modeId: 'm', extensionCollectionId: 'e' })).not.toThrow();
    expect(() => assertTarget(null)).toThrow(/Choose a brand/);
    expect(() => assertTarget({ collectionId: 'c', modeId: '' })).toThrow(/Choose a brand/);
    expect(() => assertTarget({ collectionId: 'c', modeId: 'm', extensionCollectionId: 4 })).toThrow(/extension id/);
  });
});

describe('variables:catalog', () => {
  it('returns local collections, variables and extension overrides', async () => {
    setup();
    const catalog = await createInspectHandlers()['variables:catalog']({});
    expect(catalog.collections.map((c) => c.id)).toEqual([BRAND_ID, EXT_ID]);
    expect(catalog.variables.map((v) => v.id)).toEqual([VAR_PRIMARY, VAR_RADIUS, VAR_FAMILY]);
    expect(catalog.overrides).toEqual({ [EXT_ID]: { [VAR_RADIUS]: { [`${EXT_ID}-m0`]: { type: 'number', value: 10 } } } });
  });
});

describe('figma:inspect', () => {
  it('reads a component set, resolving bindings in the brand mode (incl. remote variables)', async () => {
    setup();
    const spec = await createInspectHandlers()['figma:inspect']({ nodeId: '10:0', target: { collectionId: BRAND_ID, modeId: MODE_B } });
    expect(spec.component).toEqual({ key: 'set-key', name: 'Button', nodeId: '10:0', fileKey: 'FILE', setName: 'Button', description: 'Primary action' });
    expect(spec.variantProps).toEqual([{ name: 'Style', values: ['Primary', 'Secondary'], defaultValue: 'Primary' }]);
    expect(spec.otherProps).toEqual(['Has icon']);
    const bg = spec.props.find((p) => p.field === 'background' && p.state === 'pressed');
    expect(bg).toMatchObject({ value: { type: 'color', r: 1, g: 0, b: 0, a: 1 }, variable: { id: VAR_PRIMARY, name: 'color/primary' }, nodeId: '10:2', variant: { Style: 'Primary' } });
    const height = spec.props.find((p) => p.field === 'height' && p.nodeId === '10:1');
    expect(height).toMatchObject({ value: { type: 'number', value: 48, unit: 'px' }, variable: { id: VAR_REMOTE, name: 'size/height', collectionId: LIB_ID } });
    const lh = spec.props.find((p) => p.field === 'line-height' && p.nodeId === '10:1-label');
    expect(lh).toMatchObject({ value: { value: 20 }, nodePath: 'Button / Label' });
    expect(spec.props.find((p) => p.field === 'font-family' && p.nodeId === '10:1-label')?.value).toEqual({ type: 'string', value: 'Roboto' });
  });

  it('applies the platform extension override', async () => {
    setup();
    const spec = await createInspectHandlers()['figma:inspect']({ nodeId: '10:0', target: { collectionId: BRAND_ID, modeId: MODE_A, extensionCollectionId: EXT_ID } });
    expect(spec.props.find((p) => p.field === 'radius' && p.nodeId === '10:1')?.value).toMatchObject({ value: 10 });
  });

  it('rejects an invalid target, a missing node and a non-component node', async () => {
    setup();
    const h = createInspectHandlers();
    await expect(h['figma:inspect']({ nodeId: '10:0', target: { collectionId: '', modeId: 'm' } })).rejects.toThrow(/Choose a brand/);
    await expect(h['figma:inspect']({ nodeId: '99:9', target: { collectionId: BRAND_ID, modeId: MODE_A } })).rejects.toThrow(/not found/);
    await expect(h['figma:inspect']({ nodeId: '30:0', target: { collectionId: BRAND_ID, modeId: MODE_A } })).rejects.toThrow(/component or component set/);
  });
});

describe('figma:render', () => {
  it('renders the matching variant off-canvas in the brand + extension modes and removes the instance', async () => {
    const fake = setup();
    const res = await createInspectHandlers()['figma:render']({
      nodeId: '10:0', variant: { style: 'secondary' }, target: { collectionId: BRAND_ID, modeId: MODE_A, extensionCollectionId: EXT_ID },
    });
    expect(res).toEqual({ png: new Uint8Array([137, 80, 78, 71]), width: 240, height: 88 });
    const instance = fake.instances[0];
    expect(instance.mainComponentId).toBe('10:3');
    expect(instance.x).toBe(-100_000);
    expect(instance.removed).toBe(true);
    const calls = instance.setExplicitVariableModeForCollection.mock.calls as [{ id: string }, string][];
    expect(calls.map(([c, m]) => [c.id, m])).toEqual([[BRAND_ID, MODE_A], [EXT_ID, `${EXT_ID}-m0`]]);
    expect(instance.exportAsync).toHaveBeenCalledWith({ format: 'PNG', constraint: { type: 'SCALE', value: 2 } });
  });

  it('removes the instance when export fails', async () => {
    const fake = setup({ exportError: new Error('export failed') });
    await expect(createInspectHandlers()['figma:render']({ nodeId: '10:0', target: { collectionId: BRAND_ID, modeId: MODE_A } })).rejects.toThrow('export failed');
    expect(fake.instances).toHaveLength(1);
    expect(fake.instances[0].remove).toHaveBeenCalledTimes(1);
  });

  it('validates the target before touching the document', async () => {
    const fake = setup();
    await expect(createInspectHandlers()['figma:render']({ nodeId: '10:0', target: { collectionId: BRAND_ID } as never })).rejects.toThrow(/Choose a brand/);
    expect(fake.getNodeByIdAsync).not.toHaveBeenCalled();
  });
});

describe('variables:usage', () => {
  it('maps requested variables to the component (set) names that bind them', async () => {
    const fake = setup();
    const usage = await createInspectHandlers()['variables:usage']({ variableIds: [VAR_PRIMARY, VAR_FAMILY, 'VariableID:unused'] });
    expect(fake.loadAllPagesAsync).toHaveBeenCalled();
    expect(usage).toEqual({ [VAR_PRIMARY]: ['Button'], [VAR_FAMILY]: ['Button'] });
  });
});
