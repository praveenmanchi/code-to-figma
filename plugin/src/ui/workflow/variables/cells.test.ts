// What a cell shows has to be what is written.
import { beforeAll, describe, expect, it } from 'vitest';
import type { FigmaSpecProp, SpecValue, VariableCatalog, VariableInfo } from '../../../shared/spec';
import { DEMO_CATALOG, demoId } from '../../dev/demoCatalog';
import { DEMO_PLATFORM, demoInput } from '../../testing/demoView';
import { editValue, editVariable, matchAll, queryFor } from './edits';
import { pickerList } from './picker';
import type { Edits } from './pending';
import { buildView } from './rows';
import type { ViewInput } from './rows';
import type { VariablesView } from './types';
import { editText, parseCustom, storedAs } from './values';

let input: ViewInput;
beforeAll(async () => { input = await demoInput(); });

const at = (view: VariablesView, field: string, mode = 'Android') => {
  const row = view.rows.find((r) => r.field === field && r.state === 'default')!;
  const column = view.columns.find((c) => c.modeName === mode)!;
  return { row, column, cell: row.cells[view.columns.indexOf(column)] };
};
const changed = (catalog: VariableCatalog, id: string, over: Partial<VariableInfo>): VariableCatalog => ({ ...catalog, variables: catalog.variables.map((v) => (v.id === id ? { ...v, ...over } : v)) });
const inAll = (value: VariableInfo['valuesByMode'][string]) => Object.fromEntries(DEMO_PLATFORM.modes.map((m) => [m.id, value]));
const withFigma = (from: ViewInput, field: string, over: Partial<FigmaSpecProp>): ViewInput => ({
  ...from, columns: from.columns.map((c) => ({ ...c, spec: { ...c.spec, props: c.spec.props.map((p) => (p.field === field ? { ...p, ...over } : p)) } })),
});
const withCode = (from: ViewInput, field: string, value: SpecValue): ViewInput => ({
  ...from, columns: from.columns.map((c) => ({ ...c, component: { ...c.component!, spec: { ...c.component!.spec!, props: c.component!.spec!.props.map((p) => (p.field === field ? { ...p, value } : p)) } } })),
});

describe('a font style variable', () => {
  const style: VariableInfo = { id: 'style', name: 'button/style', collectionId: DEMO_PLATFORM.id, resolvedType: 'STRING', scopes: ['FONT_STYLE'], codeSyntax: {}, valuesByMode: inAll({ type: 'string', value: 'Regular' }) };
  const styled = (): ViewInput => {
    const base = withFigma(input, 'font-weight', { variable: { id: style.id, name: style.name, collectionId: style.collectionId } });
    return { ...withCode(base, 'font-weight', { type: 'number', value: 700, unit: 'none' }), catalog: { ...DEMO_CATALOG, variables: [...DEMO_CATALOG.variables, style] } };
  };
  it('gets a style name, not a number', () => {
    const from = styled();
    const view = buildView(from)!;
    expect(at(view, 'font-weight', 'Web').cell).toMatchObject({ status: 'differs', wanted: { type: 'string', value: 'Bold' } });
    const edits = matchAll({}, view, from.catalog);
    const weight = Object.values(edits).filter((e) => e.field === 'font-weight');
    expect(weight.length).toBeGreaterThan(0);
    expect(weight.every((e) => e.write.type === 'string')).toBe(true);
    expect(at(buildView({ ...from, edits })!, 'font-weight', 'Web').cell).toMatchObject({ status: 'match', shown: { text: 'Bold' } });
  });
  it('keeps the slant and still matches the weight', () => {
    const from = styled();
    const view = buildView(from)!;
    const { row, cell: old } = at(view, 'font-weight', 'Web');
    const edits = editValue({}, view, row, old, { type: 'string', value: 'Bold Italic' });
    const { cell, column } = at(buildView({ ...from, edits })!, 'font-weight', 'Web');
    expect(cell).toMatchObject({ status: 'match', shown: { text: 'Bold Italic' } });
    expect(column.figma.box.fontWeight).toBe(700);
  });
  it('is offered the font styles of the library', () => {
    const from = styled();
    const bold: VariableInfo = { ...style, id: 'bold', name: 'type/bold', valuesByMode: inAll({ type: 'string', value: 'Bold' }) };
    const catalog = { ...from.catalog, variables: [...from.catalog.variables, bold] };
    const { row, cell, column } = at(buildView({ ...from, catalog })!, 'font-weight', 'Web');
    expect(pickerList(catalog, queryFor(row, cell, column, catalog)!).closest[0]).toMatchObject({ id: 'bold', exact: true });
  });
  it('takes a typed name or weight', () => {
    const from = styled();
    const { slot } = at(buildView(from)!, 'font-weight', 'Web').row;
    const typed = (text: string) => storedAs(from.catalog, slot, parseCustom(text, 'font-weight', 'STRING')!, 'font-weight');
    expect(typed('Bold')).toEqual({ type: 'string', value: 'Bold' });
    expect(typed('700')).toEqual({ type: 'string', value: 'Bold' });
    expect(parseCustom('Bold', 'font-weight', 'FLOAT')).toBeUndefined();
  });
});

describe('matching everything', () => {
  it('does not leave a value on a variable that the same click changes', () => {
    // The height (code 48) could point at the side padding (48), which itself has to become 24.
    const padding = demoId('button/padding-x');
    const own = { ...DEMO_CATALOG, variables: DEMO_CATALOG.variables.filter((v) => v.collectionId === DEMO_PLATFORM.id || !v.name.startsWith('size/')) };
    const from = {
      ...withFigma(withFigma(input, 'padding-x', { value: { type: 'number', value: 48, unit: 'px' } }), 'height', { value: { type: 'number', value: 24, unit: 'px' } }),
      catalog: changed(changed(own, padding, { scopes: ['ALL_SCOPES'], valuesByMode: inAll({ type: 'number', value: 48 }) }), demoId('button/height'), { valuesByMode: inAll({ type: 'number', value: 24 }) }),
    };
    const show = (edits: Edits) => buildView({ ...from, edits });
    const once = matchAll({}, show({})!, from.catalog);
    expect(at(show(once)!, 'height').cell.status).toBe('differs');
    expect(show(matchAll({}, show({})!, from.catalog, show))!.counts.differs).toBe(0);
  });
});

describe('variables of the same name', () => {
  it('are different values', () => {
    const twin: VariableInfo = { ...DEMO_CATALOG.variables.find((v) => v.name === 'blue/500')!, id: 'twin', collectionId: 'legacy', valuesByMode: { x: { type: 'color', r: 1, g: 0, b: 0, a: 1 } } };
    const catalog = { ...DEMO_CATALOG, variables: [...DEMO_CATALOG.variables, twin] };
    const view = buildView({ ...input, catalog })!;
    const { row, cell } = at(view, 'background');
    expect(cell.shown).toMatchObject({ name: 'blue/500', id: demoId('blue/500') });
    expect(Object.values(editVariable({}, view, row, cell, 'twin', catalog))).toMatchObject([{ write: { type: 'alias', id: 'twin' } }]);
    expect(editVariable({}, view, row, cell, demoId('blue/500'), catalog)).toEqual({});
  });
});

describe('aliases into a file that was not read', () => {
  const background = demoId('button/background');
  const unknown = () => changed(DEMO_CATALOG, background, { valuesByMode: inAll({ type: 'alias', id: 'elsewhere' }) });
  it('are compared by what the layer shows', () => {
    const value: SpecValue = { type: 'color', r: 1, g: 0, b: 0, a: 1 };
    const from = { ...withCode(withFigma(input, 'background', { value }), 'background', value), catalog: unknown() };
    const view = buildView(from)!;
    expect(at(view, 'background').cell).toMatchObject({ status: 'match', shown: { name: 'Missing variable', text: '#FF0000' } });
    expect(Object.values(matchAll({}, view, from.catalog)).filter((e) => e.slot.key === background && e.label === 'Background')).toEqual([]);
  });
  it('are not offered in a circle', () => {
    const label = demoId('button/label');
    const catalog = changed(changed(unknown(), label, { scopes: ['ALL_SCOPES'], valuesByMode: inAll({ type: 'alias', id: background }) }), background, { scopes: ['ALL_SCOPES'], valuesByMode: inAll({ type: 'alias', id: 'elsewhere' }) });
    const { row, cell, column } = at(buildView({ ...input, catalog })!, 'background');
    expect(pickerList(catalog, queryFor(row, cell, column, catalog)!).all.map((o) => o.id)).not.toContain(label);
  });
});

describe('the preview and the custom value', () => {
  it('previews a value that changed through the variable it points at', () => {
    const catalog = changed(DEMO_CATALOG, demoId('button/background'), { valuesByMode: inAll({ type: 'alias', id: demoId('button/label') }) });
    const view = buildView({ ...input, catalog })!;
    const { row, cell } = at(view, 'foreground');
    const edits = editValue({}, view, row, cell, { type: 'color', r: 1, g: 0, b: 0, a: 1 });
    const before = at(view, 'background').column.figma.box.background;
    const after = at(buildView({ ...input, catalog, edits })!, 'background').column.figma.box;
    expect(after.background).not.toBe(before);
    expect(after.background).toBe(after.foreground);
  });
  it('starts from the exact number, and says what differs when both look the same', () => {
    expect(editText({ type: 'number', value: 0.375 })).toBe('0.375');
    expect(editText({ type: 'color', r: 1, g: 0, b: 0, a: 1 })).toBe('#FF0000');
    const from = withCode(input, 'radius', { type: 'number', value: 8.004, unit: 'px' });
    const view = buildView(from)!;
    const { row, cell } = at(view, 'radius');
    const differs = { ...from, edits: editValue({}, view, row, cell, { type: 'number', value: 8.0 }) };
    expect(at(buildView(differs)!, 'radius').cell.shown?.text).toBe('8');
  });
});
