import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ChangeOp, ChangeSet } from '../../shared/spec';
import { applyChangeSet } from '../handlers/apply';
import { FRAME_SCALARS, installFakeWrite } from '../testing/fakeWrite';
import type { FakeWrite } from '../testing/fakeWrite';

afterEach(() => {
  vi.unstubAllGlobals();
});

const TEMP = 'tmp:mode:C:web';
const createMode: ChangeOp = { op: 'create-mode', tempId: TEMP, collectionId: 'C', name: 'Web', copyFromModeId: 'b1' };
const num = (value: number) => ({ type: 'number', value }) as const;
const changeSet = (ops: readonly ChangeOp[]): ChangeSet => ({
  version: 1, createdAt: 'n', fileName: 'DS', pairs: [], ops,
  targets: [{ brandCollectionId: 'C', brandModeId: 'b1', brandModeName: 'iOS', newMode: { tempId: TEMP, name: 'Web' }, platform: 'web', scope: { dimensions: 'this-brand', colors: 'this-brand' } }],
});

function setup(opts: Parameters<typeof installFakeWrite>[0] = {}) {
  const fake: FakeWrite = installFakeWrite(opts);
  const collection = fake.makeCollection('Brand', [{ modeId: 'b1', name: 'iOS' }, { modeId: 'b2', name: 'Android' }], 'C');
  const opacity = fake.makeVariable('opacity', 'C', 'FLOAT', 'V:op');
  opacity.scopes = ['OPACITY'];
  const color = fake.makeVariable('color', 'C', 'COLOR', 'V:color');
  const alias = fake.makeVariable('alias', 'C', 'COLOR', 'V:alias');
  Object.assign(opacity.valuesByMode, { b1: 50, b2: 60 });
  Object.assign(color.valuesByMode, { b1: { r: 0.9, g: 0.2, b: 0.1, a: 1 }, b2: { r: 0, g: 0, b: 0, a: 1 } });
  Object.assign(alias.valuesByMode, { b1: { type: 'VARIABLE_ALIAS', id: 'V:color' }, b2: { r: 0, g: 0, b: 0, a: 1 } });
  return { ...fake, collection, opacity, color, alias };
}

describe('create-mode', () => {
  it('copies every variable raw (no rescaling, no colour conversion, aliases stay aliases) before other writes', async () => {
    const f = setup({ colorProfile: 'DISPLAY_P3' });
    const result = await applyChangeSet(changeSet([createMode, { op: 'set-value', variableId: 'V:op', modeIds: [TEMP], value: num(0.4) }]));
    const web = f.collection.modes[2];
    expect(result).toMatchObject({ applied: 2, skipped: [], createdIds: { [TEMP]: web?.modeId } });
    expect(web?.name).toBe('Web');
    const id = web?.modeId ?? '';
    expect(f.color.valuesByMode[id]).toEqual({ r: 0.9, g: 0.2, b: 0.1, a: 1 });
    expect(f.alias.valuesByMode[id]).toEqual({ type: 'VARIABLE_ALIAS', id: 'V:color' });
    expect(f.opacity.valuesByMode).toEqual({ b1: 50, b2: 60, [id]: 40 });
    expect(f.api.commitUndo).toHaveBeenCalledTimes(2);
  });

  it('replaces the temp mode id in a new variable’s values', async () => {
    const f = setup();
    const result = await applyChangeSet(changeSet([createMode, { op: 'create-variable', tempId: 'tmp:v', name: 'gap', collectionId: 'C', resolvedType: 'FLOAT', scopes: [], values: { b1: num(1), [TEMP]: num(2) } }]));
    expect(result.skipped).toEqual([]);
    expect(f.variables.find((v) => v.name === 'gap')?.valuesByMode).toEqual({ b1: 1, [result.createdIds[TEMP]]: 2 });
  });

  it('explains a plan limit and skips only what needs the mode', async () => {
    const f = setup({ addModeError: new Error('in addMode: Limited to 2 modes only') });
    const frame = f.frame('Button', { ...FRAME_SCALARS });
    const result = await applyChangeSet(changeSet([
      createMode,
      { op: 'create-variable', tempId: 'tmp:v', name: 'gap', collectionId: 'C', resolvedType: 'FLOAT', scopes: [], values: { b1: num(1), b2: num(1) } },
      { op: 'set-value', variableId: 'tmp:v', modeIds: [TEMP], value: num(2) },
      { op: 'bind', nodeId: frame.id, field: 'gap', variableId: 'tmp:v' },
    ]));
    expect(result.applied).toBe(2);
    expect(result.skipped).toEqual([
      { index: 0, reason: 'Could not create the mode “Web”: your Figma plan allows 2 modes per collection. Upgrade the plan, or use an existing mode.' },
      { index: 2, reason: 'Skipped: it depends on the new mode “Web”, which was not created.' },
    ]);
    expect(f.collection.modes).toHaveLength(2);
  });

  it('removes the mode again when a value can’t be copied', async () => {
    const f = setup({ failValuesOf: 'V:alias' });
    const result = await applyChangeSet(changeSet([createMode]));
    expect(result.createdIds).toEqual({});
    expect(result.skipped[0]?.reason).toBe('Could not create the mode “Web”: alias could not be copied (in setValueForMode: rejected).');
    expect(f.collection.modes.map((m) => m.name)).toEqual(['iOS', 'Android']);
    expect(Object.keys(f.opacity.valuesByMode)).toEqual(['b1', 'b2']);
  });

  it('refuses a duplicate name, a foreign baseline, an extension and a variable without a value', async () => {
    const f = setup();
    const ext = f.collection.extend('Brand X');
    const reason = async (patch: Partial<Extract<ChangeOp, { op: 'create-mode' }>>): Promise<string> =>
      (await applyChangeSet(changeSet([{ ...createMode, ...patch } as ChangeOp]))).skipped[0]?.reason ?? '';
    expect(await reason({ name: 'Android' })).toMatch(/already has a mode with this name/);
    expect(await reason({ copyFromModeId: 'zz' })).toMatch(/Mode zz is not in Brand/);
    expect(await reason({ collectionId: ext.id })).toMatch(/extended collection/);
    f.makeVariable('hollow', 'C', 'FLOAT');
    expect(await reason({})).toMatch(/hollow has no value to copy/);
    expect(f.collection.modes).toHaveLength(2);
  });
});
