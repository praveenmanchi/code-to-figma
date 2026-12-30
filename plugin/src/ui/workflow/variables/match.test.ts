// "Match all" for one variant, when component variables point at each other.
import { beforeAll, describe, expect, it } from 'vitest';
import type { VariableCatalog } from '../../../shared/spec';
import { demoId } from '../../dev/demoCatalog';
import { DEMO_PLATFORM, demoInput } from '../../testing/demoView';
import { attachEdits } from './attach';
import { editValue, editVariable } from './edits';
import { matchVariant } from './match';
import type { Edits } from './pending';
import type { ViewInput } from './rows';
import { codeProp, flow, px, WEB, withCode } from './testInputs';

let input: ViewInput;
beforeAll(async () => { input = await demoInput(); });
const MODE = DEMO_PLATFORM.modes[WEB].id;
const [RADIUS, SIZE] = [demoId('button/radius'), demoId('button/font-size')];

/** In the web mode, `of` points at `to`, which is 8. */
const pointing = (catalog: VariableCatalog, of: string, to: string): VariableCatalog => ({
  ...catalog,
  variables: catalog.variables.map((v) => (v.id === of ? { ...v, valuesByMode: { ...v.valuesByMode, [MODE]: { type: 'alias', id: to } } } : v.id === to ? { ...v, valuesByMode: { ...v.valuesByMode, [MODE]: { type: 'number', value: 8 } } } : v)),
});
const at = (view: ReturnType<ReturnType<typeof flow>['show']>, label: string) => { const row = view.rows.find((r) => r.label === label)!; return { row, cell: row.cells[0] }; };

describe('variables that point at each other', () => {
  it('keeps what matches in another variant when the variable it points at is changed', () => {
    const web = input.columns[WEB];
    const { variantProps } = web.component!.spec!;
    // Only the secondary style says what the radius is; the font size it points at has to change for all.
    const code = [codeProp('font-size', px(14)), codeProp('radius', px(8), { style: 'secondary' })];
    const from = { ...input, catalog: pointing(input.catalog, RADIUS, SIZE), columns: [withCode(web, variantProps, code)] };
    const { show, idOf } = flow(from);
    expect(at(show('Secondary, medium'), 'Corner radius').cell.status).toBe('match');
    const edits = matchVariant({ ...from, edits: {} }, idOf('Primary, medium'));
    expect(at(show('Primary, medium', edits), 'Font size').cell.status).toBe('match');
    expect(at(show('Secondary, medium', edits), 'Corner radius').cell).toMatchObject({ status: 'match', edited: true, shown: { text: '8' } });
    expect(matchVariant({ ...from, edits }, idOf('Primary, medium'))).toEqual(edits);
  });
  it('does not hide an edit because of what another edit already undid', () => {
    const from = { ...input, catalog: pointing(input.catalog, SIZE, RADIUS), columns: [input.columns[WEB]] };
    const { show } = flow(from);
    const NAME = 'Primary, medium';
    const set = (edits: Edits, label: string, value: number): Edits => { const view = show(NAME, edits); const { row, cell } = at(view, label); return editValue(edits, view, row, cell, { type: 'number', value }); };
    // The radius is edited first, so it comes first; by then the font size no longer points at it.
    const both = set(set({}, 'Corner radius', 5), 'Font size', 7);
    const view = show(NAME, both);
    const { row, cell } = at(view, 'Corner radius');
    const edits = editVariable(both, view, row, cell, SIZE, from.catalog);
    const attached = attachEdits({ ...from, edits });
    expect(attached.hidden).toEqual({});
    expect(Object.keys(attached.edits).sort()).toEqual(Object.keys(edits).sort());
  });
});
