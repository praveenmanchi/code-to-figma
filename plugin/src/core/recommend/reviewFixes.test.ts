// Regression tests: font-style spelling, opacity scale (catalog 0–100, specs / change sets 0–1), finding 8 with a different-typed Figma value, withAction notes.
import { describe, expect, it } from 'vitest';
import { recommend, withAction, type RecommendContext } from './recommend';
import { catalog, codeProp, diff, figmaProp, iosTarget, newExtTarget, num, px, variable } from './fixtures';
import { buildChangeSet } from '../changeset/build';
import { styleConventionOf, styleFromWeight } from '../units/fontWeight';
import type { CompareTarget, PropertyDiff, Recommendation, SpecValue, VariableCatalog, VariableValue } from '../../shared/spec';

const ctx = (over: Partial<RecommendContext> = {}): RecommendContext => ({ catalog, target: iosTarget, componentName: 'Button', usage: {}, writeCodeSyntax: false, ...over });
const one = (d: PropertyDiff, over: Partial<RecommendContext> = {}): Recommendation => {
  const rec = recommend([d], ctx(over))[0];
  if (!rec) throw new Error('no recommendation');
  return rec;
};
const str = (value: string): VariableValue => ({ type: 'string', value });
const weight = (value: number): SpecValue => ({ type: 'number', value, unit: 'none' });

function styleCase(acme: string, nova: string, code: number): Recommendation {
  const wt = variable('v-wt', 'font/weight/label', 'brand', { resolvedType: 'STRING', scopes: ['FONT_STYLE'], valuesByMode: { acme: str(acme), nova: str(nova) } });
  const cat: VariableCatalog = { ...catalog, variables: [...catalog.variables, wt] };
  const figma = { ...figmaProp('font-weight', weight(600)), variable: { id: 'v-wt', name: wt.name, collectionId: 'brand' } };
  return one(diff({ field: 'font-weight', status: 'mismatch', code: codeProp('font-weight', weight(code)), figma }), { catalog: cat });
}

describe('font-style coercion keeps the variable spelling and slant', () => {
  it('follows a joined lowercase spelling ("Semibold" → "Extrabold")', () => {
    expect(styleCase('Semibold', 'Semibold', 800).value).toEqual(str('Extrabold'));
  });
  it('follows a camel spelling and keeps the italic suffix', () => {
    expect(styleCase('SemiBold Italic', 'SemiBold Italic', 800).value).toEqual(str('ExtraBold Italic'));
    expect(styleCase('Bold Italic', 'Bold Italic', 600).value).toEqual(str('Semi Bold Italic'));
  });
  it('learns the spelling from another mode when one mode has no compound word', () => {
    expect(styleCase('Bold', 'Extrabold', 600).value).toEqual(str('Semibold'));
  });
  it('routes an unparseable current value to review instead of guessing', () => {
    const rec = styleCase('Condensed Wide', 'Condensed Wide', 700);
    expect(rec).toMatchObject({ action: 'keep', selected: false });
    expect(rec.value).toBeUndefined();
    expect(rec.reason).toMatch(/Not overriding: the current value "Condensed Wide" of font\/weight\/label .* review manually/);
    expect(rec.notes).toEqual([rec.reason]);
  });
  it('routes modes that disagree on italic to review', () => {
    expect(styleCase('Bold', 'Bold Italic', 700).action).toBe('keep');
  });
  it('fontWeight helpers parse and apply a convention', () => {
    expect(styleConventionOf('Semi-Bold Oblique')).toEqual({ spelling: { sep: '-', capital: true }, suffix: ' Oblique' });
    expect(styleConventionOf('Condensed')).toBeUndefined();
    expect(styleFromWeight(400, { suffix: ' Italic' })).toBe('Italic');
    expect(styleFromWeight(200, { spelling: { sep: '', capital: false } })).toBe('Extralight');
    expect(styleFromWeight(600)).toBe('Semi Bold');
  });
});

describe('opacity variables are on 0–100, code opacity on 0–1', () => {
  it('aliases a bound opacity variable to the primitive holding the same opacity (0.4 ↔ 40)', () => {
    const rec = one(diff({ field: 'opacity', status: 'mismatch', code: codeProp('opacity', px(0.4)), figma: figmaProp('opacity', px(0.5), 'v-disabled') }));
    expect(rec).toMatchObject({ action: 'alias', value: num(0.4) });
    expect(rec.targetVariable?.id).toBe('opacity-40');
    expect(rec.reason).toBe('Alias opacity/disabled → opacity/40 in Brand · iOS (all brands)');
  });
  it('keeps written values on 0–1 (apply / REST convert at the variable boundary)', () => {
    const d = diff({ field: 'opacity', status: 'mismatch', code: codeProp('opacity', px(0.3)), figma: figmaProp('opacity', px(0.5), 'v-disabled') });
    const rec = one(d);
    expect(rec).toMatchObject({ action: 'override', value: num(0.3) });
    const ops = buildChangeSet({ catalog, fileName: 'F', now: 'x', pairs: [{ pairId: 'p', mappingId: 'm', target: iosTarget, diffs: [d], recommendations: [rec] }] }).changeSet.ops;
    expect(ops).toContainEqual({ op: 'set-override', variableId: 'v-disabled', collectionId: 'ios', parentModeIds: ['acme', 'nova'], value: num(0.3), field: 'opacity' });
  });
  it('binds an unbound layer to the opacity variable with the same value (0.5 ↔ 50)', () => {
    const rec = one(diff({ field: 'opacity', status: 'mismatch', code: codeProp('opacity', px(0.5)), figma: figmaProp('opacity', px(1)) }));
    expect(rec.action).toBe('bind');
    expect(rec.targetVariable?.id).toBe('v-disabled');
  });
  it('creates opacity variables with 0–1 values and the OPACITY scope (apply scales them)', () => {
    const fromCode = one(diff({ field: 'opacity', status: 'missing-in-figma', code: codeProp('opacity', px(0.3)) }));
    expect(fromCode.newVariable).toMatchObject({ value: num(0.3), scopes: ['OPACITY'] });
    const seeded = one(diff({ field: 'opacity', status: 'mismatch', code: codeProp('opacity', px(0.35)), figma: figmaProp('opacity', px(0.25)) }));
    expect(seeded.newVariable?.value).toEqual(num(0.25));
    expect(seeded.value).toEqual(num(0.35));
  });
});

describe('finding 8 — Figma value of a different type still seeds the base from code', () => {
  const d = diff({ field: 'font-weight', status: 'mismatch', code: codeProp('font-weight', weight(700)), figma: figmaProp('font-weight', { type: 'string', value: 'Condensed' }) });
  const build = (rec: Recommendation, target: CompareTarget) =>
    buildChangeSet({ catalog, fileName: 'F', now: 'x', pairs: [{ pairId: 'p', mappingId: 'm', target, diffs: [d], recommendations: [rec] }] }).changeSet.ops;

  it('flags the seeded base and writes the platform override', () => {
    const rec = one(d, { target: newExtTarget });
    expect(rec.action).toBe('create-variable');
    expect(rec.newVariable?.value).toEqual(num(700));
    expect(rec.reason).toMatch(/Base value seeded from Android code \(also set as an override in Brand · Android\) — review/);
    expect(build(rec, newExtTarget)).toContainEqual({ op: 'set-override', variableId: 'tmp:var:1', collectionId: 'tmp:ext', parentModeIds: ['acme', 'nova'], value: num(700) });
  });
});

describe('withAction keeps review / "Not overriding" notes without full context', () => {
  const d = diff({ field: 'radius', status: 'mismatch', code: codeProp('radius', px(8)), figma: figmaProp('radius', px(12), 'radius-12') });

  it('re-appends the note when switching action', () => {
    const rec = one(d);
    expect(rec.options).toEqual(['bind', 'create-variable', 'keep', 'ignore']);
    expect(rec.notes?.[0]).toMatch(/^Not overriding: radius\/12 belongs to Primitives/);
    const created = withAction(rec, 'create-variable');
    expect(created.reason).toMatch(/^Create .* and bind it\. Not overriding: radius\/12 belongs to Primitives/);
    expect(withAction(created, 'bind').reason).toMatch(/^Bind to button\/radius.*\. Not overriding: radius\/12/);
    expect(withAction(rec, 'keep').reason).toMatch(/^Kept as is — nothing will be written\. Not overriding/);
    expect(withAction(rec, 'bind', { catalog, target: iosTarget, diff: d }).reason).toMatch(/Not overriding: radius\/12/);
  });

  it('drops the seeded-base note for actions it does not apply to', () => {
    const rec = one(diff({ field: 'gap', status: 'missing-in-figma', code: codeProp('gap', px(10)) }), { target: newExtTarget });
    expect(rec.notes?.some((n) => n.startsWith('Base value seeded'))).toBe(true);
    expect(withAction(rec, 'keep').reason).toBe('Kept as is — nothing will be written');
    expect(withAction(withAction(rec, 'keep'), 'create-variable').reason).toMatch(/Base value seeded from Android code/);
  });
});
