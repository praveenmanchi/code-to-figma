// What a new variable gets in the modes that were not edited.
import { beforeAll, describe, expect, it } from 'vitest';
import type { SpecValue } from '../../../shared/spec';
import { applyToCatalog } from '../../dev/applyToCatalog';
import { DEMO_PLATFORM, demoInput } from '../../testing/demoView';
import { changeSetOf, editValue, matchAll } from './edits';
import { defaultCodeOf, fillsOf } from './fills';
import { buildView } from './rows';
import type { ViewInput } from './rows';
import type { VariableEdit } from './types';
import { codeProp, flow, SHOP, WEB, withCode } from './testInputs';
import { variantName, variantOptions } from './variants';

let input: ViewInput;
beforeAll(async () => { input = await demoInput(); });

const PRESSED = 'button/small/primary/bg/pressed';
const editsFor = (name: string): VariableEdit[] => {
  const variantId = variantOptions(input.columns[0].spec).find((v) => variantName(v) === name)!.id;
  const show = (edits: ViewInput['edits']) => buildView({ ...input, edits, variantId })!;
  return Object.values(matchAll({}, show({}), input.catalog, show));
};
const of = (name: string, edits: readonly VariableEdit[], from = input) => fillsOf(edits, from.catalog, defaultCodeOf(from)).filter((f) => f.name === name).map((f) => [f.modeName, f.value.name ?? f.value.text, f.source]);

describe('fillsOf', () => {
  it('takes the code of the default variant in the same mode, where there is one', () => {
    const edits = editsFor('Primary, small');
    expect(edits.filter((e) => e.slot.name === PRESSED).map((e) => e.modeName)).toEqual(['Web']);
    expect(of(PRESSED, edits)).toEqual([['iOS', 'blue/800', 'edit'], ['Android', 'blue/700', 'code'], ['Shop', 'orange/700', 'code']]);
  });
  it('falls back to the edited value, and says that it is not from the code', () => {
    const edits = editsFor('Primary, small');
    const webOnly = { ...input, columns: input.columns.slice(2, 3) };
    expect(of(PRESSED, edits, webOnly)).toEqual([['iOS', 'blue/800', 'edit'], ['Android', 'blue/800', 'edit'], ['Shop', 'blue/800', 'edit']]);
  });
  it('keeps what a layer shows now', () => {
    // The secondary background is bound to a color of the library itself, so a change needs a new variable.
    const variantId = variantOptions(input.columns[0].spec).find((v) => variantName(v) === 'Secondary, medium')!.id;
    const view = buildView({ ...input, variantId })!;
    const row = view.rows.find((r) => r.label === 'Background')!;
    const edits = Object.values(editValue({}, view, row, row.cells[1], { type: 'color', r: 1, g: 0, b: 0, a: 1 }));
    const found = fillsOf(edits, input.catalog, defaultCodeOf(input));
    expect(found).toHaveLength(3);
    expect(found.map((f) => [f.source, f.value.name])).toEqual(Array(3).fill(['layer', 'white']));
  });
  it('takes the code of the edited variant first', () => {
    const color = (r: number, g: number, b: number): SpecValue => ({ type: 'color', r, g, b, a: 1 });
    const pressed = (own: SpecValue, base?: SpecValue) => [...(base ? [codeProp('background', base, undefined, 'pressed')] : []), codeProp('background', own, { style: 'secondary' }, 'pressed')];
    const [web, shop] = [input.columns[WEB], input.columns[SHOP]];
    const styles = web.component!.spec!.variantProps;
    [undefined, color(0, 0, 1)].forEach((base) => {
      const from = { ...input, columns: [withCode(web, styles, pressed(color(0, 1, 0))), withCode(shop, styles, pressed(color(1, 1, 0), base))] };
      const view = flow(from).show('Secondary, medium');
      const [row] = view.rows;
      const edits = Object.values(editValue({}, view, row, row.cells[0], row.cells[0].wanted!));
      const found = fillsOf(edits, from.catalog, defaultCodeOf(from)).map((f) => [f.modeName, f.value.text, f.source]);
      expect(found).toEqual([['iOS', '#00FF00', 'edit'], ['Android', '#00FF00', 'edit'], ['Shop', '#FFFF00', 'own']]);
    });
  });
  it('lists the mode of the parent collection when the edit is an override', () => {
    const web = input.columns[WEB];
    const target = { ...web.pair.target, extensionCollectionId: 'ext:1' };
    const from = { ...input, columns: [{ ...web, pair: { ...web.pair, target } }] };
    const view = flow(from).show('Primary, small');
    const row = view.rows.find((r) => r.field === 'background' && r.state === 'pressed')!;
    const edits = Object.values(editValue({}, view, row, row.cells[0], { type: 'color', r: 0, g: 1, b: 0, a: 1 }));
    const fills = fillsOf(edits, from.catalog, defaultCodeOf(from));
    expect(fills.map((f) => f.modeName)).toEqual(['iOS', 'Android', 'Web in Platform', 'Shop']);
    const { ops } = changeSetOf({ edits, fills, catalog: from.catalog, fileName: 'F', pairs: [], createdAt: 'now' });
    const made = ops.find((o) => o.op === 'create-variable');
    expect(made?.op === 'create-variable' && made.values).toEqual(Object.fromEntries(fills.map((f) => [f.modeId, f.write])));
  });
  it('is empty for a variable that exists', () => {
    expect(fillsOf(editsFor('Primary, medium').filter((e) => e.slot.kind === 'existing'), input.catalog)).toEqual([]);
  });
  it('is what the change set writes', () => {
    const edits = editsFor('Primary, small');
    const fills = fillsOf(edits, input.catalog, defaultCodeOf(input));
    const { catalog } = applyToCatalog(input.catalog, changeSetOf({ edits, fills, catalog: input.catalog, fileName: 'F', pairs: [], createdAt: 'now' }));
    const made = catalog.variables.find((v) => v.name === PRESSED)!;
    const names = DEMO_PLATFORM.modes.map((m) => { const v = made.valuesByMode[m.id]; return v.type === 'alias' ? catalog.variables.find((x) => x.id === v.id)?.name : v; });
    expect(names).toEqual(['blue/800', 'blue/700', 'blue/800', 'orange/700']);
  });
});
