import { describe, expect, it } from 'vitest';
import { buildChangeSet, type BuildInput, type BuildPair } from './build';
import { recommend, withAction } from '../recommend/recommend';
import { BLUE, catalog, codeProp, diff, figmaProp, iosTarget, newExtTarget, num, px, rgb, webTarget } from '../recommend/fixtures';
import type { CompareTarget, PropertyDiff, Recommendation } from '../../shared/spec';

const radius = diff({ field: 'radius', status: 'mismatch', code: codeProp('radius', px(12), 'Radius.md'), figma: figmaProp('radius', px(8), 'v-radius', '1:5') });
const height = diff({ field: 'height', status: 'mismatch', code: codeProp('height', px(52)), figma: figmaProp('height', px(48), 'v-height') });
const bg = diff({ field: 'background', status: 'unbound', code: codeProp('background', rgb(0, 0, 0), 'Color.brandPrimary'), figma: figmaProp('background', rgb(0, 0, 0), undefined, '1:2') });
const pressed = diff({
  field: 'background', state: 'pressed', status: 'unbound', id: 'background|pressed|',
  code: codeProp('background', rgb(0, 0.2, 0.6), undefined, 'pressed'), figma: { ...figmaProp('background', rgb(0, 0.2, 0.5), undefined, '1:3'), state: 'pressed' },
});

function pair(pairId: string, diffs: readonly PropertyDiff[], target: CompareTarget = iosTarget, componentName = 'Button'): BuildPair {
  return { pairId, mappingId: 'button', target, diffs, recommendations: recommend(diffs, { catalog, target, componentName, usage: {}, writeCodeSyntax: true }) };
}
const input = (pairs: readonly BuildPair[]): BuildInput => ({ catalog, fileName: 'DS Library', fileKey: 'KEY', now: '2026-12-24T10:00:00Z', pairs });

describe('buildChangeSet', () => {
  it('orders ops: create → writes → binds → code syntax', () => {
    const { changeSet, conflicts } = buildChangeSet(input([pair('ios:button', [radius, height, bg, pressed])]));
    // The layer shows black in every mode; bound to brand/primary, Nova (no code value) shows its blue.
    expect(conflicts).toEqual([{ kind: 'appearance', variableId: 'v-primary', modeIds: ['nova'], property: 'background', values: [BLUE, rgb(0, 0, 0)] }]);
    expect(changeSet).toMatchObject({ version: 1, createdAt: '2026-12-24T10:00:00Z', fileKey: 'KEY', fileName: 'DS Library', pairs: ['ios:button'] });
    expect(changeSet.ops).toEqual([
      { op: 'create-variable', tempId: 'tmp:var:1', name: 'button/bg/pressed', collectionId: 'brand', resolvedType: 'COLOR', scopes: ['FRAME_FILL', 'SHAPE_FILL'], values: { acme: rgb(0, 0.2, 0.5), nova: rgb(0, 0.2, 0.5) } },
      { op: 'set-override', variableId: 'v-radius', collectionId: 'ios', parentModeIds: ['acme', 'nova'], value: { type: 'alias', id: 'radius-12' } },
      { op: 'set-override', variableId: 'v-height', collectionId: 'ios', parentModeIds: ['acme', 'nova'], value: num(52) },
      { op: 'set-override', variableId: 'v-primary', collectionId: 'ios', parentModeIds: ['acme'], value: rgb(0, 0, 0) },
      { op: 'set-override', variableId: 'tmp:var:1', collectionId: 'ios', parentModeIds: ['acme'], value: rgb(0, 0.2, 0.6) },
      { op: 'bind', nodeId: '1:2', field: 'background', variableId: 'v-primary' },
      { op: 'bind', nodeId: '1:3', field: 'background', variableId: 'tmp:var:1' },
      { op: 'set-code-syntax', variableId: 'v-radius', platform: 'iOS', value: 'Radius.md' },
    ]);
  });

  it('skips unselected, keep and ignore recommendations', () => {
    const p = pair('ios:button', [radius, height, diff({ field: 'gap', status: 'match' })]);
    const recs: Recommendation[] = p.recommendations.map((r, i) => (i === 0 ? withAction(r, 'ignore') : i === 1 ? { ...r, selected: false } : r));
    expect(buildChangeSet(input([{ ...p, recommendations: recs }])).changeSet.ops).toEqual([]);
  });

  it('creates the extension first when one is requested and an override is written', () => {
    const { changeSet } = buildChangeSet(input([pair('android:button', [height], newExtTarget)]));
    expect(changeSet.ops[0]).toEqual({ op: 'create-extension', tempId: 'tmp:ext', parentCollectionId: 'brand', name: 'Brand · Android' });
    expect(changeSet.ops[1]).toMatchObject({ op: 'set-override', collectionId: 'tmp:ext', variableId: 'v-height' });
    expect(changeSet.fileKey).toBe('KEY');
  });

  it('does not create an extension when nothing is overridden', () => {
    const same = diff({ ...bg, code: codeProp('background', BLUE, 'Color.brandPrimary') });
    const { changeSet } = buildChangeSet(input([pair('android:button', [same], newExtTarget)]));
    expect(changeSet.ops.map((o) => o.op)).toEqual(['bind', 'set-code-syntax']);
  });

  it('writes base values when there is no extension', () => {
    const { changeSet } = buildChangeSet({ ...input([pair('web:button', [height], webTarget)]), fileKey: undefined });
    expect(changeSet.ops).toEqual([{ op: 'set-value', variableId: 'v-height', modeIds: ['acme', 'nova'], value: num(52) }]);
    expect('fileKey' in changeSet).toBe(false);
  });

  it('deduplicates identical ops across pairs', () => {
    const { changeSet, conflicts } = buildChangeSet(input([pair('a', [height]), pair('b', [height], iosTarget, 'Chip')]));
    expect(changeSet.ops.filter((o) => o.op === 'set-override')).toHaveLength(1);
    expect(changeSet.pairs).toEqual(['a', 'b']);
    expect(conflicts).toEqual([]);
  });

  it('keeps the first value and reports conflicts for the same variable and modes', () => {
    const h60 = diff({ ...height, code: codeProp('height', px(60)) });
    const h70 = diff({ ...height, code: codeProp('height', px(70)) });
    const { changeSet, conflicts } = buildChangeSet(input([pair('a', [height]), pair('b', [h60]), pair('c', [h70]), pair('d', [h60])]));
    expect(changeSet.ops).toEqual([{ op: 'set-override', variableId: 'v-height', collectionId: 'ios', parentModeIds: ['acme', 'nova'], value: num(52) }]);
    expect(conflicts).toEqual([{ kind: 'value', variableId: 'v-height', modeIds: ['acme', 'nova'], values: [num(52), num(60), num(70)] }]);
  });

  it('writes only the modes not claimed yet when scopes overlap', () => {
    const thisBrand: CompareTarget = { ...iosTarget, scope: { dimensions: 'this-brand', colors: 'this-brand' } };
    const first = pair('a', [height], thisBrand);
    const second = pair('b', [height]);
    const { changeSet } = buildChangeSet(input([first, second]));
    expect(changeSet.ops).toEqual([
      { op: 'set-override', variableId: 'v-height', collectionId: 'ios', parentModeIds: ['acme'], value: num(52) },
      { op: 'set-override', variableId: 'v-height', collectionId: 'ios', parentModeIds: ['nova'], value: num(52) },
    ]);
  });

  it('creates a variable once when several pairs need the same name', () => {
    const other = { ...pressed, figma: pressed.figma ? { ...pressed.figma, nodeId: '9:9' } : undefined };
    const { changeSet, conflicts } = buildChangeSet(input([pair('a', [pressed]), pair('b', [other])]));
    expect(changeSet.ops.filter((o) => o.op === 'create-variable')).toHaveLength(1);
    expect(changeSet.ops.filter((o) => o.op === 'bind').map((o) => o.op === 'bind' && o.variableId)).toEqual(['tmp:var:1', 'tmp:var:1']);
    expect(conflicts).toEqual([]);
  });

  it('reports a conflict when the same new variable gets different base values', () => {
    const other = { ...pressed, figma: pressed.figma ? { ...pressed.figma, value: BLUE } : undefined };
    const { conflicts } = buildChangeSet(input([pair('a', [pressed]), pair('b', [other])]));
    expect(conflicts).toEqual([{ kind: 'value', variableId: 'tmp:var:1', modeIds: ['acme', 'nova'], values: [rgb(0, 0.2, 0.5), BLUE] }]);
  });

  it('reports conflicting code syntax on one variable', () => {
    const r2 = diff({ ...radius, code: codeProp('radius', px(12), 'Radius.medium') });
    const { changeSet, conflicts } = buildChangeSet(input([pair('a', [radius]), pair('b', [r2])]));
    expect(changeSet.ops.filter((o) => o.op === 'set-code-syntax')).toHaveLength(1);
    expect(conflicts).toEqual([{ kind: 'code-syntax', variableId: 'v-radius', modeIds: ['iOS'], values: [{ type: 'string', value: 'Radius.md' }, { type: 'string', value: 'Radius.medium' }] }]);
  });

  it('falls back to the target brand mode when the brand collection is unknown', () => {
    const target: CompareTarget = { ...webTarget, brandCollectionId: 'missing' };
    const moved = { ...catalog, variables: catalog.variables.map((v) => (v.id === 'v-height' ? { ...v, collectionId: 'missing' } : v)) };
    const recommendations = recommend([height], { catalog: moved, target, componentName: 'Button', usage: {}, writeCodeSyntax: true });
    const { changeSet } = buildChangeSet({ ...input([]), catalog: moved, pairs: [{ pairId: 'a', mappingId: 'button', target, diffs: [height], recommendations }] });
    expect(changeSet.ops).toEqual([{ op: 'set-value', variableId: 'v-height', modeIds: ['acme'], value: { type: 'alias', id: 'v-size-52' } }]);
  });

  it('skips binds without a layer and recommendations without their data', () => {
    const p = pair('a', [bg]);
    const orphan: BuildPair = { ...p, diffs: [] };
    expect(buildChangeSet(input([orphan])).changeSet.ops).toEqual([]);
    const rec = recommend([height], { catalog, target: iosTarget, componentName: 'Button', usage: {}, writeCodeSyntax: false })[0];
    if (!rec) throw new Error('fixture');
    const broken: Recommendation[] = [{ ...rec, value: undefined }, { ...rec, action: 'create-variable', newVariable: undefined }, { ...rec, action: 'alias', targetVariable: undefined }, { ...rec, action: 'bind', targetVariable: undefined }];
    expect(buildChangeSet(input([{ pairId: 'x', mappingId: 'button', target: iosTarget, diffs: [height], recommendations: broken }])).changeSet.ops).toEqual([]);
  });

  it('uses the brand modes when the new variable collection is unknown', () => {
    const rec = recommend([pressed], { catalog, target: webTarget, componentName: 'Button', usage: {}, writeCodeSyntax: false })[0];
    if (!rec?.newVariable) throw new Error('fixture');
    const moved: Recommendation = { ...rec, newVariable: { ...rec.newVariable, collectionId: 'elsewhere' } };
    const { changeSet } = buildChangeSet(input([{ pairId: 'x', mappingId: 'button', target: webTarget, diffs: [pressed], recommendations: [moved] }]));
    expect(changeSet.ops[0]).toMatchObject({ op: 'create-variable', collectionId: 'elsewhere', values: { acme: rgb(0, 0.2, 0.6), nova: rgb(0, 0.2, 0.5) } });
    expect(changeSet.ops.map((o) => o.op)).toEqual(['create-variable', 'bind']);
  });
});
