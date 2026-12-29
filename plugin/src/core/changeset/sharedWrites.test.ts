// Binding a layer to an existing variable: what is overwritten, who else uses it, and which modes change without a code value.
import { describe, expect, it } from 'vitest';
import type { CompareTarget, PropertyDiff, VariableCatalog } from '../../shared/spec';
import { recommend, withAction } from '../recommend/recommend';
import { codeProp, diff, figmaProp, num, px, variable } from '../recommend/fixtures';
import { buildChangeSet, conflictMessage, plannedRowId, type BuildPair, type PlannedRow } from './build';
import { joinedPlan, plannedReason, plannedText } from './planned';

const cat: VariableCatalog = {
  collections: [{ id: 'plat', name: 'Platform', modes: [{ id: 'a', name: 'iOS' }, { id: 'b', name: 'Android' }], variableCount: 1, isExtension: false }],
  variables: [variable('sp', 'spacing/md', 'plat', { scopes: ['GAP'], valuesByMode: { a: num(16), b: num(16) } })],
  overrides: {},
};
const target = (platform: 'ios' | 'android'): CompareTarget => ({
  brandCollectionId: 'plat', brandModeId: platform === 'ios' ? 'a' : 'b', brandModeName: platform === 'ios' ? 'iOS' : 'Android', platform, scope: { dimensions: 'this-brand', colors: 'this-brand' },
});
const gap = (code: number, token?: string): PropertyDiff =>
  diff({ field: 'gap', label: 'Gap', status: 'mismatch', code: codeProp('gap', px(code), token), figma: figmaProp('gap', px(10), undefined, '1:1') });
const pair = (platform: 'ios' | 'android', d: PropertyDiff): BuildPair => ({
  pairId: platform, mappingId: 'button', target: target(platform), diffs: [d],
  recommendations: recommend([d], { catalog: cat, target: target(platform), componentName: 'Button', usage: { sp: ['Card', 'List'] }, writeCodeSyntax: false }),
});
const ios = pair('ios', gap(12, 'Spacing.md'));
const android = pair('android', gap(20));
const build = (pairs: readonly BuildPair[]) => buildChangeSet({ catalog: cat, pairs, fileName: 'F', now: 'n' });
const planOf = (rows: readonly PlannedRow[], p: BuildPair): PlannedRow | undefined => rows.find((r) => r.id === plannedRowId(p.pairId, p.diffs[0].id));

describe('writing into an existing variable through a bind', () => {
  it('knows the other users of the bind target', () => {
    expect(ios.recommendations[0]).toMatchObject({ action: 'bind', targetVariable: { id: 'sp' }, affectedComponents: ['Card', 'List'] });
    expect(android.recommendations[0]).toMatchObject({ action: 'create-variable', affectedComponents: [] });
  });

  it('says which value is overwritten, also on the row that wanted a new variable', () => {
    const { rows, changeSet } = build([ios, android]);
    expect(changeSet.ops.map((o) => o.op)).toEqual(['set-value', 'set-value', 'bind']);
    const [forIos, forAndroid] = [planOf(rows, ios), planOf(rows, android)];
    expect(forIos).toMatchObject({ effect: 'write', value: num(12), was: num(16) });
    expect(plannedText(joinedPlan(ios.recommendations[0], forIos)!)).toBe('→ spacing/md = 12 (was 16)');
    expect(plannedText(joinedPlan(android.recommendations[0], forAndroid)!)).toBe('→ spacing/md = 20 (was 16)');
    const reason = plannedReason(android.recommendations[0], forAndroid, 'Android');
    expect(reason).toContain('Sets spacing/md = 20 in Android (was 16)');
    expect(reason).not.toMatch(/^Create/);
  });
});

describe('modes without a code value', () => {
  const message = 'Gap: Android will show 16 instead of 10, because the layer is bound to spacing/md and no code value is written there';

  it('reports a deselected or kept link whose appearance changes, and writes nothing for it', () => {
    const off: BuildPair = { ...android, recommendations: android.recommendations.map((r) => ({ ...r, selected: false })) };
    const kept: BuildPair = { ...android, recommendations: android.recommendations.map((r) => withAction(r, 'keep')) };
    [off, kept].forEach((p) => {
      const r = build([ios, p]);
      expect(r.changeSet.ops.filter((o) => o.op === 'set-value')).toEqual([{ op: 'set-value', variableId: 'sp', modeIds: ['a'], value: num(12) }]);
      expect(r.conflicts).toEqual([{ kind: 'appearance', variableId: 'sp', modeIds: ['b'], property: 'Gap', values: [num(16), num(10)] }]);
      expect(conflictMessage(r.conflicts[0], r.changeSet, cat)).toBe(message);
      expect(planOf(r.rows, p)).toMatchObject({ effect: 'changed', value: num(16), was: num(10) });
      expect(plannedReason(p.recommendations[0], planOf(r.rows, p), 'Android')).toContain('Android will show 16 instead of 10');
    });
  });

  it('reports a mode that no link uses', () => {
    const r = build([ios]);
    expect(r.conflicts.map((c) => conflictMessage(c, r.changeSet, cat))).toEqual([message]);
  });

  it('is silent when the variable already holds what the layer shows', () => {
    const same: VariableCatalog = { ...cat, variables: [variable('sp', 'spacing/md', 'plat', { scopes: ['GAP'], valuesByMode: { a: num(16), b: num(10) } })] };
    expect(buildChangeSet({ catalog: same, pairs: [ios], fileName: 'F', now: 'n' }).conflicts).toEqual([]);
  });
});
