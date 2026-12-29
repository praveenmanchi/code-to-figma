// A code property the Figma layer lacks gets a variable but no binding, so later runs must find that variable by name.
import { describe, expect, it } from 'vitest';
import { buildChangeSet, type BuildPair, type BuildResult } from './build';
import { recommend } from '../recommend/recommend';
import { codeProp, diff, num, px, variable } from '../recommend/fixtures';
import type { CompareTarget, PropertyDiff, VariableCatalog, VariableInfo } from '../../shared/spec';
import type { Platform } from '../../shared/types';

const NAME = 'button/min-height/default';
const catalogWith = (...variables: readonly VariableInfo[]): VariableCatalog => ({
  collections: [{ id: 'c', name: 'Platform', modes: [{ id: 'android', name: 'Android' }, { id: 'web', name: 'Web' }], variableCount: variables.length, isExtension: false }],
  variables,
  overrides: {},
});
const target = (platform: Platform): CompareTarget => ({
  brandCollectionId: 'c', brandModeId: platform, brandModeName: platform, platform, scope: { dimensions: 'this-brand', colors: 'this-brand' },
});
const minHeight = (code: number): PropertyDiff => diff({ field: 'min-height', label: 'Min height', status: 'missing-in-figma', code: codeProp('min-height', px(code)) });

function link(catalog: VariableCatalog, platform: Platform, code: number): BuildPair {
  const diffs = [minHeight(code)];
  const recommendations = recommend(diffs, { catalog, target: target(platform), componentName: 'Button', usage: {}, writeCodeSyntax: true });
  return { pairId: `button/${platform}`, mappingId: 'button', target: target(platform), diffs, recommendations };
}
const build = (catalog: VariableCatalog, pairs: readonly BuildPair[]): BuildResult => buildChangeSet({ catalog, pairs, fileName: 'F', now: 'n' });
const created = (android: number, web: number): VariableInfo =>
  variable('v-min', NAME, 'c', { scopes: ['WIDTH_HEIGHT'], valuesByMode: { android: num(android), web: num(web) } });

describe('applying again when Figma has no layer for the property', () => {
  it('creates the variable the first time only', () => {
    const first = catalogWith();
    expect(build(first, [link(first, 'android', 48)]).changeSet.ops).toMatchObject([{ op: 'create-variable', name: NAME }]);
    const second = catalogWith(created(48, 48));
    const pair = link(second, 'android', 48);
    expect(pair.recommendations[0]).toMatchObject({ action: 'keep', selected: false });
    expect(pair.recommendations[0]?.reason).toBe(`${NAME} already holds this value. Figma component has no min height — add it and bind it`);
    expect(build(second, [pair]).changeSet.ops).toEqual([]);
  });

  it('updates the existing variable in the link\'s own mode when the code value changed', () => {
    const catalog = catalogWith(created(48, 48));
    const r = build(catalog, [link(catalog, 'android', 48), link(catalog, 'web', 40)]);
    expect(r.changeSet.ops).toEqual([{ op: 'set-value', variableId: 'v-min', modeIds: ['web'], value: num(40) }]);
    expect(r.conflicts).toEqual([]);
  });

  it('does not reuse a variable of another type', () => {
    const catalog = catalogWith(variable('v-text', NAME, 'c', { resolvedType: 'STRING', valuesByMode: {} }));
    expect(build(catalog, [link(catalog, 'android', 48)]).changeSet.ops).toMatchObject([{ op: 'create-variable', name: `${NAME}-2` }]);
  });
});
