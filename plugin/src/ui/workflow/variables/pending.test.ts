// Unsaved edits next to a changing library, and paint opacity.
import { beforeAll, describe, expect, it } from 'vitest';
import type { FigmaSpecProp, SpecValue, VariableCatalog } from '../../../shared/spec';
import { DEMO_CATALOG, demoId } from '../../dev/demoCatalog';
import { DEMO_PLATFORM, demoInput } from '../../testing/demoView';
import { initialState } from '../../state/reducer';
import { editValue, editVariable, queryFor } from './edits';
import { editsKeyOf, withPending } from './pending';
import type { Edits } from './pending';
import { pickerList } from './picker';
import { buildView } from './rows';
import type { ViewInput } from './rows';
import type { VariablesView } from './types';

let input: ViewInput;
beforeAll(async () => { input = await demoInput(); });
const viewOf = (edits: Edits = {}, over: Partial<ViewInput> = {}): VariablesView => buildView({ ...input, edits, ...over })!;
const at = (view: VariablesView, label: string, mode: string) => {
  const row = view.rows.find((r) => r.label === label)!;
  const column = view.columns.find((c) => c.modeName === mode)!;
  return { row, column, cell: row.cells[view.columns.indexOf(column)] };
};
const color = (r: number, g: number, b: number, a = 1) => ({ type: 'color', r, g, b, a }) as const;

describe('aliases between edited variables', () => {
  const label = demoId('button/label');
  const background = demoId('button/background');
  it('does not offer a variable that an unsaved edit already points back to', () => {
    const open = { ...DEMO_CATALOG, variables: DEMO_CATALOG.variables.map((v) => ([label, background].includes(v.id) ? { ...v, scopes: ['ALL_SCOPES'] } : v)) };
    const first = viewOf();
    const { row, cell, column } = at(first, 'Background', 'Android');
    const edits = editVariable({}, first, row, cell, label, open);
    const view = viewOf(edits);
    const other = at(view, 'Label color', 'Android');
    const names = (catalog: VariableCatalog) => pickerList(catalog, queryFor(other.row, other.cell, other.column, open)!).all.map((o) => o.id);
    expect(names(open)).toContain(background);
    expect(names(withPending(open, edits, column.target))).not.toContain(background);
    // Another mode is not affected.
    expect(names(withPending(open, edits, at(view, 'Background', 'iOS').column.target))).toContain(background);
  });
  it('shows the unsaved value of a variable that is pointed at', () => {
    const first = viewOf();
    const bg = at(first, 'Background', 'Android');
    const one = editVariable({}, first, bg.row, bg.cell, label, DEMO_CATALOG);
    const second = viewOf(one);
    const lb = at(second, 'Label color', 'Android');
    const both = editValue(one, second, lb.row, lb.cell, color(1, 0, 0));
    expect(at(viewOf(both), 'Background', 'Android').cell.shown?.value).toEqual({ type: 'color', r: 1, g: 0, b: 0, a: 1 });
  });
  it('writes edits of an extended collection as overrides', () => {
    const extension = { ...DEMO_PLATFORM, id: 'ext', isExtension: true, parentId: DEMO_PLATFORM.id, modes: DEMO_PLATFORM.modes.map((m) => ({ ...m, id: `e${m.id}`, parentModeId: m.id })) };
    const catalog = { ...DEMO_CATALOG, collections: [...DEMO_CATALOG.collections, extension] };
    const view = viewOf();
    const { row, cell, column } = at(view, 'Background', 'Android');
    const target = { ...column.target, extensionCollectionId: 'ext' };
    const edits = Object.fromEntries(Object.entries(editVariable({}, view, row, cell, label, catalog)).map(([k, e]) => [k, { ...e, target }]));
    expect(withPending(catalog, edits, target).overrides.ext[background]).toEqual({ [`e${column.target.brandModeId}`]: { type: 'alias', id: label } });
    expect(withPending(DEMO_CATALOG, edits, target)).toBe(DEMO_CATALOG);
  });
});

describe('which edits apply', () => {
  it('keeps edits per Figma component and file', () => {
    expect(editsKeyOf(initialState, 'button', 'A')).not.toBe(editsKeyOf(initialState, 'button', 'B'));
    const rest = { connection: 'rest', variablesFileKey: 'K' } as const;
    expect(editsKeyOf(rest, 'button', 'A')).not.toBe(editsKeyOf(initialState, 'button', 'A'));
    expect(editsKeyOf(rest, 'button', undefined)).not.toBe(editsKeyOf({ ...rest, variablesFileKey: 'L' }, 'button', undefined));
  });
});

describe('a layer with half-transparent paint and no variable', () => {
  /** What reading such a layer gives: the value already includes the paint opacity. */
  const half: SpecValue = { type: 'color', r: 0, g: 0, b: 0, a: 0.5 };
  const halfInput = (code: SpecValue): ViewInput => ({
    ...input,
    columns: input.columns.map((c) => ({
      ...c,
      spec: { ...c.spec, props: c.spec.props.map((p): FigmaSpecProp => (p.field === 'background' ? { ...p, variable: undefined, value: half, paintOpacity: 0.5 } : p)) },
      component: { ...c.component!, spec: { ...c.component!.spec!, props: c.component!.spec!.props.map((p) => (p.field === 'background' && p.state === 'default' ? { ...p, value: code } : p)) } },
    })),
  });
  it('matches the same color in code', () => {
    const { cell } = at(buildView(halfInput(half))!, 'Background', 'Android');
    expect(cell).toMatchObject({ status: 'match', wanted: { a: 1 } });
  });
  it('starts a new variable at the full color, and previews it through the paint', () => {
    const opts = halfInput({ ...half, r: 1 });
    const view = buildView(opts)!;
    const { row, cell } = at(view, 'Background', 'Android');
    expect(row.slot).toMatchObject({ kind: 'new', seed: { type: 'color', a: 1 } });
    const edited = buildView({ ...opts, edits: editValue({}, view, row, cell, cell.wanted!) })!;
    expect(at(edited, 'Background', 'Android').cell.status).toBe('match');
    const column = at(edited, 'Background', 'Android').column;
    expect(column.figma.box.background).toBe(column.code.box.background);
  });
});
