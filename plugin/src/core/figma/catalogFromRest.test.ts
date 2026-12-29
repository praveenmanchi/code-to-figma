import { describe, expect, it } from 'vitest';
import { catalogFromRest, toCodeSyntax, toValuesByMode, toVariableValue } from './catalogFromRest';
import type { LocalVariablesResponse } from './restTypes';
import { BRAND, EXT_IOS, EXT_MODE_A, LOCAL_VARIABLES, MODE_A, MODE_B, VAR_BLUE, VAR_HEIGHT, VAR_PRIMARY, VAR_RADIUS } from './testFixtures';

describe('toVariableValue', () => {
  it('maps aliases before anything else', () => {
    expect(toVariableValue({ type: 'VARIABLE_ALIAS', id: 'v' }, 'FLOAT')).toEqual({ type: 'alias', id: 'v' });
  });
  it('maps colours, defaulting alpha to 1', () => {
    expect(toVariableValue({ r: 1, g: 0.5, b: 0 }, 'COLOR')).toEqual({ type: 'color', r: 1, g: 0.5, b: 0, a: 1 });
    expect(toVariableValue({ r: 1, g: 0.5, b: 0, a: 0.2 })).toEqual({ type: 'color', r: 1, g: 0.5, b: 0, a: 0.2 });
  });
  it('maps scalars by type', () => {
    expect(toVariableValue(4, 'FLOAT')).toEqual({ type: 'number', value: 4 });
    expect(toVariableValue('x', 'STRING')).toEqual({ type: 'string', value: 'x' });
    expect(toVariableValue(true, 'BOOLEAN')).toEqual({ type: 'boolean', value: true });
  });
  it('rejects shapes that contradict the resolved type or are invalid', () => {
    expect(toVariableValue('x', 'FLOAT')).toBeUndefined();
    expect(toVariableValue(4, 'COLOR')).toBeUndefined();
    expect(toVariableValue({ r: 1, g: 0, b: 0 }, 'FLOAT')).toBeUndefined();
    expect(toVariableValue(Number.NaN)).toBeUndefined();
    expect(toVariableValue(null)).toBeUndefined();
    expect(toVariableValue({ type: 'VARIABLE_ALIAS' })).toBeUndefined();
  });
});

describe('toValuesByMode / toCodeSyntax', () => {
  it('keeps only convertible entries', () => {
    expect(toValuesByMode({ a: 1, b: 'x' }, 'FLOAT')).toEqual({ a: { type: 'number', value: 1 } });
    expect(toValuesByMode(null)).toEqual({});
  });
  it('keeps known platforms with string values', () => {
    expect(toCodeSyntax({ iOS: 'a', WEB: 3, OTHER: 'x', ANDROID: 'b' })).toEqual({ iOS: 'a', ANDROID: 'b' });
    expect(toCodeSyntax('nope')).toEqual({});
  });
});

describe('catalogFromRest', () => {
  const catalog = catalogFromRest(LOCAL_VARIABLES);

  it('summarises collections parents-first with extension info', () => {
    expect(catalog.collections.map((c) => c.id)).toEqual([BRAND, EXT_IOS, expect.any(String)]);
    const ext = catalog.collections.find((c) => c.id === EXT_IOS);
    expect(ext?.isExtension).toBe(true);
    expect(ext?.modes[0]).toEqual({ id: EXT_MODE_A, name: 'Acme', parentModeId: MODE_A });
  });

  it('maps variables with values, aliases, scopes, code syntax and remote flag', () => {
    const primary = catalog.variables.find((v) => v.id === VAR_PRIMARY);
    expect(primary).toEqual({
      id: VAR_PRIMARY, key: 'k1', name: 'color/primary', collectionId: BRAND, resolvedType: 'COLOR', scopes: ['ALL_FILLS'],
      codeSyntax: { WEB: 'var(--color-primary)', iOS: 'Color.brandPrimary' },
      valuesByMode: { [MODE_A]: { type: 'alias', id: VAR_BLUE }, [MODE_B]: { type: 'color', r: 1, g: 0, b: 0, a: 1 } },
    });
    expect(catalog.variables.find((v) => v.id === VAR_HEIGHT)?.remote).toBe(true);
    expect(catalog.variables.find((v) => v.id === VAR_BLUE)?.scopes).toEqual([]);
  });

  it('maps extension overrides, dropping values of the wrong type', () => {
    expect(catalog.overrides).toEqual({ [EXT_IOS]: { [VAR_RADIUS]: { [EXT_MODE_A]: { type: 'number', value: 10 } } } });
  });

  it('skips malformed variables and tolerates broken payloads', () => {
    const resp = {
      meta: {
        variableCollections: {},
        variables: {
          a: { id: 'a', name: 'x', variableCollectionId: 'c', resolvedType: 'EASING' },
          b: { id: 'b', name: 'x' },
          c: null,
          d: { id: 'd', name: 'ok', variableCollectionId: 'c', resolvedType: 'BOOLEAN', valuesByMode: { m: true } },
        },
      },
    } as unknown as LocalVariablesResponse;
    expect(catalogFromRest(resp).variables.map((v) => v.id)).toEqual(['d']);
    expect(catalogFromRest({} as LocalVariablesResponse)).toEqual({ collections: [], variables: [], overrides: {} });
    expect(catalogFromRest({ meta: { variables: 3, variableCollections: 4 } } as unknown as LocalVariablesResponse).variables).toEqual([]);
  });
});
