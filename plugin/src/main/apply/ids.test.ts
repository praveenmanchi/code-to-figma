import { describe, expect, it } from 'vitest';
import type { ChangeOp } from '../../shared/spec';
import { declaredTempIds, isTempId, missingDependency, referencedIds, substituteIds } from './ids';

const red = { type: 'color', r: 1, g: 0, b: 0, a: 1 } as const;
const ops: ChangeOp[] = [
  { op: 'create-extension', tempId: 'ext', parentCollectionId: 'C:1', name: 'Brand · iOS' },
  { op: 'create-variable', tempId: 'tmp:v', name: 'radius/md', collectionId: 'C:1', resolvedType: 'FLOAT', scopes: [], values: { m1: { type: 'alias', id: 'V:9' }, m2: { type: 'number', value: 4 } } },
  { op: 'set-override', variableId: 'tmp:v', collectionId: 'ext', parentModeIds: ['m1'], value: { type: 'alias', id: 'tmp:v' } },
  { op: 'set-value', variableId: 'V:1', modeIds: ['m1'], value: { type: 'alias', id: 'tmp:v' } },
  { op: 'bind', nodeId: '1:2', field: 'radius', variableId: 'tmp:v' },
  { op: 'set-code-syntax', variableId: 'V:1', platform: 'iOS', value: 'Radius.md' },
];

describe('declaredTempIds / isTempId', () => {
  it('collects temp ids from create ops only', () => {
    expect([...declaredTempIds(ops)]).toEqual(['ext', 'tmp:v']);
  });
  it('treats declared ids and tmp: prefixed ids as temp', () => {
    const declared = declaredTempIds(ops);
    expect(isTempId('ext', declared)).toBe(true);
    expect(isTempId('tmp:other', declared)).toBe(true);
    expect(isTempId('V:1', declared)).toBe(false);
  });
});

describe('referencedIds', () => {
  it('lists collection, mode, variable and alias ids for every op kind', () => {
    expect(ops.map(referencedIds)).toEqual([
      ['C:1'], ['C:1', 'm1', 'm2', 'V:9'], ['tmp:v', 'ext', 'm1', 'tmp:v'], ['V:1', 'm1', 'tmp:v'], ['tmp:v'], ['V:1'],
    ]);
  });
});

describe('new modes', () => {
  const mode: ChangeOp = { op: 'create-mode', tempId: 'tmp:mode', collectionId: 'C:1', name: 'Web', copyFromModeId: 'm1' };
  const write: ChangeOp = { op: 'set-value', variableId: 'V:1', modeIds: ['m1', 'tmp:mode'], value: red };
  const values: ChangeOp = { op: 'create-variable', tempId: 'tmp:n', name: 'n', collectionId: 'C:1', resolvedType: 'COLOR', scopes: [], values: { 'tmp:mode': red } };
  it('declares its temp id, and ops that write the mode depend on it', () => {
    const declared = declaredTempIds([mode, write]);
    expect([...declared]).toEqual(['tmp:mode']);
    expect(referencedIds(mode)).toEqual(['C:1', 'm1']);
    expect([write, values].map((op) => missingDependency(op, {}, declared))).toEqual(['tmp:mode', 'tmp:mode']);
  });
  it('substitutes the real mode id in mode lists and value keys', () => {
    const created = { 'tmp:mode': '9:1' };
    expect(substituteIds(write, created)).toMatchObject({ modeIds: ['m1', '9:1'] });
    expect(substituteIds(values, created)).toMatchObject({ values: { '9:1': red } });
    expect(substituteIds({ op: 'set-override', variableId: 'V:1', collectionId: 'X', parentModeIds: ['tmp:mode'], value: red }, created)).toMatchObject({ parentModeIds: ['9:1'] });
    expect(substituteIds(mode, created)).toEqual(mode);
  });
});

describe('missingDependency', () => {
  const declared = declaredTempIds(ops);
  it('reports a temp id that has not been created', () => {
    expect(missingDependency(ops[2], { 'tmp:v': 'V:50' }, declared)).toBe('ext');
  });
  it('is undefined when everything is created or real', () => {
    expect(missingDependency(ops[2], { 'tmp:v': 'V:50', ext: 'C:7' }, declared)).toBeUndefined();
    expect(missingDependency(ops[5], {}, declared)).toBeUndefined();
  });
});

describe('substituteIds', () => {
  const created = { ext: 'C:7', 'tmp:v': 'V:50' };
  it('replaces temp ids including alias targets without mutating the input', () => {
    const before = JSON.stringify(ops);
    const out = ops.map((op) => substituteIds(op, created));
    expect(out[2]).toEqual({ ...ops[2], variableId: 'V:50', collectionId: 'C:7', value: { type: 'alias', id: 'V:50' } });
    expect(out[3]).toEqual({ ...ops[3], value: { type: 'alias', id: 'V:50' } });
    expect(out[4]).toEqual({ ...ops[4], variableId: 'V:50' });
    expect(out[1]).toEqual({ ...ops[1], values: { m1: { type: 'alias', id: 'V:9' }, m2: { type: 'number', value: 4 } } });
    expect(out[0]).toEqual(ops[0]);
    expect(out[5]).toEqual(ops[5]);
    expect(JSON.stringify(ops)).toBe(before);
  });
  it('keeps non-alias values as is', () => {
    const op: ChangeOp = { op: 'set-value', variableId: 'tmp:v', modeIds: ['m'], value: red };
    expect(substituteIds(op, created)).toEqual({ ...op, variableId: 'V:50' });
  });
});
