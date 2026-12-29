// Rule 8 of docs/multi-source-mapping.md: several links, one variable per layer property, one mode each.
import { describe, expect, it } from 'vitest';
import { buildChangeSet, conflictMessage, plannedRowId, previewRows, type BuildPair, type BuildResult } from './build';
import { recommend, withAction } from '../recommend/recommend';
import { codeProp, diff, figmaProp, num, px, rgb, variable } from '../recommend/fixtures';
import type { ChangeOp, CompareTarget, PropertyDiff, Recommendation, VariableCatalog, VariableInfo } from '../../shared/spec';
import type { Platform } from '../../shared/types';

const all = (value: VariableInfo['valuesByMode'][string]) => ({ ios: value, android: value, web: value });
const cat: VariableCatalog = {
  collections: [
    { id: 'prim', name: 'Primitives', modes: [{ id: 'p0', name: 'Default' }], variableCount: 2, isExtension: false },
    { id: 'brand', name: 'Brand', modes: [{ id: 'ios', name: 'iOS' }, { id: 'android', name: 'Android' }, { id: 'web', name: 'Web' }], variableCount: 3, isExtension: false },
  ],
  variables: [
    variable('p-8', 'radius/8', 'prim', { valuesByMode: { p0: num(8) } }),
    variable('p-12', 'radius/12', 'prim', { valuesByMode: { p0: num(12) } }),
    variable('v-md', 'radius/md', 'brand', { scopes: ['CORNER_RADIUS'], valuesByMode: all(num(6)) }),
    variable('v-lg', 'radius/lg', 'brand', { scopes: ['CORNER_RADIUS'], valuesByMode: all(num(9)) }),
    variable('v-h', 'control/height', 'brand', { scopes: ['WIDTH_HEIGHT'], valuesByMode: all(num(44)) }),
  ],
  overrides: {},
};

const target = (platform: Platform, over: Partial<CompareTarget> = {}): CompareTarget => ({
  brandCollectionId: 'brand', brandModeId: platform, brandModeName: platform, platform, scope: { dimensions: 'this-brand', colors: 'this-brand' }, ...over,
});
const promo = target('web', { brandModeId: 'ios', brandModeName: 'iOS', newMode: { tempId: 'tmp:mode:brand:webpromo', name: 'Web promo' } });

function link(t: CompareTarget, diffs: readonly PropertyDiff[], opts: { mappingId?: string; linkId?: string; catalog?: VariableCatalog; edit?: (r: Recommendation) => Recommendation } = {}): BuildPair {
  const recs = recommend(diffs, { catalog: opts.catalog ?? cat, target: t, componentName: 'Button', usage: {}, writeCodeSyntax: true });
  const mappingId = opts.mappingId ?? 'button';
  return { pairId: `${mappingId}/${opts.linkId ?? t.platform}`, mappingId, target: t, diffs, recommendations: recs.map((r) => opts.edit?.(r) ?? r) };
}
/** Unbound layer 1:1 with a Figma height of 40. */
const height = (code: number | undefined, status: PropertyDiff['status'] = code === 40 ? 'match' : 'mismatch', token?: string): PropertyDiff =>
  diff({ field: 'height', label: 'Height', status, ...(code === undefined ? {} : { code: codeProp('height', px(code), token) }), figma: figmaProp('height', px(40), undefined, '1:1') });
const radius = (code: number, token?: string): PropertyDiff =>
  diff({ field: 'radius', label: 'Corner radius', status: 'mismatch', code: codeProp('radius', px(code), token), figma: figmaProp('radius', px(4), undefined, '1:1') });
const boundHeight = (code: number, status: PropertyDiff['status'], nodeId = '1:1'): PropertyDiff =>
  diff({ field: 'height', label: 'Height', status, code: codeProp('height', px(code)), figma: { ...figmaProp('height', px(44), undefined, nodeId), variable: { id: 'v-h', name: 'control/height', collectionId: 'brand' } } });

const build = (pairs: readonly BuildPair[], catalog: VariableCatalog = cat): BuildResult => buildChangeSet({ catalog, pairs, fileName: 'F', now: 'n' });
const ofKind = <K extends ChangeOp['op']>(r: BuildResult, op: K) => r.changeSet.ops.filter((o): o is Extract<ChangeOp, { op: K }> => o.op === op);
const row = (r: BuildResult, linkId: string, diffId = 'height|default|') => r.rows.find((x) => x.id === plannedRowId(`button/${linkId}`, diffId));

describe('one new variable for an unbound layer property', () => {
  it('three platforms create one variable, each filling its own mode', () => {
    const r = build([link(target('ios'), [height(50, 'mismatch', 'Size.button')]), link(target('android'), [height(48, 'mismatch', '@dimen/btn_h')]), link(target('web'), [height(36)])]);
    expect(ofKind(r, 'create-variable')).toEqual([{
      op: 'create-variable', tempId: 'tmp:var:1', name: 'button/height/default', collectionId: 'brand', resolvedType: 'FLOAT', scopes: ['WIDTH_HEIGHT'],
      values: { ios: num(50), android: num(48), web: num(36) },
    }]);
    expect(ofKind(r, 'bind')).toEqual([{ op: 'bind', nodeId: '1:1', field: 'height', variableId: 'tmp:var:1' }]);
    expect(ofKind(r, 'set-value')).toEqual([]);
    expect(ofKind(r, 'set-code-syntax').map((o) => [o.platform, o.value])).toEqual([['iOS', 'Size.button'], ['ANDROID', '@dimen/btn_h']]);
    expect(r.conflicts).toEqual([]);
    expect(r.changeSet.targets).toHaveLength(3);
  });

  it('a link that matches the unbound Figma value takes part, a deselected or ignored one gets the Figma value', () => {
    const off = link(target('android'), [height(48)], { edit: (r) => ({ ...r, selected: false }) });
    const r = build([link(target('web'), [height(40)]), link(target('ios'), [height(50)]), off]);
    expect(ofKind(r, 'create-variable')[0]?.values).toEqual({ ios: num(50), android: num(40), web: num(40) });
    expect(row(r, 'web')).toMatchObject({ effect: 'write', shared: true, binds: true, value: num(40), variable: { name: 'button/height/default', isNew: true } });
    expect(row(r, 'ios')).toMatchObject({ effect: 'write', shared: false });
    expect(row(r, 'android')).toMatchObject({ effect: 'seed', value: num(40) });
    const kept = build([link(target('ios'), [height(50)]), link(target('android'), [height(48)], { edit: (x) => withAction(x, 'keep') }), link(target('web'), [height(36)], { edit: (x) => withAction(x, 'ignore') })]);
    expect(ofKind(kept, 'create-variable')[0]?.values).toEqual({ ios: num(50), android: num(40), web: num(40) });
  });

  it('writes nothing when no selected row proposes a variable', () => {
    expect(build([link(target('web'), [height(40)]), link(target('ios'), [height(50)], { edit: (r) => ({ ...r, selected: false }) })]).changeSet.ops).toEqual([]);
  });

  it('a new mode gets its own write: the code value, or the Figma value when its link has none', () => {
    const r = build([link(target('ios'), [height(50)]), link(promo, [height(30)], { linkId: 'promo' })]);
    expect(r.changeSet.ops.map((o) => o.op)).toEqual(['create-mode', 'create-variable', 'set-value', 'bind']);
    expect(ofKind(r, 'create-mode')).toEqual([{ op: 'create-mode', tempId: 'tmp:mode:brand:webpromo', collectionId: 'brand', name: 'Web promo', copyFromModeId: 'ios' }]);
    expect(ofKind(r, 'create-variable')[0]?.values).toEqual({ ios: num(50), android: num(40), web: num(40) });
    expect(ofKind(r, 'set-value')).toEqual([{ op: 'set-value', variableId: 'tmp:var:1', modeIds: ['tmp:mode:brand:webpromo'], value: num(30) }]);
    const seeded = build([link(target('ios'), [height(50)]), link(promo, [height(undefined, 'missing-in-code')], { linkId: 'promo' })]);
    expect(ofKind(seeded, 'set-value')[0]?.value).toEqual(num(40));
  });

  it('names and shares the variable by the Figma variant, not by each platform’s own variant words', () => {
    const withVariant = (code: number, variant: Record<string, string>): PropertyDiff => {
      const d = height(code);
      return { ...d, variant, ...(d.figma ? { figma: { ...d.figma, variant: { Size: 'Large' } } } : {}) };
    };
    const r = build([link(target('ios'), [withVariant(50, { style: 'big' })]), link(target('web'), [withVariant(36, { size: 'lg' })])]);
    expect(ofKind(r, 'create-variable').map((o) => o.name)).toEqual(['button/large/height/default']);
  });

  it('a property missing in Figma still gets one variable for the mapping', () => {
    const missing = (code: number) => diff({ field: 'gap', status: 'missing-in-figma', code: codeProp('gap', px(code)) });
    const r = build([link(target('ios'), [missing(8)]), link(target('web'), [missing(6)])]);
    expect(ofKind(r, 'create-variable').map((o) => o.values)).toEqual([{ ios: num(8), android: num(8), web: num(6) }]);
    expect(ofKind(r, 'bind')).toEqual([]);
  });

  it('another mapping with an equally named master gets its own variable', () => {
    const other = { ...height(20), figma: figmaProp('height', px(40), undefined, '7:7') };
    const r = build([link(target('ios'), [height(50)]), link(target('ios'), [other], { mappingId: 'button-2' })]);
    expect(ofKind(r, 'create-variable').map((o) => [o.name, o.values.ios])).toEqual([['button/height/default', num(50)], ['button/height/default-2', num(20)]]);
    expect(r.conflicts).toEqual([]);
  });
});

describe('one bind target for an unbound layer property', () => {
  it('writes every link’s value to its own mode of the chosen variable, whatever it proposed itself', () => {
    const r = build([link(target('ios'), [radius(5, 'Radius.md')]), link(target('android'), [radius(6, '@dimen/radius_md')]), link(target('web'), [radius(7)])]);
    expect(r.changeSet.ops).toEqual([
      { op: 'set-value', variableId: 'v-md', modeIds: ['ios'], value: num(5) },
      { op: 'set-value', variableId: 'v-md', modeIds: ['web'], value: num(7) },
      { op: 'bind', nodeId: '1:1', field: 'radius', variableId: 'v-md' },
      { op: 'set-code-syntax', variableId: 'v-md', platform: 'iOS', value: 'Radius.md' },
      { op: 'set-code-syntax', variableId: 'v-md', platform: 'ANDROID', value: '@dimen/radius_md' },
    ]);
    expect(r.conflicts).toEqual([]);
    expect(row(r, 'android', 'radius|default|')).toMatchObject({ effect: 'holds', shared: false });
    expect(row(r, 'web', 'radius|default|')).toMatchObject({ effect: 'write', shared: true, variable: { id: 'v-md', isNew: false } });
  });

  it('reports rows that point at different variables', () => {
    const r = build([link(target('ios'), [radius(5, 'Radius.md')]), link(target('web'), [radius(7, '--radius-lg')])]);
    expect(ofKind(r, 'bind').map((b) => b.variableId)).toEqual(['v-md']);
    expect(ofKind(r, 'set-value').map((w) => [w.variableId, w.modeIds, w.value])).toEqual([['v-md', ['ios'], num(5)], ['v-md', ['web'], num(7)]]);
    expect(r.conflicts).toEqual([
      { kind: 'binding', variableId: 'v-md', modeIds: [], property: 'Corner radius', values: [{ type: 'alias', id: 'v-md' }, { type: 'alias', id: 'v-lg' }] },
      { kind: 'appearance', variableId: 'v-md', modeIds: ['android'], property: 'Corner radius', values: [num(6), num(4)] },
    ]);
    expect(conflictMessage(r.conflicts[0], r.changeSet, cat)).toBe('Corner radius: rows ask for different variables; radius/md is used for every mode, not radius/lg');
  });

  it('an action the user switched to beats the defaults of the other links', () => {
    const r = build([link(target('ios'), [radius(5, 'Radius.md')]), link(target('web'), [radius(7, '--radius-md')], { edit: (x) => withAction(x, 'create-variable') })]);
    expect(ofKind(r, 'create-variable')[0]?.values).toEqual({ ios: num(5), android: num(4), web: num(7) });
    expect(ofKind(r, 'bind').map((b) => b.variableId)).toEqual(['tmp:var:1']);
  });

  it('recommends creating over binding a primitive, which can’t hold a value per mode', () => {
    const [rec] = recommend([radius(8)], { catalog: cat, target: target('ios'), componentName: 'Button', usage: {}, writeCodeSyntax: false });
    expect(rec).toMatchObject({ action: 'create-variable', options: ['create-variable', 'bind', 'keep', 'ignore'], targetVariable: { id: 'p-8' } });
  });

  it('reports links whose value a chosen primitive can’t take', () => {
    const bindIt = (x: Recommendation): Recommendation => withAction(x, 'bind');
    const r = build([link(target('ios'), [radius(8)], { edit: bindIt }), link(target('web'), [radius(7)])]);
    expect(ofKind(r, 'bind').map((b) => b.variableId)).toEqual(['p-8']);
    expect(r.rejected).toEqual([{ pairId: 'button/web', diffId: 'radius|default|', variableId: 'p-8', reason: expect.stringMatching(/radius\/8 belongs to Primitives, not Brand/) }]);
    expect(row(r, 'web', 'radius|default|')).toMatchObject({ effect: 'blocked' });
  });
});

describe('a layer bound to a variable of another collection', () => {
  it('is rebound once, for all links, including the one that matched', () => {
    const onPrimitive = (code: number, status: PropertyDiff['status']): PropertyDiff =>
      diff({ field: 'radius', status, code: codeProp('radius', px(code)), figma: { ...figmaProp('radius', px(8), undefined, '1:1'), variable: { id: 'p-8', name: 'radius/8', collectionId: 'prim' } } });
    const r = build([link(target('ios'), [onPrimitive(8, 'match')]), link(target('android'), [onPrimitive(16, 'mismatch')])]);
    expect(ofKind(r, 'create-variable').map((o) => o.values)).toEqual([{ ios: num(8), android: num(16), web: num(8) }]);
    expect(ofKind(r, 'bind')).toHaveLength(1);
    expect(r.rejected).toEqual([]);
  });

  it('seeds each mode with what the layer shows there, in change-set units', () => {
    const themed: VariableCatalog = {
      ...cat,
      variables: [
        ...cat.variables,
        variable('b-op', 'fade', 'brand', { valuesByMode: { ios: num(50), android: num(60), web: num(70) } }),
        variable('p-op', 'fade/ref', 'prim', { scopes: ['OPACITY'], valuesByMode: { p0: { type: 'alias', id: 'b-op' } } }),
      ],
    };
    const d = diff({ field: 'opacity', status: 'mismatch', code: codeProp('opacity', { type: 'number', value: 0.33, unit: 'none' }), figma: { ...figmaProp('opacity', { type: 'number', value: 0.5, unit: 'none' }, undefined, '1:1'), variable: { id: 'p-op', name: 'fade/ref', collectionId: 'prim' } } });
    const r = build([link(target('ios'), [d], { catalog: themed })], themed);
    expect(ofKind(r, 'create-variable')[0]?.values).toEqual({ ios: num(0.33), android: num(0.6), web: num(0.7) });
  });
});

describe('contradictions', () => {
  it('two layer properties that need different values from one variable and mode', () => {
    const r = build([link(target('ios'), [boundHeight(50, 'mismatch'), { ...boundHeight(52, 'mismatch', '1:2'), id: 'height|pressed|', state: 'pressed' }])]);
    expect(r.conflicts).toEqual([{ kind: 'value', variableId: 'v-h', modeIds: ['ios'], values: [num(50), num(52)] }]);
    expect(row(r, 'ios', 'height|pressed|')?.effect).toBe('conflict');
    expect(conflictMessage(r.conflicts[0], r.changeSet, cat)).toBe('control/height: 2 different values for iOS requested (50, 52); the first one is used');
  });

  it('a write that breaks a matching row of the same variable and mode, also in another mapping', () => {
    const r = build([link(target('ios'), [boundHeight(44, 'match')], { mappingId: 'chip' }), link(target('ios'), [boundHeight(50, 'mismatch', '2:2')])]);
    expect(r.conflicts).toEqual([{ kind: 'value', variableId: 'v-h', modeIds: ['ios'], values: [num(50), num(44)] }]);
    const otherMode = build([link(target('web'), [boundHeight(44, 'match')], { mappingId: 'chip' }), link(target('ios'), [boundHeight(50, 'mismatch', '2:2')])]);
    expect(otherMode.conflicts).toEqual([]);
  });

  it('sees through aliases inside the collection', () => {
    const aliased: VariableCatalog = { ...cat, variables: [...cat.variables, variable('v-chip', 'chip/height', 'brand', { valuesByMode: all({ type: 'alias', id: 'v-h' }) })] };
    const chip = boundHeight(44, 'match', '2:2');
    const chipDiff: PropertyDiff = { ...chip, ...(chip.figma ? { figma: { ...chip.figma, variable: { id: 'v-chip', name: 'chip/height', collectionId: 'brand' } } } : {}) };
    const r = build([link(target('ios'), [chipDiff], { mappingId: 'chip', catalog: aliased }), link(target('ios'), [boundHeight(50, 'mismatch')], { catalog: aliased })], aliased);
    expect(r.conflicts).toMatchObject([{ variableId: 'v-chip', values: [num(50), num(44)] }]);
  });

  it('two mappings that share one master and mode', () => {
    const r = build([link(target('ios'), [height(50)]), link(target('ios'), [height(30)], { mappingId: 'copy' })]);
    expect(ofKind(r, 'create-variable')).toHaveLength(1);
    expect(r.conflicts).toEqual([{ kind: 'value', variableId: 'tmp:var:1', modeIds: ['ios'], values: [num(50), num(30)] }]);
  });

  it('an alias and a literal with the same outcome agree', () => {
    const t = target('ios');
    const pairs = [link(t, [boundHeight(50, 'mismatch')]), link(t, [boundHeight(50, 'mismatch', '1:2')], { linkId: 'x', edit: (r) => ({ ...r, action: 'alias', targetVariable: { id: 'p-50', name: 's/50', collectionId: 'prim' } }) })];
    const withPrim: VariableCatalog = { ...cat, variables: [...cat.variables, variable('p-50', 's/50', 'prim', { valuesByMode: { p0: num(50) } })] };
    expect(build(pairs, withPrim).conflicts).toEqual([]);
  });
});

describe('bound variables and new modes', () => {
  it('writes each link to its own mode only, a new mode through its temp id', () => {
    const r = build([link(target('android'), [boundHeight(48, 'mismatch')]), link(promo, [boundHeight(30, 'mismatch')], { linkId: 'promo' })]);
    expect(r.changeSet.ops.slice(1)).toEqual([
      { op: 'set-value', variableId: 'v-h', modeIds: ['android'], value: num(48) },
      { op: 'set-value', variableId: 'v-h', modeIds: ['tmp:mode:brand:webpromo'], value: num(30) },
    ]);
  });

  it('creates a shared new mode once, even when its code already matches', () => {
    const r = build([link(promo, [boundHeight(44, 'match')], { linkId: 'a' }), link(promo, [boundHeight(44, 'match', '2:2')], { mappingId: 'chip' })]);
    expect(r.changeSet.ops.map((o) => o.op)).toEqual(['create-mode']);
    expect(r.changeSet.targets).toEqual([promo]);
  });

  it('names the mode in the reason', () => {
    const [rec] = recommend([boundHeight(30, 'mismatch')], { catalog: cat, target: promo, componentName: 'Button', usage: {}, writeCodeSyntax: false });
    expect(rec?.reason).toBe('Override control/height = 30 in Brand · Web promo (new mode)');
  });

  it('writes extended modes as overrides of one shared new variable', () => {
    const ext: VariableCatalog = { ...cat, collections: [...cat.collections, { id: 'x', name: 'Brand X', isExtension: true, parentId: 'brand', variableCount: 0, modes: [{ id: 'x-ios', name: 'iOS', parentModeId: 'ios' }, { id: 'x-web', name: 'Web', parentModeId: 'web' }] }] };
    const r = build([link(target('ios', { extensionCollectionId: 'x' }), [height(50)], { catalog: ext }), link(target('web', { extensionCollectionId: 'x' }), [height(40)], { catalog: ext })], ext);
    expect(ofKind(r, 'create-variable').map((o) => o.values)).toEqual([all(num(40))]);
    expect(ofKind(r, 'set-override')).toEqual([{ op: 'set-override', variableId: 'tmp:var:1', collectionId: 'x', parentModeIds: ['ios'], value: num(50) }]);
  });
});

describe('previewRows', () => {
  it('has one entry per row, with colours in sRGB', () => {
    const p3: VariableCatalog = { ...cat, colorProfile: 'DISPLAY_P3', variables: [variable('v-c', 'fill', 'brand', { resolvedType: 'COLOR', codeSyntax: { iOS: 'Color.fill' }, valuesByMode: all(rgb(0.9175, 0.2003, 0.1386)) })] };
    const d = diff({ field: 'background', status: 'unbound', code: codeProp('background', rgb(1, 0, 0), 'Color.fill'), figma: figmaProp('background', rgb(1, 0, 0), undefined, '1:1') });
    const rows = previewRows(p3, [link(target('ios'), [d], { catalog: p3 })]);
    expect([...rows.keys()]).toEqual(['button/ios|background|default|']);
    expect(rows.get('button/ios|background|default|')).toMatchObject({ effect: 'holds', value: rgb(1, 0, 0), binds: true });
  });
});
