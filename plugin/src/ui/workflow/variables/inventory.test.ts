import { beforeAll, describe, expect, it } from 'vitest';
import { demoInput } from '../../testing/demoView';
import { inventoryOf } from './inventory';
import { perVariant, variantOptions } from './variants';
import { matchAll } from './edits';
import { buildView } from './rows';
import type { ViewInput } from './rows';
import type { Inventory, InventoryGroup } from './types';
import { variantsText } from './variantsText';

let input: ViewInput;
let inventory: Inventory;
beforeAll(async () => {
  input = await demoInput();
  inventory = inventoryOf(input);
});
const names = (g: InventoryGroup) => inventory[g].map((i) => i.name);

describe('inventoryOf', () => {
  it('lists the variables Figma uses, with the token of the code', () => {
    expect(names('used')).toContain('button/background');
    const [background] = inventory.used;
    expect(background.collection).toBe('Platform');
    expect(background.values.map((v) => v.status)).toEqual(['match', 'differs', 'match', 'differs']);
    expect(background.values[1].code).toMatchObject({ text: '#1A73E8', token: '@color/primary' });
  });
  it('lists values of the code without a variable, once per property, and a library variable that fits', () => {
    expect(names('missing')).toContain('button/bg/pressed');
    expect(inventory.missing.find((i) => i.name === 'button/bg/pressed')?.suggestion).toBe('blue/700');
    const weight = inventory.missing.filter((i) => i.uses.includes('Font weight'));
    expect(weight).toHaveLength(1);
    expect(weight[0].variants).toHaveLength(4);
  });
  it('lists variables no code has a value for', () => {
    expect(inventory.notInCode.map((i) => [i.name, i.uses])).toEqual([['gray/300', ['Border color']]]);
    expect(inventory.notInCode[0].values.every((v) => v.status === 'no-code' && v.shown)).toBe(true);
  });
  it('names variables of layers that are not compared, and of libraries that were not read', () => {
    const extra = input.catalog.variables.find((v) => v.name === 'gray/900')!;
    const columns = input.columns.map((c) => ({ ...c, spec: { ...c.spec, props: [], boundVariableIds: [extra.id, 'VariableID:unknown'] } }));
    expect(inventoryOf({ ...input, columns }).notInCode.map((i) => [i.name, i.uses[0]])).toEqual([['gray/900', 'Another layer'], ['A variable of a library that was not read', 'Another layer']]);
  });
  it('leaves unsaved edits out, and is empty without columns', () => {
    const view = buildView(input)!;
    const edits = matchAll({}, view, input.catalog, (e) => buildView({ ...input, edits: e }));
    expect(Object.keys(edits).length).toBeGreaterThan(0);
    expect(inventoryOf({ ...input, edits } as ViewInput)).toEqual(inventory);
    expect(inventoryOf({ ...input, columns: [] })).toEqual({ variants: 0, used: [], missing: [], notInCode: [] });
  });
  it('counts a yes or no property once, with its real default first', () => {
    const [column] = input.columns;
    const spec = { ...column.spec, variantProps: [{ name: 'Disabled', values: ['False', 'True'] }], props: ['False', 'True'].flatMap((Disabled) => column.spec.props.map((p) => ({ ...p, variant: { Disabled } }))) };
    expect(perVariant(variantOptions(spec), (v) => v).map((v) => v.variant)).toEqual([{ Disabled: 'False' }, { Disabled: 'True' }]);
    expect(inventoryOf({ ...input, columns: input.columns.map((c) => ({ ...c, spec })) }).variants).toBe(2);
  });
  it('is quick for a component with many variants, states and variables', () => {
    const [column] = input.columns;
    const values = (n: number, p: string) => Array.from({ length: n }, (_, i) => `${p}${i}`);
    const [styles, sizes] = [values(5, 'style'), values(5, 'size')];
    const states = ['default', 'hover', 'pressed', 'focused', 'disabled'] as const;
    const props = styles.flatMap((Style) => sizes.flatMap((Size) => states.flatMap((state) => column.spec.props.map((p) => ({ ...p, variable: undefined, state, variant: { Style, Size } })))));
    const variables = [...input.catalog.variables, ...values(1000, 'extra/').map((name, i) => ({ ...input.catalog.variables[i % input.catalog.variables.length], id: name, name }))];
    const spec = { ...column.spec, variantProps: [{ name: 'Style', values: styles }, { name: 'Size', values: sizes }], props };
    const start = performance.now();
    const found = inventoryOf({ name: 'Big', catalog: { ...input.catalog, variables }, columns: input.columns.map((c) => ({ ...c, spec })) });
    expect(found.variants).toBe(25);
    expect(found.missing.length).toBeGreaterThan(0);
    // It took more than ten seconds when every state was compared on its own.
    expect(performance.now() - start).toBeLessThan(3000);
  });
  it('shortens long lists of variants', () => {
    expect(variantsText(['a', 'b'], 5)).toBe('a; b');
    expect(variantsText(['a', 'b', 'c'], 5)).toBe('In 3 of 5 variants');
    expect(variantsText(['a', 'b'], 2)).toBe('In all 2 variants');
    expect(variantsText(['a'], 1)).toBe('a');
  });
});
