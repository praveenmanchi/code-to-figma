// Rows, picker, edits and change set, on the sample Button of the designs.
import { beforeAll, describe, expect, it } from 'vitest';
import { diffLabel } from '../../../core/compare/labels';
import { DEMO_CATALOG, demoId } from '../../dev/demoCatalog';
import { applyToCatalog } from '../../dev/applyToCatalog';
import { DEMO_PLATFORM, demoInput } from '../../testing/demoView';
import { changeSetOf, editValue, editVariable, matchAll, queryFor } from './edits';
import { pickerList } from './picker';
import { buildView } from './rows';
import type { Edits } from './pending';
import type { ViewInput } from './rows';
import type { VariablesView } from './types';

let input: ViewInput;
beforeAll(async () => { input = await demoInput(); });

const viewOf = (edits: Edits = {}, over: Partial<ViewInput> = {}): VariablesView => buildView({ ...input, edits, ...over })!;
const cellAt = (view: VariablesView, label: string, mode: string) => {
  const row = view.rows.find((r) => r.label === label)!;
  return { row, cell: row.cells[view.columns.findIndex((c) => c.modeName === mode)] };
};
const setOf = (edits: Edits) => changeSetOf({ edits: Object.values(edits), catalog: DEMO_CATALOG, fileName: 'F', pairs: ['p'], createdAt: 'now' });

describe('buildView', () => {
  it('has one column per code folder and counts the differences', () => {
    const view = viewOf();
    expect(view.columns.map((c) => c.modeName)).toEqual(['iOS', 'Android', 'Web', 'Shop']);
    expect(view.counts).toMatchObject({ changed: 0, differs: 11 });
    expect(view.columns.reduce((n, c) => n + c.differs, 0)).toBe(11);
  });
  it('shows the variable of each mode and what the code has', () => {
    const { row, cell } = cellAt(viewOf(), 'Background', 'Android');
    expect(row.slot).toMatchObject({ kind: 'existing', name: 'button/background' });
    expect(cell).toMatchObject({ status: 'differs', edited: false, shown: { name: 'blue/500' }, code: { text: '#1A73E8' } });
    expect(cellAt(viewOf(), 'Background', 'iOS').cell.status).toBe('match');
  });
  it('names a new variable after the component, and after the variant when it is not the default', () => {
    const pressed = viewOf().rows.find((r) => r.state === 'pressed')!;
    expect(pressed.slot).toMatchObject({ kind: 'new', name: 'button/bg/pressed' });
    const small = viewOf().variants.find((v) => v.label.includes('small'))!;
    const other = viewOf({}, { variantId: small.id }).rows.flatMap((r) => (r.slot.kind === 'new' ? [r.slot.name] : []));
    expect(other.some((n) => n.includes('small'))).toBe(true);
  });
  it('keeps a mode editable for the folder it was chosen for when code without a mode reads it too', () => {
    const [ios, android, ...rest] = input.columns;
    const shared = { ...android, pair: { ...android.pair, target: { ...ios.pair.target, platform: android.pair.platform }, modeless: true as const } };
    const view = viewOf({}, { columns: [ios, shared, ...rest] });
    expect(view.columns.map((c) => c.modeText).slice(0, 2)).toEqual(['iOS mode', 'Default mode (iOS)']);
    expect(view.columns[1].modeName).toBe(android.pair.sourceLabel);
    const [own, other] = view.rows[0].cells;
    expect(own.problem).toBeUndefined();
    expect(other.problem).toMatch(/iOS mode is also used for iOS\. Choose another mode for Android/);
    expect(editValue({}, view, view.rows[0], other, { type: 'number', value: 1 })).toEqual({});
  });
  it('is undefined without columns', () => {
    expect(viewOf({}, { columns: [] })).toBeUndefined();
  });
  it('locks rows of a collection from another library', () => {
    const catalog = { ...DEMO_CATALOG, collections: DEMO_CATALOG.collections.map((c) => (c.id === DEMO_PLATFORM.id ? { ...c, remote: true } : c)) };
    const view = viewOf({}, { catalog });
    const { row, cell } = cellAt(view, 'Background', 'Android');
    expect(row.problem).toMatch(/library collection/);
    expect(editVariable({}, view, row, cell, demoId('blue/550'), catalog)).toEqual({});
  });
});

describe('picker', () => {
  const listFor = (label: string, mode: string) => {
    const view = viewOf();
    const { row, cell } = cellAt(view, label, mode);
    return pickerList(DEMO_CATALOG, queryFor(row, cell, view.columns.find((c) => c.modeName === mode)!, DEMO_CATALOG)!);
  };
  it('puts the exact match first and at most three close ones', () => {
    const { closest, all } = listFor('Background', 'Android');
    expect(closest).toHaveLength(3);
    expect(closest[0]).toMatchObject({ name: 'blue/550', exact: true, collection: 'Primitives' });
    expect(all.map((o) => o.name)).toContain('orange/600');
    expect(all.map((o) => o.name)).not.toContain('radius/md');
  });
  it('never offers the variable itself, which would point in a circle', () => {
    expect(listFor('Background', 'Android').all.map((o) => o.name)).not.toContain('button/background');
  });
});

describe('edits', () => {
  it('updates the preview and the counts, and putting the old value back removes the edit', () => {
    const view = viewOf();
    const { row, cell } = cellAt(view, 'Background', 'Android');
    const edits = editVariable({}, view, row, cell, demoId('blue/550'), DEMO_CATALOG);
    const after = viewOf(edits);
    expect(after.counts).toMatchObject({ changed: 1, differs: 10 });
    expect(cellAt(after, 'Background', 'Android').cell).toMatchObject({ edited: true, status: 'match', note: expect.stringContaining('was blue/500') });
    expect(after.columns[1].figma.box.background).not.toBe(view.columns[1].figma.box.background);
    expect(editVariable(edits, after, row, cell, demoId('blue/500'), DEMO_CATALOG)).toEqual({});
    expect(view.counts.changed).toBe(0);
  });
  it('ignores an unknown variable', () => {
    const view = viewOf();
    const { row, cell } = cellAt(view, 'Background', 'Android');
    expect(editVariable({}, view, row, cell, 'gone', DEMO_CATALOG)).toEqual({});
  });
  it('matches everything to code', () => {
    const edits = matchAll({}, viewOf(), DEMO_CATALOG);
    expect(viewOf(edits).counts).toMatchObject({ changed: 11, differs: 0 });
  });
});

describe('changeSetOf', () => {
  it('writes an alias for a library variable and a plain value for a typed one, only in the edited mode', () => {
    const view = viewOf();
    const a = cellAt(view, 'Background', 'Android');
    const b = cellAt(view, 'Height', 'iOS');
    const edits = editValue(editVariable({}, view, a.row, a.cell, demoId('blue/550'), DEMO_CATALOG), view, b.row, b.cell, { type: 'number', value: 50 });
    expect(setOf(edits).ops).toEqual([
      { op: 'set-value', variableId: demoId('button/background'), modeIds: [DEMO_PLATFORM.modes[1].id], value: { type: 'alias', id: demoId('blue/550') } },
      { op: 'set-value', variableId: demoId('button/height'), modeIds: [DEMO_PLATFORM.modes[0].id], value: { type: 'number', value: 50 } },
    ]);
  });
  it('creates one new variable for several modes, before the values that use it', () => {
    const { ops } = setOf(matchAll({}, viewOf(), DEMO_CATALOG));
    const created = ops.filter((o) => o.op === 'create-variable');
    expect(new Set(created.map((o) => o.name)).size).toBe(created.length);
    expect(created.map((o) => o.name)).toContain('button/bg/pressed');
    const lastCreate = ops.reduce((n, o, i) => (o.op === 'create-variable' ? i : n), -1);
    expect(lastCreate).toBeLessThan(ops.findIndex((o) => o.op === 'set-value'));
    for (const o of created) expect(Object.keys(o.values)).toHaveLength(4);
  });
  it('can be applied, and then nothing differs', () => {
    const { catalog, result } = applyToCatalog(DEMO_CATALOG, setOf(matchAll({}, viewOf(), DEMO_CATALOG)));
    expect(result.skipped).toEqual([]);
    expect(catalog.variables.find((v) => v.name === 'button/background')?.valuesByMode[DEMO_PLATFORM.modes[1].id]).toEqual({ type: 'alias', id: demoId('blue/550') });
  });
  it('finds a variable it made earlier again, even when no Figma layer uses it', () => {
    const { catalog } = applyToCatalog(DEMO_CATALOG, setOf(matchAll({}, viewOf(), DEMO_CATALOG)));
    const { row, cell } = cellAt(viewOf({}, { catalog }), diffLabel('background', 'pressed'), 'Web');
    expect(row.slot).toMatchObject({ kind: 'existing', name: 'button/bg/pressed', unused: true });
    expect(cell).toMatchObject({ status: 'match', shown: { name: 'blue/800' } });
  });
  it('creates a new mode first and writes to it', () => {
    const newMode = { tempId: 'tmp:mode:x', name: 'Promo' };
    const columns = input.columns.map((c, i) => (i === 1 ? { ...c, pair: { ...c.pair, target: { ...c.pair.target, brandModeName: 'Promo', newMode } } } : c));
    const view = viewOf({}, { columns });
    const row = view.rows.find((r) => r.label === 'Background')!;
    const { ops } = setOf(editVariable({}, view, row, row.cells[1], demoId('blue/550'), DEMO_CATALOG));
    expect(ops[0]).toMatchObject({ op: 'create-mode', name: 'Promo', tempId: newMode.tempId });
    expect(ops[1]).toMatchObject({ op: 'set-value', modeIds: [newMode.tempId] });
  });
  it('writes overrides for an extended collection', () => {
    const view = viewOf();
    const { row, cell } = cellAt(view, 'Background', 'Android');
    const [edit] = Object.values(editVariable({}, view, row, cell, demoId('blue/550'), DEMO_CATALOG));
    expect(setOf({ x: { ...edit, target: { ...edit.target, extensionCollectionId: 'ext' } } }).ops).toEqual([
      expect.objectContaining({ op: 'set-override', collectionId: 'ext', parentModeIds: [DEMO_PLATFORM.modes[1].id] }),
    ]);
  });
});
