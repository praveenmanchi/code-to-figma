import { describe, expect, it } from 'vitest';
import { toRestBody, toRestValue } from './rest';
import { buildChangeSet } from './build';
import { parseChangeSet } from './validate';
import { recommend } from '../recommend/recommend';
import { catalog, codeProp, diff, figmaProp, iosTarget, num, px, variable } from '../recommend/fixtures';
import type { ChangeOp, ChangeSet, VariableCatalog } from '../../shared/spec';

const cs = (ops: readonly ChangeOp[]): ChangeSet => ({ version: 1, createdAt: 'now', fileName: 'F', targets: [iosTarget], pairs: [], ops });
const withOpacityVar: VariableCatalog = {
  ...catalog,
  variables: [...catalog.variables, variable('v-op', 'button/opacity', 'brand', { scopes: ['OPACITY'], valuesByMode: { acme: num(100), nova: num(100) } })],
};
const values = (ops: readonly ChangeOp[], cat: VariableCatalog = withOpacityVar) => toRestBody(cs(ops), cat).body.variableModeValues;

describe('toRestBody — opacity variable scale (0–100 on write, like main/apply)', () => {
  it('scales numbers only when asked', () => {
    expect(toRestValue(num(0.4), true)).toBe(40);
    expect(toRestValue(num(0.4))).toBe(0.4);
  });

  it('writes set-value / set-override into an OPACITY-scoped variable on 0–100', () => {
    expect(values([{ op: 'set-value', variableId: 'v-op', modeIds: ['acme'], value: num(0.4) }])).toEqual([{ variableId: 'v-op', modeId: 'acme', value: 40 }]);
    expect(values([{ op: 'set-override', variableId: 'v-op', collectionId: 'ios', parentModeIds: ['nova'], value: num(0.5) }]))
      .toEqual([{ variableId: 'v-op', modeId: 'ios-nova', value: 50 }]);
  });

  it('scales a variable the change set binds to opacity, even without the OPACITY scope', () => {
    expect(values([
      { op: 'set-value', variableId: 'v-height', modeIds: ['acme'], value: num(0.6) },
      { op: 'bind', nodeId: '1:1', field: 'opacity', variableId: 'v-height' },
    ])).toEqual([{ variableId: 'v-height', modeId: 'acme', value: 60 }]);
  });

  it('scales an override of an opacity variable that is bound already and has no OPACITY scope', () => {
    const any: VariableCatalog = { ...catalog, variables: catalog.variables.map((v) => (v.id === 'v-disabled' ? { ...v, scopes: ['ALL_SCOPES'], valuesByMode: { acme: num(40), nova: num(40) } } : v)) };
    const d = diff({ field: 'opacity', status: 'mismatch', code: codeProp('opacity', px(0.5)), figma: figmaProp('opacity', px(0.4), 'v-disabled') });
    const recommendations = recommend([d], { catalog: any, target: iosTarget, componentName: 'Button', usage: {}, writeCodeSyntax: false });
    const { changeSet } = buildChangeSet({ catalog: any, fileName: 'F', now: 'n', pairs: [{ pairId: 'p', mappingId: 'm', target: iosTarget, diffs: [d], recommendations }] });
    expect(changeSet.ops.map((o) => o.op)).toEqual(['set-override']);
    expect(values(changeSet.ops, any)?.map((v) => v.value)).toEqual([50, 50]);
    expect(parseChangeSet(JSON.parse(JSON.stringify(changeSet)))).toEqual({ ok: true, changeSet });
  });

  it('scales values of a new OPACITY-scoped variable and leaves other numbers alone', () => {
    expect(values([
      { op: 'create-variable', tempId: 'tmp:op', name: 'op', collectionId: 'brand', resolvedType: 'FLOAT', scopes: ['OPACITY'], values: { acme: num(0.25) } },
      { op: 'set-value', variableId: 'v-height', modeIds: ['acme'], value: num(48) },
    ])).toEqual([
      { variableId: 'tmp:op', modeId: 'acme', value: 25 },
      { variableId: 'v-height', modeId: 'acme', value: 48 },
    ]);
  });
});
