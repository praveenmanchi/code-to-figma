// The drawings of one mode: Figma with the edits applied, and the code (pure).
import { formatSpecValue, toVariableValue, valuesEqual } from '../../../core/recommend/fields';
import { contentSize, sizeOf, specBox } from '../../lib/specRender';
import type { FigmaSpecProp, SpecField, SpecProp, SpecState } from '../../../shared/spec';
import type { ViewInput, Column } from './rows';
import { layerValue } from './layerValue';
import type { ModeColumn, PreviewSide, SpecItem, VariableCell, VariableRow, VariantOption } from './types';
import { toSpecValue } from './values';

type AnyProp = SpecProp | FigmaSpecProp;

const ITEMS: readonly (readonly [SpecField, string])[] = [['background', 'Background'], ['height', 'Height'], ['radius', 'Radius'], ['padding-x', 'Padding'], ['padding-y', 'Top and bottom'], ['font-size', 'Font']];
/** What every drawing needs a value for. */
const DRAWN_FIELDS: readonly SpecField[] = ['height', 'radius', 'padding-x', 'font-size', 'font-weight'];
/** Sizes and text styling the code leaves out are drawn like Figma's: a stand-in must not look like a difference. */
const BORROWED_FIELDS: ReadonlySet<SpecField> = new Set<SpecField>(['foreground', 'radius', 'padding-x', 'font-family', 'font-size', 'font-weight']);
/** Any of them decides the height. */
const HEIGHT_FIELDS: readonly SpecField[] = ['height', 'min-height', 'padding-y'];
/** Named when Figma has them and the code does not. */
const NAMED_FIELDS: readonly (readonly [SpecField, string])[] = [
  ['background', 'Background'], ['foreground', 'Label color'], ['border-color', 'Border'], ['height', 'Height'], ['radius', 'Corner radius'],
  ['padding-x', 'Side padding'], ['font-size', 'Font size'], ['font-weight', 'Font weight'],
];

/** A system font that the code never names is a guess, not a value to match. */
export const isGuess = (p: SpecProp): boolean => p.field === 'font-family' && p.confidence < 1;

/** The fields that have a value in this state. */
const fieldsOf = (props: readonly AnyProp[], state: SpecState): ReadonlySet<SpecField> =>
  new Set(props.filter((p) => p.value !== undefined && (p.state === state || p.state === 'default')).map((p) => p.field));

/** The Figma layers with the edits: also those the code says nothing about, when they use an edited variable. */
function editedLayers(column: Column, index: number, rows: readonly VariableRow[], input: ViewInput): FigmaSpecProp[] {
  const cells = new Map(rows.map((r) => [r.key, r.cells[index]]));
  const { target } = column.pair;
  return [...column.figma].map(([key, prop]) => {
    const cell = cells.get(key);
    const before = cell ? cell.before : layerValue(prop, target, input.catalog);
    const value = (cell ? cell.shown : layerValue(prop, target, column.pending))?.value;
    if (!value || (before?.value && valuesEqual(value, before.value))) return prop;
    // The layer's paint opacity is applied on top of the variable.
    const spec = toSpecValue(value.type === 'color' ? { ...value, a: value.a * (prop.paintOpacity ?? 1) } : value, prop.field);
    if (!spec) return prop;
    const { hugs: _set, ...own } = prop;
    return { ...own, value: spec };
  });
}

/**
 * Sides that hug the content were measured with the padding and text of `measured`. They grow and shrink with what
 * `props` has instead. What the content is made of (icons, inner frames) is not known, only how it changes.
 */
function followContent(props: readonly AnyProp[], measured: readonly AnyProp[], state: SpecState, label: string): AnyProp[] {
  const now = contentSize(props, state, label);
  const then = contentSize(measured, state, label);
  const least = sizeOf(measured, 'min-height', state) ?? 0;
  return props.map((p) => {
    if (!('hugs' in p && p.hugs) || p.value?.type !== 'number' || (p.field !== 'height' && p.field !== 'width')) return p;
    const size = p.value.value;
    // Held up by its least height, the layer does not say how tall the content is.
    const content = p.field === 'height' && size <= least ? Math.min(size, then.height) : size;
    const next = content + now[p.field] - then[p.field];
    return { ...p, value: { ...p.value, value: Math.max(0, next) } };
  });
}

/** Whether the size of the Figma component says something about the content of the code. */
function sharesContent(field: 'width' | 'height', code: readonly AnyProp[], figma: readonly FigmaSpecProp[], state: SpecState): boolean {
  const padding = field === 'width' ? 'padding-x' : 'padding-y';
  if (!figma.some((p) => p.field === field && p.hugs)) return true;
  // Padding on an inner Figma layer is already in its size, and would be counted twice with the code's own.
  return !fieldsOf(code, state).has(padding) || (sizeOf(figma, padding, state) ?? 0) > 0;
}

/** Figma's line height for the font size of the code. */
function scaledLineHeight(p: FigmaSpecProp, code: readonly AnyProp[], figma: readonly FigmaSpecProp[], state: SpecState): FigmaSpecProp {
  const own = sizeOf(code, 'font-size', state);
  const theirs = sizeOf(figma, 'font-size', state);
  return p.value?.type === 'number' && own && theirs ? { ...p, value: { ...p.value, value: (p.value.value * own) / theirs } } : p;
}

/** The code's own values, with Figma's for the sizes and text styling it does not set. */
function codeProps(column: Column, state: SpecState): AnyProp[] {
  const own = [...column.code.values()].filter((p) => !isGuess(p));
  const figma = [...column.figma.values()];
  const set = fieldsOf(own, state);
  const setsHeight = HEIGHT_FIELDS.some((f) => set.has(f));
  const hugsHeight = figma.some((p) => p.field === 'height' && p.hugs);
  const borrows = (p: FigmaSpecProp): boolean => {
    if (set.has(p.field)) return false;
    switch (p.field) {
      case 'width': return sharesContent('width', own, figma, state);
      // Padding or a least height in the code changes a side that hugs, but says more than a fixed one.
      case 'height': return !setsHeight || (hugsHeight && !set.has('height') && sharesContent('height', own, figma, state));
      case 'padding-y': return !setsHeight || hugsHeight;
      case 'min-height': return !setsHeight;
      default: return p.field === 'line-height' || BORROWED_FIELDS.has(p.field);
    }
  };
  return [...own, ...figma.filter(borrows).map((p) => (p.field === 'line-height' ? scaledLineHeight(p, own, figma, state) : p))];
}

/** Values Figma has and the code does not, by name; for a state also those the code only has for the default. */
function notInCode(column: Column, state: SpecState): string[] {
  const codeList = [...column.code.values()];
  const figmaList = [...column.figma.values()];
  const code = fieldsOf(codeList, state);
  const figma = fieldsOf(figmaList, state);
  // Padding decides the height as long as Figma does not fix it.
  const decides = figmaList.some((p) => p.field === 'height' && !p.hugs) ? (['height', 'min-height'] as const) : HEIGHT_FIELDS;
  const has = (f: SpecField): boolean => (f === 'height' ? decides.some((h) => code.has(h)) : code.has(f));
  const valueIn = (list: readonly AnyProp[], f: SpecField, s: SpecState) => list.find((p) => p.field === f && p.state === s)?.value;
  return NAMED_FIELDS.flatMap(([f, name]) => {
    if (!figma.has(f)) return [];
    if (!has(f)) return [name];
    const own = state === 'default' ? undefined : valueIn(figmaList, f, state);
    const general = valueIn(codeList, f, 'default');
    const stateOnly = own && general && !valueIn(codeList, f, state) && !valuesEqual(toVariableValue(own, f), toVariableValue(general, f));
    return stateOnly ? [`${state[0].toUpperCase()}${state.slice(1)} ${name.toLowerCase()}`] : [];
  });
}

/** A value of the code variant that is drawn, next to a Figma variant it is not compared with. */
function defaultItem({ code }: Column, field: SpecField, label: string, state: SpecState): SpecItem | undefined {
  const value = (code.get(`${field}|${state}`) ?? code.get(`${field}|default`))?.value;
  if (!value) return undefined;
  const text = formatSpecValue(value, field);
  return { label, text, ...(value.type === 'color' ? { swatch: text } : {}), differs: false };
}

export function previews(column: Column, index: number, rows: readonly VariableRow[], option: VariantOption, input: ViewInput): Pick<ModeColumn, 'figma' | 'code' | 'notInCode'> {
  const { state } = option;
  const measured = [...column.figma.values()];
  const items = (side: 'figma' | 'code'): SpecItem[] => ITEMS.flatMap(([field, name]) => {
    const row = rows.find((r) => r.field === field && r.state === state) ?? rows.find((r) => r.field === field && r.state === 'default');
    const cell: VariableCell | undefined = row?.cells[index];
    // A variable that no layer uses is not part of what Figma shows.
    // The default is drawn for a variant the code lacks, so its values are named too, without a verdict.
    const drawn = side === 'code' && column.missing.length > 0 && !cell?.code ? defaultItem(column, field, name, state) : undefined;
    if (drawn) return [drawn];
    const value = side === 'code' ? cell?.code : row && column.figma.has(row.key) ? cell?.shown : undefined;
    return cell && value ? [{ label: name, text: value.text, ...(value.swatch ? { swatch: value.swatch } : {}), differs: cell.status === 'differs' }] : [];
  });
  const side = (props: readonly AnyProp[], own: readonly AnyProp[], which: 'figma' | 'code'): PreviewSide => {
    const set = fieldsOf(own, state);
    const unset = DRAWN_FIELDS.filter((f) => (f === 'height' ? !HEIGHT_FIELDS.some((h) => set.has(h)) : !set.has(f)));
    return { box: specBox(followContent(props, measured, state, input.name), state, { label: input.name }), unset: new Set(unset), items: items(which) };
  };
  const figma = editedLayers(column, index, rows, input);
  return {
    figma: side(figma, figma, 'figma'),
    code: side(codeProps(column, state), [...column.code.values()], 'code'),
    notInCode: notInCode(column, state),
  };
}
