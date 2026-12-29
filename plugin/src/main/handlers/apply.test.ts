import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ChangeOp, ChangeSet, SpecField } from '../../shared/spec';
import { applyChangeSet } from './apply';
import { ENTERPRISE_REQUIRED_MESSAGE } from './library';
import { CORNER_AND_SIDE_PROPS, FRAME_SCALARS, installFakeWrite, MIXED } from '../testing/fakeWrite';
import type { FakeWrite } from '../testing/fakeWrite';

afterEach(() => {
  vi.unstubAllGlobals();
});

const BRANDS = [
  { modeId: 'b1', name: 'Acme' },
  { modeId: 'b2', name: 'Globex' },
  { modeId: 'b3', name: 'Initech' },
];
const red = { type: 'color', r: 1, g: 0, b: 0, a: 1 } as const;

function changeSet(ops: readonly ChangeOp[]): ChangeSet {
  return {
    version: 1,
    createdAt: '2026-12-24T00:00:00Z',
    fileName: 'DS',
    targets: [{ brandCollectionId: 'C', brandModeId: 'b1', brandModeName: 'Acme', platform: 'ios', scope: { dimensions: 'all-brands', colors: 'this-brand' } }],
    pairs: ['ios:button'],
    ops,
  };
}

function setup(opts: Parameters<typeof installFakeWrite>[0] = {}): FakeWrite & { brand: ReturnType<FakeWrite['makeCollection']>; radius: ReturnType<FakeWrite['makeVariable']> } {
  const fake = installFakeWrite(opts);
  const brand = fake.makeCollection('Brand', BRANDS, 'C');
  const radius = fake.makeVariable('radius/md', 'C', 'FLOAT', 'V:radius');
  return { ...fake, brand, radius };
}

describe('applyChangeSet — variables', () => {
  it('creates an extension and a variable, then overrides through temp ids', async () => {
    const f = setup();
    const result = await applyChangeSet(changeSet([
      { op: 'create-extension', tempId: 'tmp:ext', parentCollectionId: 'C', name: 'Brand · iOS' },
      { op: 'create-variable', tempId: 'tmp:h', name: 'size/button-height', collectionId: 'C', resolvedType: 'FLOAT', scopes: ['WIDTH_HEIGHT'], values: { b1: { type: 'number', value: 44 }, b2: { type: 'number', value: 44 }, b3: { type: 'number', value: 48 } } },
      { op: 'set-override', variableId: 'tmp:h', collectionId: 'tmp:ext', parentModeIds: ['b1', 'b2', 'b3'], value: { type: 'number', value: 46 } },
    ]));
    expect(result.skipped).toEqual([]);
    expect(result.applied).toBe(3);
    const ext = f.collections.find((c) => c.name === 'Brand · iOS');
    const created = f.variables.find((v) => v.name === 'size/button-height');
    expect(result.createdIds).toEqual({ 'tmp:ext': ext?.id, 'tmp:h': created?.id });
    expect(created?.scopes).toEqual(['WIDTH_HEIGHT']);
    const extModes = ext?.modes.map((m) => m.modeId) ?? [];
    expect(created?.valuesByMode).toEqual({ b1: 44, b2: 44, b3: 48, [extModes[0]]: 46, [extModes[1]]: 46, [extModes[2]]: 46 });
    expect(f.api.commitUndo).toHaveBeenCalledTimes(2);
  });

  it('writes a this-brand override only into the matching extension mode', async () => {
    const f = setup();
    const ext = f.brand.extend('Brand · Android');
    const result = await applyChangeSet(changeSet([
      { op: 'set-override', variableId: 'V:radius', collectionId: ext.id, parentModeIds: ['b2'], value: { type: 'number', value: 12 } },
    ]));
    expect(result.applied).toBe(1);
    expect(f.radius.valuesByMode).toEqual({ [ext.modes[1].modeId]: 12 });
  });

  it('maps the enterprise-plan error and skips every op that depends on the extension', async () => {
    const f = setup({ extendError: new Error('in extend: Cannot create extended collections outside of enterprise plan.') });
    const result = await applyChangeSet(changeSet([
      { op: 'create-extension', tempId: 'tmp:ext', parentCollectionId: 'C', name: 'Brand · iOS' },
      { op: 'set-override', variableId: 'V:radius', collectionId: 'tmp:ext', parentModeIds: ['b1'], value: { type: 'number', value: 8 } },
      { op: 'set-value', variableId: 'V:radius', modeIds: ['b1'], value: { type: 'number', value: 6 } },
    ]));
    expect(result.skipped).toEqual([
      { index: 0, reason: ENTERPRISE_REQUIRED_MESSAGE },
      { index: 1, reason: 'Skipped: it depends on tmp:ext, which was not created.' },
    ]);
    expect(result.applied).toBe(1);
    expect(f.radius.valuesByMode).toEqual({ b1: 6 });
    expect(result.createdIds).toEqual({});
  });

  it('writes alias values through createVariableAlias, including aliases to new variables', async () => {
    const f = setup();
    const target = f.makeVariable('color/brand', 'C', 'COLOR', 'V:brand');
    const result = await applyChangeSet(changeSet([
      { op: 'create-variable', tempId: 'tmp:bg', name: 'button/bg', collectionId: 'C', resolvedType: 'COLOR', scopes: [], values: { b1: { type: 'alias', id: 'V:brand' } } },
      { op: 'set-value', variableId: 'V:radius', modeIds: ['b1'], value: { type: 'alias', id: 'tmp:bg' } },
    ]));
    expect(result.skipped).toEqual([]);
    const bg = f.variables.find((v) => v.name === 'button/bg');
    expect(bg?.valuesByMode).toEqual({ b1: { type: 'VARIABLE_ALIAS', id: target.id } });
    expect(bg?.scopes).toEqual(['ALL_SCOPES']);
    expect(f.radius.valuesByMode).toEqual({ b1: { type: 'VARIABLE_ALIAS', id: bg?.id } });
  });

  it('writes colours and code syntax', async () => {
    const f = setup();
    const result = await applyChangeSet(changeSet([
      { op: 'set-value', variableId: 'V:radius', modeIds: ['b1', 'b3'], value: red },
      { op: 'set-code-syntax', variableId: 'V:radius', platform: 'iOS', value: 'Radius.md' },
    ]));
    expect(result.applied).toBe(2);
    expect(f.radius.valuesByMode).toEqual({ b1: { r: 1, g: 0, b: 0, a: 1 }, b3: { r: 1, g: 0, b: 0, a: 1 } });
    expect(f.radius.codeSyntax).toEqual({ iOS: 'Radius.md' });
  });

  it('reports friendly reasons for missing ids, wrong modes and non-extension targets', async () => {
    setup();
    const result = await applyChangeSet(changeSet([
      { op: 'set-value', variableId: 'V:gone', modeIds: ['b1'], value: red },
      { op: 'set-value', variableId: 'V:radius', modeIds: ['zz'], value: red },
      { op: 'set-override', variableId: 'V:radius', collectionId: 'C', parentModeIds: ['b1'], value: red },
      { op: 'set-value', variableId: 'V:radius', modeIds: ['b1'], value: { type: 'alias', id: 'V:missing' } },
      { op: 'create-variable', tempId: 'tmp:x', name: 'x', collectionId: 'C', resolvedType: 'FLOAT', scopes: [], values: { nope: { type: 'number', value: 1 } } },
      { op: 'create-extension', tempId: 'tmp:e', parentCollectionId: 'C:none', name: 'Brand · iOS' },
      { op: 'set-code-syntax', variableId: 'tmp:x', platform: 'WEB', value: 'x' },
    ]));
    expect(result.applied).toBe(0);
    expect(result.skipped.map((s) => s.reason)).toEqual([
      'Could not set the value: Variable V:gone was not found. It may have been deleted.',
      'Could not set the value: Mode zz is not in Brand.',
      'Could not write the override: Brand is not an extended collection, so it cannot hold overrides.',
      'Could not set the value: Variable V:missing was not found. It may have been deleted.',
      'Could not create the variable: Mode nope is not in Brand.',
      'Could not create the extension: Collection C:none was not found. It may have been deleted.',
      'Skipped: it depends on tmp:x, which was not created.',
    ]);
  });

  it('fails an override when a brand mode has no extension mode', async () => {
    const f = setup();
    const ext = f.brand.extend('Brand · iOS');
    const result = await applyChangeSet(changeSet([
      { op: 'set-override', variableId: 'V:radius', collectionId: ext.id, parentModeIds: ['b9'], value: red },
    ]));
    expect(result.skipped[0].reason).toBe('Could not write the override: Brand · iOS has no mode for brand mode b9.');
  });

  it('removes a half-created variable when writing a value fails, and maps plan errors on writes', async () => {
    const f = setup({ setValueError: new Error('Cannot write outside of enterprise plan') });
    const result = await applyChangeSet(changeSet([
      { op: 'create-variable', tempId: 'tmp:x', name: 'x', collectionId: 'C', resolvedType: 'FLOAT', scopes: [], values: { b1: { type: 'number', value: 1 } } },
    ]));
    expect(result.skipped).toEqual([{ index: 0, reason: ENTERPRISE_REQUIRED_MESSAGE }]);
    expect(f.variables.some((v) => v.name === 'x')).toBe(false);
  });

  it('rejects an invalid change set before touching the file', async () => {
    const f = setup();
    await expect(applyChangeSet({ ...changeSet([]), version: 2 } as unknown as ChangeSet)).rejects.toThrow('Unsupported change set version');
    expect(f.api.commitUndo).not.toHaveBeenCalled();
  });
});

describe('applyChangeSet — bind', () => {
  const bind = (nodeId: string, field: SpecField): ChangeOp => ({ op: 'bind', nodeId, field, variableId: 'V:radius' });

  it('binds scalar fields to the right node properties', async () => {
    const f = setup();
    const frame = f.frame('Button', { ...FRAME_SCALARS });
    const rect = f.frame('Shape', { ...FRAME_SCALARS, ...CORNER_AND_SIDE_PROPS });
    const fields = ['radius', 'height', 'min-height', 'padding-x', 'padding-y', 'gap', 'border-width', 'opacity', 'width'] as const;
    const result = await applyChangeSet(changeSet([...fields.map((field) => bind(frame.id, field)), bind(rect.id, 'radius'), bind(rect.id, 'border-width')]));
    expect(result.skipped).toEqual([]);
    expect(Object.keys(frame.bound).sort()).toEqual(['cornerRadius', 'height', 'itemSpacing', 'minHeight', 'opacity', 'paddingBottom', 'paddingLeft', 'paddingRight', 'paddingTop', 'strokeWeight', 'width']);
    expect(Object.keys(rect.bound).sort()).toEqual(['bottomLeftRadius', 'bottomRightRadius', 'strokeBottomWeight', 'strokeLeftWeight', 'strokeRightWeight', 'strokeTopWeight', 'topLeftRadius', 'topRightRadius']);
    expect(new Set(Object.values(frame.bound))).toEqual(new Set(['V:radius']));
  });

  it('binds background to fills[0] and border colour to strokes[0], keeping other paints', async () => {
    const f = setup();
    const second = { type: 'SOLID', color: { r: 0, g: 1, b: 0 } };
    const frame = f.frame('Button', { fills: [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }, second], strokes: [] });
    const result = await applyChangeSet(changeSet([bind(frame.id, 'background'), bind(frame.id, 'border-color')]));
    expect(result.skipped).toEqual([]);
    const fills = frame.fills as Array<Record<string, unknown>>;
    expect(fills[0].boundVariables).toEqual({ color: { type: 'VARIABLE_ALIAS', id: 'V:radius' } });
    expect(fills[1]).toBe(second);
    const strokes = frame.strokes as Array<Record<string, unknown>>;
    expect(strokes).toHaveLength(1);
    expect(strokes[0]).toMatchObject({ type: 'SOLID', boundVariables: { color: { type: 'VARIABLE_ALIAS', id: 'V:radius' } } });
  });

  it('binds text fields on the first text descendant after loading its fonts', async () => {
    const f = setup();
    const frame = f.frame('Button', { ...FRAME_SCALARS });
    const inner = f.frame('Content');
    const label = f.text('Label', { fills: [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 } }] });
    inner.appendChild(label);
    frame.appendChild(inner);
    const mixed = f.text('Mixed', { fontName: MIXED, fontRanges: [{ family: 'Inter', style: 'Bold' }, { family: 'Inter', style: 'Regular' }] });
    const fields = ['font-size', 'font-weight', 'font-family', 'line-height', 'foreground'] as const;
    const result = await applyChangeSet(changeSet([...fields.map((field) => bind(frame.id, field)), bind(mixed.id, 'font-size')]));
    expect(result.skipped).toEqual([]);
    expect(Object.keys(label.bound).sort()).toEqual(['fontFamily', 'fontSize', 'fontWeight', 'lineHeight']);
    expect((label.fills as Array<Record<string, unknown>>)[0].boundVariables).toEqual({ color: { type: 'VARIABLE_ALIAS', id: 'V:radius' } });
    expect(f.api.loadFontAsync).toHaveBeenCalledWith({ family: 'Inter', style: 'Medium' });
    expect(f.api.loadFontAsync).toHaveBeenCalledWith({ family: 'Inter', style: 'Bold' });
    expect(mixed.bound).toEqual({ fontSize: 'V:radius' });
  });

  it('skips binds that cannot work, with reasons', async () => {
    const f = setup();
    const empty = f.frame('Empty');
    const gradient = f.frame('Gradient', { fills: [{ type: 'GRADIENT_LINEAR' }] });
    const mixedFills = f.frame('Mixed', { fills: MIXED });
    const noStrokes = f.frame('NoStrokes');
    delete noStrokes.strokes;
    const result = await applyChangeSet(changeSet([
      bind('9:9', 'gap'),
      bind(empty.id, 'gap'),
      bind(empty.id, 'font-size'),
      bind(gradient.id, 'background'),
      bind(mixedFills.id, 'background'),
      bind(noStrokes.id, 'border-color'),
      bind(f.api.currentPage.id, 'gap'),
    ]));
    expect(result.skipped.map((s) => s.reason)).toEqual([
      'Could not bind the variable: Layer 9:9 was not found. It may have been deleted.',
      'Could not bind the variable: "Empty" has no itemSpacing property.',
      'Could not bind the variable: "Empty" has no text layer to bind.',
      'Could not bind the variable: The first fill of "Gradient" is not a solid colour.',
      'Could not bind the variable: "Mixed" has mixed fills; bind them by hand.',
      'Could not bind the variable: "NoStrokes" has no strokes.',
      `Could not bind the variable: Layer ${f.api.currentPage.id} was not found. It may have been deleted.`,
    ]);
  });
});
