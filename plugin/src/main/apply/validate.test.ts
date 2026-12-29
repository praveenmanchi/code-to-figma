import { describe, expect, it } from 'vitest';
import { parseChangeSet, parseVariableValue } from './validate';

const base = { version: 1, createdAt: '2026-12-24', fileName: 'DS', target: { brandCollectionId: 'C:1' }, pairs: [] };
const cs = (ops: unknown[]): unknown => ({ ...base, ops });

describe('parseChangeSet', () => {
  it('accepts every known op and returns new op objects', () => {
    const ops = [
      { op: 'create-extension', tempId: 'tmp:e', parentCollectionId: 'C:1', name: 'Brand · iOS', extra: 1 },
      { op: 'create-mode', tempId: 'tmp:m', collectionId: 'C:1', name: 'Web', copyFromModeId: 'm', extra: 1 },
      { op: 'create-variable', tempId: 'tmp:v', name: 'a', collectionId: 'C:1', resolvedType: 'FLOAT', scopes: ['CORNER_RADIUS'], values: { m: { type: 'number', value: 2 } } },
      { op: 'set-override', variableId: 'V:1', collectionId: 'tmp:e', parentModeIds: ['m'], value: { type: 'color', r: 1, g: 0, b: 0, a: 1 } },
      { op: 'set-value', variableId: 'V:1', modeIds: ['m'], value: { type: 'alias', id: 'V:2' } },
      { op: 'bind', nodeId: '1:1', field: 'gap', variableId: 'V:1' },
      { op: 'set-code-syntax', variableId: 'V:1', platform: 'iOS', value: 'Spacing.md' },
    ];
    const parsed = parseChangeSet(cs(ops));
    expect(parsed.ops).toHaveLength(7);
    expect(parsed.ops[1]).toEqual({ op: 'create-mode', tempId: 'tmp:m', collectionId: 'C:1', name: 'Web', copyFromModeId: 'm' });
    expect(parsed.ops[0]).toEqual({ op: 'create-extension', tempId: 'tmp:e', parentCollectionId: 'C:1', name: 'Brand · iOS' });
    expect(parsed.fileName).toBe('DS');
  });

  it('takes targets, or turns the single target of an old file into targets', () => {
    const { target, ...rest } = base;
    expect(parseChangeSet(cs([]))).toEqual({ ...rest, targets: [target], ops: [] });
    expect(parseChangeSet({ ...rest, targets: [target, target], ops: [] }).targets).toHaveLength(2);
  });

  it.each([
    [{ ...base, targets: ['x'], ops: [] }, 'no compare target'],
    [cs([{ op: 'create-mode', tempId: 't', collectionId: 'C', name: 'Web' }]), '"copyFromModeId" must be a non-empty string'],
    [null, 'not a valid object'],
    [{ ...base, version: 2, ops: [] }, 'Unsupported change set version'],
    [{ ...base, ops: 'x' }, 'no list of steps'],
    [{ ...base, target: null, ops: [] }, 'no compare target'],
    [cs(['x']), 'Step 1: must be an object'],
    [cs([{ op: 'delete' }]), 'unknown operation "delete"'],
    [cs([{ op: 'bind', nodeId: '1', field: 'shadow', variableId: 'V' }]), '"field" must be one of'],
    [cs([{ op: 'bind', nodeId: '', field: 'gap', variableId: 'V' }]), '"nodeId" must be a non-empty string'],
    [cs([{ op: 'set-value', variableId: 'V', modeIds: [], value: { type: 'number', value: 1 } }]), '"modeIds" must not be empty'],
    [cs([{ op: 'set-value', variableId: 'V', modeIds: [3], value: { type: 'number', value: 1 } }]), '"modeIds" must be a list'],
    [cs([{ op: 'create-variable', tempId: 't', name: 'a', collectionId: 'C', resolvedType: 'FLOAT', scopes: ['NOPE'], values: { m: { type: 'number', value: 1 } } }]), 'unknown scope "NOPE"'],
    [cs([{ op: 'create-variable', tempId: 't', name: 'a', collectionId: 'C', resolvedType: 'FLOAT', scopes: [], values: {} }]), 'needs at least one mode'],
    [cs([{ op: 'create-variable', tempId: 't', name: 'a', collectionId: 'C', resolvedType: 'INT', scopes: [], values: { m: 1 } }]), '"resolvedType" must be one of'],
  ])('rejects %j', (input, message) => {
    expect(() => parseChangeSet(input)).toThrow(message);
  });
});

describe('parseVariableValue', () => {
  it('parses each value type', () => {
    expect(parseVariableValue({ type: 'string', value: 'Inter' }, 'x')).toEqual({ type: 'string', value: 'Inter' });
    expect(parseVariableValue({ type: 'boolean', value: false }, 'x')).toEqual({ type: 'boolean', value: false });
    expect(parseVariableValue({ type: 'alias', id: 'V:1' }, 'x')).toEqual({ type: 'alias', id: 'V:1' });
  });
  it.each([
    ['a', 'must be an object'],
    [{ type: 'color', r: 2, g: 0, b: 0, a: 1 }, 'colour channels'],
    [{ type: 'number', value: Number.NaN }, 'number value is invalid'],
    [{ type: 'string', value: 1 }, 'string value is invalid'],
    [{ type: 'boolean', value: 'yes' }, 'boolean value is invalid'],
    [{ type: 'alias' }, '"id" must be a non-empty string'],
    [{ type: 'gradient' }, 'unknown value type'],
  ])('rejects %j', (input, message) => {
    expect(() => parseVariableValue(input, 'x')).toThrow(message);
  });
});
