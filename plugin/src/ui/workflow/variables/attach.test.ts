// Unsaved edits after the library changed under them.
import { beforeAll, describe, expect, it } from 'vitest';
import type { VariableCatalog, VariableInfo } from '../../../shared/spec';
import { applyToCatalog } from '../../dev/applyToCatalog';
import { DEMO_CATALOG, demoId } from '../../dev/demoCatalog';
import { DEMO_PLATFORM, demoInput } from '../../testing/demoView';
import { attachEdits } from './attach';
import { changeSetOf, editValue, editVariable, matchAll } from './edits';
import type { Edits } from './pending';
import { buildView } from './rows';
import type { ViewInput } from './rows';

let card: ViewInput;
let button: ViewInput;
beforeAll(async () => { [card, button] = await Promise.all([demoInput('Card'), demoInput()]); });

const matched = (input: ViewInput): Edits => matchAll({}, buildView(input)!, input.catalog);
const opsOf = (edits: Edits, catalog: VariableCatalog) => changeSetOf({ edits: Object.values(edits), catalog, fileName: 'F', pairs: [], createdAt: 'now' }).ops;
const variable = (name: string, over: Partial<VariableInfo> = {}): VariableInfo => ({ id: name, name, collectionId: DEMO_PLATFORM.id, resolvedType: 'FLOAT', scopes: [], codeSyntax: {}, valuesByMode: {}, ...over });
const adding = (catalog: VariableCatalog, ...more: VariableInfo[]): VariableCatalog => ({ ...catalog, variables: [...catalog.variables, ...more] });
/** The layer of a property gets a variable, as an update or a designer does it. */
const bound = (input: ViewInput, field: string, v: VariableInfo): ViewInput => ({
  ...input,
  columns: input.columns.map((c) => ({ ...c, spec: { ...c.spec, props: c.spec.props.map((p) => (p.field === field ? { ...p, variable: { id: v.id, name: v.name, collectionId: v.collectionId } } : p)) } })),
});
const inMode = (input: ViewInput, target: object): ViewInput => ({ ...input, columns: input.columns.map((c, i) => (i === 3 ? { ...c, pair: { ...c.pair, target: { ...c.pair.target, ...target } } } : c)) });

describe('attachEdits', () => {
  it('writes to the variable that was made in the meantime, instead of making it again', () => {
    const edits = matched(card);
    const radius = Object.values(edits).find((e) => e.field === 'radius' && e.modeName === 'Shop')!;
    expect(radius.slot.kind).toBe('new');
    const made = variable('card/radius/default');
    const now = bound({ ...card, catalog: adding(card.catalog, made) }, 'radius', made);
    const { edits: live, hidden } = attachEdits({ ...now, edits: { [radius.key]: radius } });
    expect(hidden).toEqual({});
    expect(opsOf(live, now.catalog)).toEqual([{ op: 'set-value', modeIds: [DEMO_PLATFORM.modes[3].id], variableId: made.id, value: radius.write }]);
    const view = buildView({ ...now, edits: live })!;
    expect(view.rows.flatMap((r) => r.cells).filter((c) => c.edited)).toHaveLength(1);
  });

  it('gives a new variable a name that is free now, and never the same name twice', () => {
    const edits = matched(card);
    const catalog = adding(card.catalog, variable('card/radius/default'));
    const names = (list: Edits) => opsOf(list, catalog).flatMap((o) => (o.op === 'create-variable' ? [o.name] : []));
    expect(names(attachEdits({ ...card, catalog, edits }).edits)).toContain('card/radius/default-2');
    const [first] = Object.values(edits).filter((e) => e.slot.kind === 'new');
    const twin = { ...first, key: 'twin', slot: { ...first.slot, key: 'twin' } };
    const both = names({ a: first, twin });
    expect(new Set(both).size).toBe(2);
  });

  it('keeps edits of a mode that no folder uses, and shows them again later', () => {
    const edits = matched(button);
    const without = { ...button, columns: button.columns.slice(0, 3), edits };
    const { edits: live, hidden } = attachEdits(without);
    expect(Object.values(live).map((e) => e.modeName)).not.toContain('Shop');
    expect(Object.values(hidden).every((e) => e.modeName === 'Shop')).toBe(true);
    expect(Object.keys(attachEdits({ ...button, edits: { ...live, ...hidden } }).edits).sort()).toEqual(Object.keys(edits).sort());
  });

  it('does not write a mode that several folders use by now, unless one of them chose it', () => {
    const edits = matched(button);
    const android = Object.fromEntries(Object.entries(edits).filter(([, e]) => e.modeName === 'Android'));
    const sharing = (first: object, second: object): ViewInput => ({
      ...button, edits: android,
      columns: button.columns.map((c, i) => (i > 1 ? c : { ...c, pair: { ...c.pair, target: { ...button.columns[1].pair.target, platform: c.pair.platform }, ...(i === 0 ? first : second) } })),
    });
    const both = attachEdits(sharing({}, {}));
    expect(both.edits).toEqual({});
    expect(Object.keys(both.hidden)).toHaveLength(Object.keys(android).length);
    // iOS only reads Android's mode by default: the values stay Android's.
    const owned = attachEdits(sharing({ modeless: true }, {}));
    expect(owned.hidden).toEqual({});
    expect(new Set(Object.values(owned.edits).map((e) => e.target.platform))).toEqual(new Set(['android']));
    // Nobody chose it.
    expect(attachEdits(sharing({ modeless: true }, { modeless: true })).edits).toEqual({});
  });

  it('follows a new mode that exists by now, whoever made it', () => {
    const waiting = inMode(button, { brandModeId: DEMO_PLATFORM.modes[0].id, newMode: { tempId: `tmp:mode:${DEMO_PLATFORM.id}:shop`, name: 'shop' } });
    // Before: no mode of that name.
    const before = { ...DEMO_CATALOG, collections: DEMO_CATALOG.collections.map((c) => (c.id === DEMO_PLATFORM.id ? { ...c, modes: c.modes.slice(0, 3) } : c)) };
    const edits = matched({ ...waiting, catalog: before });
    const { edits: live, hidden } = attachEdits({ ...button, edits });
    expect(hidden).toEqual({});
    const targets = Object.values(live).filter((e) => e.modeName === 'Shop').map((e) => e.target);
    expect(targets.length).toBeGreaterThan(0);
    expect(targets.every((t) => t.newMode === undefined && t.brandModeId === DEMO_PLATFORM.modes[3].id)).toBe(true);
  });

  it('makes a new mode with the name as it is spelled now', () => {
    const named = (name: string) => inMode(button, { newMode: { tempId: `tmp:mode:${DEMO_PLATFORM.id}:promo`, name } });
    const { edits } = attachEdits({ ...named('Promo'), edits: matched(named('promo')) });
    expect(opsOf(edits, DEMO_CATALOG).find((o) => o.op === 'create-mode')).toMatchObject({ name: 'Promo' });
  });

  it('hides edits whose variable is gone or stores something else now', () => {
    const edits = matched(button);
    const gone = { ...DEMO_CATALOG, variables: DEMO_CATALOG.variables.filter((v) => v.id !== demoId('blue/550')) };
    expect(Object.keys(attachEdits({ ...button, catalog: gone, edits }).hidden).length).toBeGreaterThan(0);
    const text = variable('card/radius', { resolvedType: 'STRING' });
    const now = bound({ ...card, catalog: adding(card.catalog, text) }, 'radius', text);
    const radius = Object.fromEntries(Object.entries(matched(card)).filter(([, e]) => e.field === 'radius'));
    expect(attachEdits({ ...now, edits: radius }).edits).toEqual({});
  });

  it('has nothing left to do after an update', () => {
    const edits = matched(card);
    const { catalog } = applyToCatalog(card.catalog, changeSetOf({ edits: Object.values(edits), catalog: card.catalog, fileName: 'F', pairs: [], createdAt: 'now' }));
    expect(attachEdits({ ...card, catalog, edits: {} })).toEqual({ edits: {}, hidden: {} });
  });

  const cellOf = (input: ViewInput, field: string, mode: string) => {
    const view = buildView(input)!;
    const row = view.rows.find((r) => r.field === field && r.state === 'default')!;
    return { view, row, cell: row.cells[view.columns.findIndex((c) => c.modeName === mode)] };
  };
  const own = (name: string) => DEMO_CATALOG.variables.find((v) => v.id === demoId(name))!;

  it('never points a variable at itself, also not through another edit', () => {
    const { view, row, cell } = cellOf(card, 'radius', 'Shop');
    const edits = editVariable({}, view, row, cell, demoId('button/radius'), card.catalog);
    expect(Object.keys(edits)).toHaveLength(1);
    const { edits: live, hidden } = attachEdits({ ...bound(card, 'radius', own('button/radius')), edits });
    expect(live).toEqual({});
    expect(Object.values(hidden)).toEqual(Object.values(edits));
  });

  it('follows a layer that uses another variable now', () => {
    const { view, row, cell } = cellOf(button, 'radius', 'Android');
    const edits = editValue({}, view, row, cell, { type: 'number', value: 20 });
    const now = bound(button, 'radius', own('field/radius'));
    const { edits: live } = attachEdits({ ...now, edits });
    expect(opsOf(live, now.catalog)).toMatchObject([{ op: 'set-value', variableId: demoId('field/radius'), value: { value: 20 } }]);
    expect(cellOf({ ...now, edits: live }, 'radius', 'Android').cell.edited).toBe(true);
  });

  it('drops an edit that Figma has already, and refreshes the old value of the others', () => {
    const { view, row, cell } = cellOf(button, 'radius', 'Android');
    const edits = editValue({}, view, row, cell, { type: 'number', value: 20 });
    const set = (value: number) => ({ ...DEMO_CATALOG, variables: DEMO_CATALOG.variables.map((v) => (v.id === demoId('button/radius') ? { ...v, valuesByMode: { ...v.valuesByMode, [DEMO_PLATFORM.modes[1].id]: { type: 'number', value } as const } } : v)) });
    expect(attachEdits({ ...button, catalog: set(20), edits })).toEqual({ edits: {}, hidden: {} });
    expect(Object.values(attachEdits({ ...button, catalog: set(14), edits }).edits)[0].before?.text).toBe('14');
  });

  it('keeps every hidden edit, however often they are stored', () => {
    const edits = matched(button);
    const none = inMode({ ...button, columns: button.columns.slice(3) }, {});
    const once = attachEdits({ ...none, edits }).hidden;
    const twice = attachEdits({ ...none, edits: { ...once, ...edits } }).hidden;
    expect(Object.keys(twice)).toHaveLength(2 * Object.keys(once).length);
    expect(Object.keys(attachEdits({ ...none, edits: once }).hidden).sort()).toEqual(Object.keys(once).sort());
  });

  it.each([['Button/bg/Pressed', 'COLOR'], ['button/bg/pressed', 'STRING']] as const)('finds what it made again when %s (%s) was there before', (name, resolvedType) => {
    const start = { ...button, catalog: adding(DEMO_CATALOG, variable(name, { resolvedType, valuesByMode: Object.fromEntries(DEMO_PLATFORM.modes.map((m) => [m.id, resolvedType === 'COLOR' ? { type: 'color', r: 0, g: 0, b: 0, a: 1 } as const : { type: 'string', value: 'x' } as const])) })) };
    const set = (input: ViewInput) => changeSetOf({ edits: Object.values(matched(input)), catalog: input.catalog, fileName: 'F', pairs: [], createdAt: 'now' });
    const { catalog } = applyToCatalog(start.catalog, set(start));
    expect(set({ ...start, catalog }).ops.filter((o) => o.op === 'create-variable' && o.name.includes('pressed'))).toEqual([]);
  });
});
