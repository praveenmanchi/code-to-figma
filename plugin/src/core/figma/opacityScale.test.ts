import { describe, expect, it } from 'vitest';
import { isOpacityVariable, opacityBoundIds, opacityFromVariable, opacityToVariable, writesOpacityScale } from './opacityScale';

describe('opacityScale', () => {
  it('converts between the 0–100 variable scale and the 0–1 spec scale', () => {
    expect(opacityFromVariable(40)).toBe(0.4);
    expect(opacityToVariable(0.5)).toBe(50);
  });
  it('recognises FLOAT variables scoped to OPACITY only', () => {
    expect(isOpacityVariable('FLOAT', ['OPACITY'])).toBe(true);
    expect(isOpacityVariable('FLOAT', ['ALL_SCOPES'])).toBe(false);
    expect(isOpacityVariable('COLOR', ['OPACITY'])).toBe(false);
  });
});

describe('opacityScale — shared write rule', () => {
  it('collects variables bound to opacity and applies bound-or-scoped', () => {
    const bound = opacityBoundIds([
      { op: 'bind', nodeId: '1', field: 'opacity', variableId: 'a' },
      { op: 'bind', nodeId: '1', field: 'radius', variableId: 'b' },
    ]);
    expect([...bound]).toEqual(['a']);
    expect(writesOpacityScale('a', bound, undefined)).toBe(true);
    expect(writesOpacityScale('b', bound, { resolvedType: 'FLOAT', scopes: ['CORNER_RADIUS'] })).toBe(false);
    expect(writesOpacityScale('c', bound, { resolvedType: 'FLOAT', scopes: ['OPACITY'] })).toBe(true);
  });
});
