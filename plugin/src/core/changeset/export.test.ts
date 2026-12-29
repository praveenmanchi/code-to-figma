import { describe, expect, it } from 'vitest';
import { parseChangeSet, recommendationsCsv, toJson, toMarkdown } from './export';
import { csvCell } from './csv';
import { mdEscape } from './markdown';
import { buildChangeSet } from './build';
import { recommend } from '../recommend/recommend';
import { catalog, codeProp, diff, figmaProp, iosTarget, newExtTarget, num, px, rgb, webTarget } from '../recommend/fixtures';
import type { ChangeOp, ChangeSet } from '../../shared/spec';

const ALL_OPS: readonly ChangeOp[] = [
  { op: 'create-extension', tempId: 'tmp:ext', parentCollectionId: 'brand', name: 'Brand · Android' },
  { op: 'create-variable', tempId: 'tmp:var:1', name: 'button/bg/pressed', collectionId: 'brand', resolvedType: 'COLOR', scopes: ['FRAME_FILL'], values: { acme: rgb(1, 0, 0) } },
  { op: 'create-variable', tempId: 'tmp:var:2', name: 'flag', collectionId: 'brand', resolvedType: 'BOOLEAN', scopes: [], values: {} },
  { op: 'set-override', variableId: 'v-height', collectionId: 'tmp:ext', parentModeIds: ['acme', 'nova'], value: num(48) },
  { op: 'set-value', variableId: 'v-radius', modeIds: ['acme', 'ghost'], value: { type: 'alias', id: 'radius-12' } },
  { op: 'set-value', variableId: 'tmp:var:2', modeIds: ['acme'], value: { type: 'boolean', value: true } },
  { op: 'set-value', variableId: 'v-label', modeIds: ['acme'], value: { type: 'string', value: 'Inter' } },
  { op: 'bind', nodeId: '1:2', field: 'background', variableId: 'tmp:var:1' },
  { op: 'set-code-syntax', variableId: 'v-height', platform: 'ANDROID', value: '@dimen/button_height' },
];

const sample: ChangeSet = { version: 1, createdAt: '2026-12-24T10:00:00Z', fileKey: 'KEY', fileName: 'DS | Library', targets: [newExtTarget], pairs: ['android:button'], ops: ALL_OPS };

describe('toJson / parseChangeSet', () => {
  it('round-trips every op type, from a string or an object', () => {
    const json = toJson(sample);
    expect(json).toContain('\n  "version": 1');
    expect(parseChangeSet(json)).toEqual({ ok: true, changeSet: sample });
    expect(parseChangeSet(JSON.parse(json))).toEqual({ ok: true, changeSet: sample });
  });
  it('drops binary data and unknown fields', () => {
    const withExtras = { ...sample, png: new Uint8Array([1, 2]), extra: 'x' };
    const json = toJson(withExtras as ChangeSet);
    expect(json).not.toContain('png');
    const parsed = parseChangeSet(json);
    expect(parsed.ok && 'extra' in parsed.changeSet).toBe(false);
  });
  it('accepts optional fields being absent', () => {
    const minimal = { ...sample, fileKey: undefined, targets: [webTarget], ops: [] };
    const parsed = parseChangeSet(JSON.parse(toJson(minimal)));
    expect(parsed.ok && parsed.changeSet).toEqual({ version: 1, createdAt: sample.createdAt, fileName: sample.fileName, targets: [webTarget], pairs: sample.pairs, ops: [] });
  });

  const bad = (patch: Record<string, unknown>): unknown => ({ ...JSON.parse(toJson({ ...sample })), targets: undefined, target: iosTarget, ...patch });
  const opBad = (op: Record<string, unknown>): unknown => bad({ ops: [op] });
  it.each([
    ['not json', '{nope', /Not valid JSON/],
    ['array', [], /Change set must be an object/],
    ['version', bad({ version: 2 }), /Unsupported change set version/],
    ['ops', bad({ ops: {} }), /ops must be an array/],
    ['createdAt', bad({ createdAt: '' }), /createdAt must be a non-empty string/],
    ['fileName', bad({ fileName: 3 }), /fileName must be a string/],
    ['fileKey', bad({ fileKey: 5 }), /fileKey/],
    ['pairs', bad({ pairs: 'x' }), /pairs must be an array/],
    ['pair item', bad({ pairs: [1] }), /pairs\[0\]/],
    ['target', bad({ target: null }), /target must be an object/],
    ['platform', bad({ target: { ...iosTarget, platform: 'tv' } }), /target.platform must be one of ios, android, web/],
    ['targets', bad({ targets: {} }), /targets must be an array/],
    ['targets item', bad({ targets: [iosTarget, { ...iosTarget, brandModeId: '' }] }), /targets\[1\].brandModeId/],
    ['new mode', bad({ targets: [{ ...iosTarget, newMode: { tempId: 't' } }] }), /targets\[0\].newMode.name/],
    ['create mode', opBad({ op: 'create-mode', tempId: 't', collectionId: 'c', name: 'Web' }), /ops\[0\].copyFromModeId/],
    ['scope', bad({ target: { ...iosTarget, scope: { dimensions: 'all-brands', colors: 'some' } } }), /target.scope.colors/],
    ['op kind', opBad({ op: 'explode' }), /ops\[0\].op is not a known operation/],
    ['op field', opBad({ op: 'bind', nodeId: '1', field: 'shadow', variableId: 'v' }), /ops\[0\].field/],
    ['value type', opBad({ op: 'set-value', variableId: 'v', modeIds: ['m'], value: { type: 'gradient' } }), /value.type/],
    ['colour range', opBad({ op: 'set-value', variableId: 'v', modeIds: ['m'], value: { type: 'color', r: 2, g: 0, b: 0, a: 1 } }), /value.r must be a number from 0 to 1/],
    ['number', opBad({ op: 'set-value', variableId: 'v', modeIds: ['m'], value: { type: 'number', value: 'x' } }), /value.value must be a number/],
    ['string', opBad({ op: 'set-value', variableId: 'v', modeIds: ['m'], value: { type: 'string', value: 1 } }), /must be a string/],
    ['boolean', opBad({ op: 'set-value', variableId: 'v', modeIds: ['m'], value: { type: 'boolean', value: 1 } }), /must be a boolean/],
    ['alias', opBad({ op: 'set-value', variableId: 'v', modeIds: ['m'], value: { type: 'alias' } }), /value.id/],
    ['create values', opBad({ op: 'create-variable', tempId: 't', name: 'n', collectionId: 'c', resolvedType: 'FLOAT', scopes: [], values: [] }), /values must be an object/],
    ['resolved type', opBad({ op: 'create-variable', tempId: 't', name: 'n', collectionId: 'c', resolvedType: 'INT', scopes: [], values: {} }), /resolvedType/],
    ['code platform', opBad({ op: 'set-code-syntax', variableId: 'v', platform: 'ios', value: 'x' }), /platform must be one of WEB, ANDROID, iOS/],
  ])('rejects %s', (_name, input, error) => {
    const result = parseChangeSet(input);
    expect(result.ok).toBe(false);
    expect(!result.ok && result.error).toMatch(error);
  });
});

describe('toMarkdown', () => {
  it('describes target, summary and every op with readable names', () => {
    const md = toMarkdown(sample, catalog);
    expect(md).toContain('# Change set — DS \\| Library');
    expect(md).toContain('- **File:** DS \\| Library (`KEY`)');
    expect(md).toContain('- **Platform:** Android');
    expect(md).toContain('- **Brand:** Brand · Acme');
    expect(md).toContain('- **Extension:** Brand · Android (to be created)');
    expect(md).toContain('- Create extended collection “Brand · Android” — Inherits 2 modes from Brand');
    expect(md).toContain('1. Create extended collection **Brand · Android** from Brand');
    expect(md).toContain('2. Create COLOR variable **button/bg/pressed** in Brand = `#FF0000` (scopes: FRAME_FILL)');
    expect(md).toContain('3. Create BOOLEAN variable **flag** in Brand (scopes: all)');
    expect(md).toContain('4. Override **button/height** = `48` in Brand · Android for Acme, Nova');
    expect(md).toContain('5. Set **button/radius** = `→ radius/12` in base Brand for Acme, ghost');
    expect(md).toContain('8. Bind background of layer `1:2` to **button/bg/pressed**');
    expect(md).toContain('9. Set ANDROID code syntax of **button/height** to `@dimen/button_height`');
    expect(md).not.toContain('## Result');
  });
  it('handles empty change sets, existing and absent extensions', () => {
    const empty = toMarkdown({ ...sample, fileKey: undefined, pairs: [], ops: [], targets: [iosTarget] }, catalog);
    expect(empty).toContain('No changes.');
    expect(empty).toContain('None.');
    expect(empty).toContain('- **Extension:** Brand · iOS');
    expect(empty).toContain('- **Components:** —');
    const web = toMarkdown({ ...sample, ops: [], targets: [{ ...webTarget, brandCollectionId: 'x' }] }, catalog);
    expect(web).toContain('none — writes go to base values');
    expect(web).toContain('- **Brand:** x · Acme');
  });
  it('appends apply results', () => {
    const md = toMarkdown(sample, catalog, { results: { applied: 7, skipped: [{ index: 7, reason: 'Layer bindings need the plugin' }], createdIds: { 'tmp:var:1': 'VariableID:9:1' } } });
    expect(md).toContain('Applied 7 of 8 operations.');
    expect(md).toContain('- Op 8: Layer bindings need the plugin');
    expect(md).toContain('- `tmp:var:1` → `VariableID:9:1`');
    const clean = toMarkdown(sample, catalog, { results: { applied: 9, skipped: [], createdIds: {} } });
    expect(clean).not.toContain('### Skipped');
    expect(clean).not.toContain('### Created');
  });
  it('escapes markdown control characters', () => {
    expect(mdEscape('a*b_c\n[d]|<e>#')).toBe('a\\*b\\_c \\[d\\]\\|\\<e\\>\\#');
  });
  it('documents a change set built from real recommendations', () => {
    const d = diff({ field: 'height', status: 'mismatch', code: codeProp('height', px(52)), figma: figmaProp('height', px(48), 'v-height') });
    const recs = recommend([d], { catalog, target: iosTarget, componentName: 'Button', usage: {}, writeCodeSyntax: false });
    const { changeSet } = buildChangeSet({ catalog, fileName: 'F', now: 'n', pairs: [{ pairId: 'ios:button', mappingId: 'button', target: iosTarget, diffs: [d], recommendations: recs }] });
    expect(toMarkdown(changeSet, catalog)).toContain('1. Override **button/height** = `52` in Brand · iOS for Acme, Nova');
  });
});

describe('recommendationsCsv', () => {
  it('quotes cells and guards formulas', () => {
    expect(csvCell('plain')).toBe('plain');
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell('line\nbreak')).toBe('"line\nbreak"');
    expect(csvCell(' padded')).toBe('" padded"');
    expect(csvCell('=SUM(A1)')).toBe("'=SUM(A1)");
    expect(csvCell('-4')).toBe('-4');
  });
  it('writes one row per recommendation with a header', () => {
    const d1 = diff({ field: 'radius', status: 'mismatch', delta: 4.004, variant: { size: 'md', style: 'primary' }, code: codeProp('radius', px(12), 'Radius.md'), figma: figmaProp('radius', px(8), 'v-radius') });
    const d2 = diff({ field: 'gap', status: 'match', label: 'Gap, inner' });
    const [r1, r2] = recommend([d1, d2], { catalog, target: iosTarget, componentName: 'Button', usage: { 'v-radius': ['Chip', 'Tag'] }, writeCodeSyntax: true });
    if (!r1 || !r2) throw new Error('fixture');
    const csv = recommendationsCsv([{ pair: 'ios:button', diff: d1, rec: r1 }, { pair: 'ios:button', diff: d2, rec: r2 }]);
    const lines = csv.split('\r\n');
    expect(lines).toHaveLength(4);
    expect(lines[0]).toMatch(/^Pair,Property,Field,State,Variant,Status,Code,/);
    expect(lines[1]).toBe('ios:button,radius,radius,default,size=md; style=primary,mismatch,12,Radius.md,8,button/radius,4,alias,yes,button/radius,radius/12,,12,all-brands,Chip; Tag,Radius.md,Alias button/radius → radius/12 in Brand · iOS (all brands),,,,,,');
    expect(lines[2]).toBe('ios:button,"Gap, inner",gap,default,,match,—,,—,,,keep,no,,,,,all-brands,,,Matches Figma,,,,,,');
    expect(lines[3]).toBe('');
  });
});
