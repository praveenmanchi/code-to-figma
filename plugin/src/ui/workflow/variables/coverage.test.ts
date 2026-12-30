// Variants the code does not have, and the counts over all variants.
import { beforeAll, describe, expect, it } from 'vitest';
import { demoInput } from '../../testing/demoView';
import { differencesTable, viewsOf } from '../report/content';
import { compareAll, coverageOf } from './coverage';
import { editValue, matchAll } from './edits';
import { inventoryFrom } from './inventory';
import type { Edits } from './pending';
import { buildView } from './rows';
import type { ViewInput } from './rows';
import { variantName, variantOptions } from './variants';

let input: ViewInput;
beforeAll(async () => { input = await demoInput(); });

const idOf = (name: string): string => variantOptions(input.columns[0].spec).find((v) => variantName(v) === name)!.id;
const show = (name: string, edits: Edits = {}, from = input) => buildView({ ...from, edits, variantId: idOf(name) })!;
const cells = (name: string, field: string, edits: Edits = {}, from = input) => show(name, edits, from).rows.find((r) => r.field === field && r.state === 'default')!.cells;
const coverage = (name: string, edits: Edits = {}) => {
  const view = show(name, edits);
  return coverageOf(compareAll({ ...input, edits }), view.variant, view.variants);
};
const matched = (name: string, edits: Edits = {}): Edits => matchAll(edits, show(name, edits), input.catalog, (e) => show(name, e));

describe('a variant the code does not have', () => {
  it('is not compared for values of its own', () => {
    const [ios, android, web, shop] = cells('Secondary, medium', 'background');
    expect([ios, android, web, shop].map((c) => c.status)).toEqual(['no-code', 'no-code', 'match', 'no-code']);
    expect(android).toMatchObject({ noVariant: true, note: 'No Secondary in Android code', shown: { name: 'white' } });
    expect(android.code).toBeUndefined();
    expect(web.noVariant).toBeUndefined();
  });
  it('is still compared through a variable it shares with a variant the code has', () => {
    const height = cells('Secondary, medium', 'height');
    expect(height.map((c) => c.status)).toEqual(['match', 'differs', 'match', 'differs']);
    // The small size has no height variable, so nothing says that its height should be the one of the code.
    expect(cells('Primary, small', 'height').map((c) => c.status)).toEqual(['no-code', 'no-code', 'match', 'no-code']);
  });
  it('is not compared when only the value looks the same', () => {
    expect(cells('Secondary, medium', 'font-weight').map((c) => c.status)).toEqual(['no-code', 'no-code', 'match', 'no-code']);
  });
  it('is never written by Match all, but can be changed by hand', () => {
    expect(Object.values(matched('Secondary, medium')).map((e) => e.label)).not.toEqual(expect.arrayContaining(['Background']));
    expect(Object.values(matched('Secondary, medium')).every((e) => e.slot.kind === 'existing')).toBe(true);
    const view = show('Secondary, medium');
    const row = view.rows.find((r) => r.label === 'Background')!;
    const edits = editValue({}, view, row, row.cells[1], { type: 'color', r: 1, g: 0, b: 0, a: 1 });
    expect(cells('Secondary, medium', 'background', edits)[1]).toMatchObject({ edited: true, status: 'no-code', shown: { text: '#FF0000' } });
  });
  it('keeps the values of the default for the drawing, without a verdict', () => {
    const { code } = show('Secondary, medium').columns[1];
    expect(code.items.find((i) => i.label === 'Background')).toMatchObject({ text: '#1A73E8', differs: false });
  });
  it('is not in the report as a difference', () => {
    const table = differencesTable(viewsOf(input));
    expect(table.rows.filter((r) => r[0].text === 'Background')).toHaveLength(1);
    expect(table.rows.find((r) => r[0].text === 'Label color')).toBeUndefined();
  });
  it('also knows the variants of a component that was never opened', () => {
    expect(input.columns.every((c) => c.pair.variantMap.length === 0)).toBe(true);
    expect(show('Secondary, small').columns.map((c) => c.missingVariant.length)).toEqual([2, 2, 0, 2]);
  });
});

describe('coverageOf', () => {
  it('counts every variant and names the next one that differs', () => {
    const found = coverage('Primary, medium');
    expect(found).toMatchObject({ others: 1, next: { label: 'Primary, small, default' } });
    expect(found.differs[idOf('Primary, medium')]).toBe(11);
    expect(found.differs[idOf('Primary, small')]).toBe(6);
  });
  it('follows the edits, also through shared variables, down to zero', () => {
    const first = matched('Primary, medium');
    expect(coverage('Primary, medium', first)).toMatchObject({ others: 1 });
    const second = matched('Primary, small', first);
    const done = coverage('Primary, small', second);
    expect(done.others).toBe(0);
    expect(done.next).toBeUndefined();
    expect(Object.values(done.differs).every((n) => n === 0)).toBe(true);
  });
  it('agrees with what the screen shows for each variant', () => {
    const { differs } = coverage('Primary, medium');
    show('Primary, medium').variants.forEach((v) => expect(differs[v.id]).toBe(buildView({ ...input, variantId: v.id })!.counts.differs));
  });
  it('is quick for a component with many variants, states and variables', () => {
    const [column] = input.columns;
    const values = (n: number, p: string) => Array.from({ length: n }, (_, i) => `${p}${i}`);
    const [styles, sizes] = [values(5, 'style'), values(5, 'size')];
    const props = styles.flatMap((Style) => sizes.flatMap((Size) => (['default', 'hover', 'pressed', 'focused', 'disabled'] as const).flatMap((state) => column.spec.props.map((p) => ({ ...p, state, variant: { Style, Size } })))));
    const variables = [...input.catalog.variables, ...values(1000, 'extra/').map((name, i) => ({ ...input.catalog.variables[i % input.catalog.variables.length], id: name, name }))];
    const spec = { ...column.spec, variantProps: [{ name: 'Style', values: styles }, { name: 'Size', values: sizes }], props };
    const start = performance.now();
    compareAll({ ...input, edits: matched('Primary, medium'), catalog: { ...input.catalog, variables }, columns: input.columns.map((c) => ({ ...c, spec })) });
    expect(performance.now() - start).toBeLessThan(1000);
  });
});

describe('the list of variables with edits', () => {
  const list = (edits: Edits) => inventoryFrom(compareAll({ ...input, edits }), input);
  it('shows the new values', () => {
    const edits = matched('Primary, medium');
    const background = list(edits).used.find((i) => i.name === 'button/background')!;
    expect(background.values.map((v) => [v.status, v.edited ?? false])).toEqual([['match', false], ['match', true], ['match', false], ['match', true]]);
    expect(list({}).used.find((i) => i.name === 'button/background')!.values[1].status).toBe('differs');
  });
  it('does not call a variant that no code has missing or different', () => {
    // Only the web code has a Secondary variant, which is where this color is used.
    expect(list({}).used.find((i) => i.name === 'white')!.values.map((v) => v.status)).toEqual(['no-code', 'no-code', 'match', 'no-code']);
    const all = [...list({}).used, ...list({}).missing].flatMap((i) => i.values.filter((v) => v.noVariant));
    expect(all.every((v) => v.status === 'no-code')).toBe(true);
  });
  it('keeps a property in one entry when only one variant is changed, and says which', () => {
    const pressed = (edits: Edits) => list(edits).missing.filter((i) => i.uses.includes('Pressed background'));
    expect(pressed({})).toHaveLength(1);
    const [item, ...more] = pressed(matched('Primary, medium'));
    expect(more).toEqual([]);
    expect(item.variants).toEqual(['Primary, medium, default', 'Primary, small, default']);
    expect(item.settled).toBeUndefined();
    expect(item.values[2]).toMatchObject({ status: 'differs', edited: true, changedIn: 'Primary, medium', left: 'Not set in Primary, small', shown: { name: 'blue/800' } });
  });
  it('never has more to do after a match, and settles what is set and matches', () => {
    const open = (edits: Edits): number => list(edits).missing.filter((i) => !i.settled).length;
    const first = matched('Primary, medium');
    expect(open(first)).toBeLessThanOrEqual(open({}));
    expect(list(first).missing).toHaveLength(list({}).missing.length);
    expect(list(matched('Primary, small', first)).missing.find((i) => i.uses.includes('Pressed background'))?.settled).toBe(true);
  });
});
