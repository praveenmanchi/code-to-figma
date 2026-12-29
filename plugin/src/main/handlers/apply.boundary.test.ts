// Apply at the Figma boundary: opacity scale, colour profile, library extensions and undo steps.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ChangeOp, ChangeSet } from '../../shared/spec';
import { displayP3ToSrgb } from '../../core/units/color';
import { applyChangeSet } from './apply';
import { FRAME_SCALARS, installFakeWrite } from '../testing/fakeWrite';
import type { FakeWrite } from '../testing/fakeWrite';

afterEach(() => {
  vi.unstubAllGlobals();
});

const BRANDS = [{ modeId: 'b1', name: 'Acme' }, { modeId: 'b2', name: 'Globex' }];
const num = (value: number) => ({ type: 'number', value }) as const;

function changeSet(ops: readonly ChangeOp[]): ChangeSet {
  return {
    version: 1, createdAt: '2026-12-24T00:00:00Z', fileName: 'DS',
    targets: [{ brandCollectionId: 'C', brandModeId: 'b1', brandModeName: 'Acme', platform: 'ios', scope: { dimensions: 'all-brands', colors: 'this-brand' } }],
    pairs: ['ios:button'], ops,
  };
}

function setup(opts: Parameters<typeof installFakeWrite>[0] = {}): FakeWrite {
  const fake = installFakeWrite(opts);
  fake.makeCollection('Brand', BRANDS, 'C');
  return fake;
}

describe('apply — opacity variables use 0–100 (findings 3/12)', () => {
  it('scales values of a new OPACITY-scoped variable', async () => {
    const f = setup();
    await applyChangeSet(changeSet([
      { op: 'create-variable', tempId: 'tmp:o', name: 'opacity/disabled', collectionId: 'C', resolvedType: 'FLOAT', scopes: ['OPACITY'], values: { b1: num(0.4), b2: num(0.5) } },
    ]));
    expect(f.variables.find((v) => v.name === 'opacity/disabled')?.valuesByMode).toEqual({ b1: 40, b2: 50 });
  });

  it('scales a variable the same change set binds to layer opacity, and set-value on an OPACITY-scoped variable', async () => {
    const f = setup();
    const existing = f.makeVariable('opacity/hover', 'C', 'FLOAT', 'V:op');
    existing.scopes = ['OPACITY'];
    const frame = f.frame('Button', { ...FRAME_SCALARS });
    await applyChangeSet(changeSet([
      { op: 'create-variable', tempId: 'tmp:o', name: 'opacity/50', collectionId: 'C', resolvedType: 'FLOAT', scopes: [], values: { b1: num(0.5) } },
      { op: 'bind', nodeId: frame.id, field: 'opacity', variableId: 'tmp:o' },
      { op: 'set-value', variableId: 'V:op', modeIds: ['b1'], value: num(0.8) },
    ]));
    expect(f.variables.find((v) => v.name === 'opacity/50')?.valuesByMode).toEqual({ b1: 50 });
    expect(existing.valuesByMode).toEqual({ b1: 80 });
  });

  it('scales a value write marked as opacity on a variable without the scope', async () => {
    const f = setup();
    const existing = f.makeVariable('alpha/dim', 'C', 'FLOAT', 'V:dim');
    existing.scopes = ['ALL_SCOPES'];
    await applyChangeSet(changeSet([{ op: 'set-value', variableId: 'V:dim', modeIds: ['b1'], value: num(0.5), field: 'opacity' }]));
    expect(existing.valuesByMode).toEqual({ b1: 50 });
  });

  it('leaves other numbers alone', async () => {
    const f = setup();
    await applyChangeSet(changeSet([
      { op: 'create-variable', tempId: 'tmp:h', name: 'size/h', collectionId: 'C', resolvedType: 'FLOAT', scopes: ['WIDTH_HEIGHT'], values: { b1: num(44) } },
    ]));
    expect(f.variables.find((v) => v.name === 'size/h')?.valuesByMode).toEqual({ b1: 44 });
  });
});

describe('apply — document colour profile (finding 5)', () => {
  const red = { type: 'color', r: 1, g: 0, b: 0, a: 1 } as const;
  const create: ChangeOp = { op: 'create-variable', tempId: 'tmp:c', name: 'color/red', collectionId: 'C', resolvedType: 'COLOR', scopes: [], values: { b1: red } };

  it('writes sRGB colours as Display-P3 components in a P3 document', async () => {
    const f = setup({ colorProfile: 'DISPLAY_P3' });
    await applyChangeSet(changeSet([create]));
    const written = f.variables.find((v) => v.name === 'color/red')?.valuesByMode.b1 as { r: number; g: number; b: number; a: number };
    expect(written.r).toBeCloseTo(0.9175, 3);
    expect(written.g).toBeCloseTo(0.2003, 3);
    expect(displayP3ToSrgb(written).r).toBeCloseTo(1, 4);
  });

  it('writes colours unchanged in an sRGB document', async () => {
    const f = setup({ colorProfile: 'SRGB' });
    await applyChangeSet(changeSet([create]));
    expect(f.variables.find((v) => v.name === 'color/red')?.valuesByMode.b1).toEqual({ r: 1, g: 0, b: 0, a: 1 });
  });
});

describe('apply — library collections (finding 10)', () => {
  it('extends a remote (library) collection by key and writes overrides into it', async () => {
    const f = installFakeWrite();
    const lib = f.makeCollection('Brand', BRANDS, 'LIB');
    lib.remote = true;
    const v = f.makeVariable('radius/md', 'LIB', 'FLOAT', 'V:r');
    const result = await applyChangeSet({ ...changeSet([
      { op: 'create-extension', tempId: 'tmp:ext', parentCollectionId: 'LIB', name: 'Brand · iOS' },
      { op: 'set-override', variableId: 'V:r', collectionId: 'tmp:ext', parentModeIds: ['b1'], value: num(10) },
    ]) });
    expect(result.skipped).toEqual([]);
    expect(f.api.variables.extendLibraryCollectionByKeyAsync).toHaveBeenCalledWith(lib.key, 'Brand · iOS');
    const ext = f.collections.find((c) => c.name === 'Brand · iOS');
    expect(v.valuesByMode[ext?.modes[0].modeId ?? '']).toBe(10);
  });
});

describe('apply — undo steps (finding 13)', () => {
  it('commits earlier plugin actions before running the ops', async () => {
    const f = setup();
    const order: string[] = [];
    f.api.commitUndo.mockImplementation(() => order.push('commit'));
    f.api.variables.createVariable.mockImplementationOnce((name: string, collection: { id: string }, type: string) => {
      order.push('create');
      return f.makeVariable(name, collection.id, type);
    });
    await applyChangeSet(changeSet([
      { op: 'create-variable', tempId: 'tmp:x', name: 'x', collectionId: 'C', resolvedType: 'FLOAT', scopes: [], values: { b1: num(1) } },
    ]));
    expect(order).toEqual(['commit', 'create', 'commit']);
  });
});
