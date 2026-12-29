// Regression tests for review findings 0, 1, 2, 7 and 8 (writes Figma would reject or render wrong).
import { describe, expect, it } from 'vitest';
import { recommend, type RecommendContext } from './recommend';
import { BLUE, catalog, codeProp, diff, figmaProp, iosTarget, newExtTarget, num, px, rgb, variable, webTarget } from './fixtures';
import { buildChangeSet, type BuildPair } from '../changeset/build';
import { toRestBody } from '../changeset/rest';
import type { ChangeOp, ChangeSet, CompareTarget, PropertyDiff, Recommendation, VariableCatalog } from '../../shared/spec';

const ctx = (over: Partial<RecommendContext> = {}): RecommendContext => ({ catalog, target: iosTarget, componentName: 'Button', usage: {}, writeCodeSyntax: false, ...over });
const one = (d: PropertyDiff, over: Partial<RecommendContext> = {}): Recommendation => {
  const rec = recommend([d], ctx(over))[0];
  if (!rec) throw new Error('no recommendation');
  return rec;
};
const build = (d: PropertyDiff, rec: Recommendation, target: CompareTarget = iosTarget, cat: VariableCatalog = catalog) => {
  const pairs: BuildPair[] = [{ pairId: 'p', mappingId: 'm', target, diffs: [d], recommendations: [rec] }];
  return buildChangeSet({ catalog: cat, fileName: 'F', now: '2026-12-24T00:00:00Z', pairs });
};
const cs = (ops: readonly ChangeOp[]): ChangeSet => ({ version: 1, createdAt: 'x', fileName: 'F', targets: [iosTarget], pairs: [], ops });

describe('finding 0 — override/alias only on Brand-owned local variables', () => {
  const d = diff({ field: 'radius', status: 'mismatch', code: codeProp('radius', px(16)), figma: figmaProp('radius', px(12), 'radius-12') });

  it('does not recommend override or alias for a Primitives variable; offers a Brand variable or create instead', () => {
    const rec = one(d);
    expect(rec.options).not.toContain('override');
    expect(rec.options).not.toContain('alias');
    expect(rec.action).toBe('create-variable');
    expect(rec.newVariable?.collectionId).toBe('brand');
    expect(rec.reason).toMatch(/Not overriding: radius\/12 belongs to Primitives, not Brand/);
  });

  it('rebinds to a matching Brand variable when one exists', () => {
    const d12 = diff({ field: 'radius', status: 'mismatch', code: codeProp('radius', px(8)), figma: figmaProp('radius', px(12), 'radius-12') });
    expect(one(d12)).toMatchObject({ action: 'bind', targetVariable: { id: 'v-radius' } });
  });

  it('never emits set-override / set-value for a non-Brand variable, even from a forged recommendation', () => {
    const forged: Recommendation = { diffId: d.id, action: 'override', options: ['override'], variable: { id: 'radius-12', name: 'radius/12', collectionId: 'prim' }, value: num(16), scope: 'all-brands', affectedComponents: [], selected: true, reason: '' };
    const ios = build(d, forged);
    expect(ios.changeSet.ops).toEqual([]);
    expect(ios.rejected).toEqual([{ pairId: 'p', diffId: d.id, variableId: 'radius-12', reason: expect.stringMatching(/Primitives/) }]);
    expect(build(d, forged, webTarget).changeSet.ops).toEqual([]);
  });

  it('REST conversion skips writes into a collection that is not the extension parent or not the variable\'s own', () => {
    const { body, skipped } = toRestBody(cs([
      { op: 'set-override', variableId: 'radius-12', collectionId: 'ios', parentModeIds: ['acme', 'nova'], value: num(16) },
      { op: 'set-value', variableId: 'radius-12', modeIds: ['acme', 'nova'], value: num(16) },
    ]), catalog);
    expect(body).toEqual({});
    expect(skipped.map((s) => s.index)).toEqual([0, 1]);
  });
});

describe('finding 1 — value type must match the variable type', () => {
  const wt = variable('v-wt', 'font/weight/label', 'brand', { resolvedType: 'STRING', scopes: ['FONT_STYLE'], valuesByMode: { acme: { type: 'string', value: 'Semi Bold' }, nova: { type: 'string', value: 'Semi Bold' } } });
  const cat: VariableCatalog = { ...catalog, variables: [...catalog.variables, wt] };
  const d = diff({ field: 'font-weight', status: 'mismatch', code: codeProp('font-weight', px(700)), figma: { ...figmaProp('font-weight', { type: 'number', value: 600, unit: 'none' }), variable: { id: 'v-wt', name: wt.name, collectionId: 'brand' } } });

  it('writes a style name into a STRING font-style variable', () => {
    const rec = one(d, { catalog: cat });
    expect(rec).toMatchObject({ action: 'override', value: { type: 'string', value: 'Bold' } });
    const ops = build(d, rec, iosTarget, cat).changeSet.ops;
    expect(ops).toContainEqual({ op: 'set-override', variableId: 'v-wt', collectionId: 'ios', parentModeIds: ['acme', 'nova'], value: { type: 'string', value: 'Bold' } });
  });

  it('drops a FLOAT write into a STRING variable in build and REST', () => {
    const forged: Recommendation = { ...one(d, { catalog: cat }), value: num(700) };
    const built = build(d, forged, iosTarget, cat);
    expect(built.changeSet.ops.filter((o) => o.op === 'set-override')).toEqual([]);
    expect(built.rejected[0]?.reason).toMatch(/STRING/);
    const { body, skipped } = toRestBody(cs([{ op: 'set-override', variableId: 'v-wt', collectionId: 'ios', parentModeIds: ['acme'], value: num(700) }]), cat);
    expect(body).toEqual({});
    expect(skipped[0]?.reason).toMatch(/number value can't be written to a STRING variable/);
  });
});

describe('finding 2 — paint opacity is divided out of the written alpha', () => {
  const bound = (codeAlpha: number): PropertyDiff => diff({
    field: 'background', status: 'mismatch', code: codeProp('background', rgb(1, 0, 0, codeAlpha)),
    figma: { ...figmaProp('background', { ...BLUE, a: 0.5 }, 'v-primary'), paintOpacity: 0.5 },
  });

  it('overrides with alpha = code alpha / paint opacity', () => {
    const rec = one(bound(0.5));
    expect(rec.action).toBe('override');
    expect(rec.value).toEqual(rgb(1, 0, 0, 1));
    expect(rec.reason).not.toMatch(/Review/);
  });

  it('clamps and flags when the paint opacity is below the code alpha', () => {
    const rec = one(bound(0.8));
    expect(rec.value).toEqual(rgb(1, 0, 0, 1));
    expect(rec.reason).toMatch(/Review: the layer paint opacity \(50%\) is below the code alpha/);
  });

  it('seeds a new variable with the unfolded Figma value', () => {
    const d = diff({ field: 'background', status: 'unbound', code: codeProp('background', rgb(0, 1, 0, 0.25)), figma: { ...figmaProp('background', rgb(0, 0, 1, 0.25)), paintOpacity: 0.5 } });
    const rec = one(d);
    expect(rec.newVariable?.value).toEqual(rgb(0, 0, 1, 0.5));
    expect(rec.value).toEqual(rgb(0, 1, 0, 0.5));
  });
});

describe('finding 7 — alias cycle check covers every brand mode the write touches', () => {
  const x = variable('v-x', 'radius/x', 'brand', { scopes: ['CORNER_RADIUS'], valuesByMode: { acme: num(12), nova: { type: 'alias', id: 'v-radius' } } });
  const cat: VariableCatalog = { ...catalog, variables: [...catalog.variables.filter((v) => v.id !== 'radius-12' && v.id !== 'v-radius-md'), x] };
  const d = diff({ field: 'radius', status: 'mismatch', code: codeProp('radius', px(12)), figma: figmaProp('radius', px(8), 'v-radius') });

  it('does not offer an alias that would cycle in another brand (all-brands scope)', () => {
    const rec = one(d, { catalog: cat });
    expect(rec.options).not.toContain('alias');
    expect(rec.action).toBe('override');
  });

  it('still offers it when only the target brand is written', () => {
    const target: CompareTarget = { ...iosTarget, scope: { dimensions: 'this-brand', colors: 'this-brand' } };
    expect(one(d, { catalog: cat, target }).options).toContain('alias');
  });
});

describe('finding 8 — missing-in-figma with an extension keeps the platform value in the extension', () => {
  const d = diff({ field: 'gap', status: 'missing-in-figma', code: codeProp('gap', px(10)) });

  it('creates the variable, seeds base from code, and also writes the platform override; the reason flags it', () => {
    const rec = one(d, { target: newExtTarget });
    expect(rec.action).toBe('create-variable');
    expect(rec.reason).toMatch(/Base value seeded from Android code \(also set as an override in Brand · Android\) — review/);
    const ops = build(d, rec, newExtTarget).changeSet.ops;
    expect(ops[0]).toMatchObject({ op: 'create-extension', tempId: 'tmp:ext' });
    expect(ops).toContainEqual(expect.objectContaining({ op: 'create-variable', values: { acme: num(10), nova: num(10) } }));
    expect(ops).toContainEqual({ op: 'set-override', variableId: 'tmp:var:1', collectionId: 'tmp:ext', parentModeIds: ['acme', 'nova'], value: num(10) });
  });

  it('writes nothing extra on web (no extension: base Brand is the platform value)', () => {
    const rec = one(d, { target: webTarget });
    expect(rec.reason).not.toMatch(/seeded/);
    expect(build(d, rec, webTarget).changeSet.ops.map((o) => o.op)).toEqual(['create-variable']);
  });
});
