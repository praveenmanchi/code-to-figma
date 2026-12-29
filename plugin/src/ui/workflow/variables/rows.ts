// The comparison of one Figma variant with the code of every mode, edits applied (pure).
import { diffLabel, fieldRank, stateRank } from '../../../core/compare/labels';
import { selectCodeProps, selectFigmaProps } from '../../../core/compare/select';
import { expectedType, fieldSlug, formatSpecValue, scopesForField } from '../../../core/recommend/fields';
import { isNamed, newVariableName, uniqueName } from '../../../core/recommend/naming';
import { brandWriteProblem, undoPaintOpacity } from '../../../core/recommend/writable';
import { findCollection, findVariable, rawValue } from '../../../core/variables/resolve';
import type { ComponentPair, FigmaComponentSpec, FigmaSpecProp, SpecField, SpecProp, SpecState, SpecValue, VariableCatalog, VariantSelection } from '../../../shared/spec';
import type { DiscoveredComponent } from '../../../shared/types';
import { isStateProp } from '../../../core/figma/stateValues';
import { codeVariantProps } from '../../../core/match/variants';
import { isScript } from '../../../core/webrender/resolve';
import { fileBaseName } from '../selectors';
import { modeTargetOf, targetModeKey, targetModeName } from '../target';
import { editKey, withPending } from './pending';
import type { Edits } from './pending';
import { isGuess, previews } from './drawing';
import { layerValue, ownValue } from './layerValue';
import type {
  CodeRun, FigmaPictureRequest, ModeColumn, ShownValue, VariableCell, VariableRow, VariableSlot, VariablesView, VariantOption,
} from './types';
import { codeToVariable, editText, resolveTargetOf, sameAsCode, shownRaw, storedAs } from './values';
import { codeVariantFor, variantKeyOf, variantOptions } from './variants';

export interface ColumnInput {
  readonly pair: ComponentPair;
  readonly spec: FigmaComponentSpec;
  readonly component?: DiscoveredComponent;
}

export interface ViewInput {
  readonly name: string;
  readonly columns: readonly ColumnInput[];
  readonly catalog: VariableCatalog;
  readonly edits: Edits;
  readonly variantId?: string;
}

/** A column with the properties of the chosen variant. */
export interface Column extends ColumnInput {
  readonly figma: ReadonlyMap<string, FigmaSpecProp>;
  readonly code: ReadonlyMap<string, SpecProp>;
  readonly missing: readonly string[];
  /** The code variant that is compared. */
  readonly selection: VariantSelection;
  /** The catalog with the edits of this mode. */
  readonly pending: VariableCatalog;
}

const LABELS: Partial<Record<SpecField, string>> = { 'padding-x': 'Side padding', 'padding-y': 'Top and bottom padding' };

export function rowLabel(field: SpecField, state: SpecState): string {
  return state === 'default' ? LABELS[field] ?? diffLabel(field, state) : diffLabel(field, state);
}

export function columnOf(input: ColumnInput, option: VariantOption, defaults: VariantOption, { catalog, edits }: ViewInput): Column {
  const { component, pair, spec } = input;
  const props = component ? codeVariantProps(component) : [];
  const variant = codeVariantFor(option.variant, pair.variantMap, props, defaults.variant);
  return {
    ...input,
    figma: selectFigmaProps(spec.props, option.variant),
    code: selectCodeProps(component?.spec?.props ?? [], variant.selection),
    missing: variant.missing,
    selection: variant.selection,
    pending: withPending(catalog, edits, pair.target),
  };
}

interface RowId {
  readonly field: SpecField;
  readonly state: SpecState;
}

/** Every property some code sets to a known value. Figma-only properties have nothing to be compared with. */
function rowIds(columns: readonly Column[]): RowId[] {
  const found = columns.flatMap((c) => [...c.code.values()].filter((p) => p.value !== undefined && !isGuess(p)).map((p) => [`${p.field}|${p.state}`, { field: p.field, state: p.state }] as const));
  return [...new Map(found).values()].sort((a, b) => fieldRank(a.field) - fieldRank(b.field) || stateRank(a.state) - stateRank(b.state));
}

export interface SlotResult {
  readonly slot: VariableSlot;
  readonly problem?: string;
}

export function slotOf(id: RowId, columns: readonly Column[], option: VariantOption, defaults: VariantOption, input: ViewInput): SlotResult {
  const variantKey = variantKeyOf(option);
  const isDefault = variantKey === variantKeyOf(defaults);
  const key = `${id.field}|${id.state}`;
  const prop = columns.map((c) => c.figma.get(key)).find((p) => p !== undefined);
  const { target, mappingId } = columns[0].pair;
  const bound = prop?.variable ? findVariable(input.catalog, prop.variable.id) : undefined;
  if (bound && !brandWriteProblem(input.catalog, target, bound)) {
    return { slot: { kind: 'existing', key: bound.id, variableId: bound.id, name: bound.name } };
  }
  // Variables of the default variant are named after the component alone, like the ones it usually has already.
  const name = newVariableName({ componentName: input.name, fieldSlug: fieldSlug(id.field), state: id.state, ...(isDefault ? {} : { variant: option.variant }) });
  const candidates = prop ? [] : input.catalog.variables.filter((v) => v.collectionId === target.brandCollectionId && v.resolvedType === expectedType(id.field) && isNamed(v.name, name));
  const made = candidates.find((v) => v.name === name) ?? candidates[0];
  if (made) return { slot: { kind: 'existing', key: made.id, variableId: made.id, name: made.name, unused: true } };
  const seed = bound ? ({ type: 'alias', id: bound.id } as const) : prop?.value ? ownValue(prop, prop.value) : undefined;
  const resolvedType = bound?.resolvedType ?? expectedType(id.field);
  const slot: VariableSlot = {
    kind: 'new',
    key: `new|${mappingId}|${variantKey}|${key}`,
    name: uniqueName(input.catalog, target.brandCollectionId, name),
    resolvedType,
    ...id,
    variantKey,
    scopes: id.field === 'font-weight' && resolvedType === 'STRING' ? ['FONT_STYLE'] : scopesForField(id.field),
    ...(prop ? { nodeId: prop.nodeId } : {}),
    ...(seed ? { seed } : {}),
  };
  const collection = findCollection(input.catalog, target.brandCollectionId);
  if (target.brandCollectionId === '') return { slot, problem: 'This Figma file has no variable collection yet. Create one in Figma to change values here.' };
  return collection?.remote ? { slot, problem: `${collection.name} is a library collection. Open its file to change it.` } : { slot };
}

/** What the property shows in Figma today; for a variable without a layer, what it is set to. */
export function currentValue({ field }: RowId, prop: FigmaSpecProp | undefined, slot: VariableSlot, column: Column, catalog: VariableCatalog): ShownValue | undefined {
  const { target } = column.pair;
  if (!prop) {
    const made = slot.kind === 'existing' && slot.unused ? findVariable(catalog, slot.variableId) : undefined;
    const value = made ? rawValue(catalog, made, resolveTargetOf(target)).value : undefined;
    return made && value ? shownRaw(catalog, value, field, target, made) : undefined;
  }
  return layerValue(prop, target, catalog);
}

function noteOf(cell: Omit<VariableCell, 'note' | 'key' | 'columnId'>, isNew: boolean, field: SpecField): string {
  const { code, shown, before, edited, status } = cell;
  if (!code) return 'Not in code';
  const number = shown?.name !== undefined && shown.swatch === undefined ? `${shown.text}, ` : '';
  // "0.38" next to "0.38" would not say what differs.
  const exact = shown?.text === code.text ? editText(codeToVariable(code.value, field)) : code.text;
  if (status === 'differs') return `${number}${number ? 'code' : 'Code'} has ${exact}`;
  const matches = `${number}${number ? 'matches' : 'Matches'} code`;
  if (!edited) return matches;
  if (!before) return isNew ? 'New, matches code' : matches;
  return `${matches}, was ${before.name ?? before.text}`;
}

const codeText = (value: SpecValue, field: SpecField): string => formatSpecValue(value, field);

function cellOf(id: RowId, slot: VariableSlot, column: Column, input: ViewInput, problem: string | undefined): VariableCell {
  const propKey = `${id.field}|${id.state}`;
  const prop = column.figma.get(propKey);
  const codeValue = column.code.get(propKey)?.value;
  const key = editKey(slot.key, targetModeKey(column.pair.target));
  const edit = input.edits[key];
  const before = currentValue(id, prop, slot, column, input.catalog);
  // Looked up again with all edits: the variable pointed at may itself be edited.
  const { target } = column.pair;
  const shown = !edit ? currentValue(id, prop, slot, column, column.pending)
    : edit.write.type === 'alias' ? shownRaw(column.pending, edit.write, id.field, target) : edit.after;
  const wanted = codeValue && storedAs(input.catalog, slot, undoPaintOpacity(codeToVariable(codeValue, id.field), id.field, prop?.paintOpacity).value, id.field);
  const matches = codeValue !== undefined && sameAsCode(id.field, codeValue, shown?.value, column.pair.platform, prop?.paintOpacity);
  const cell = {
    ...(codeValue ? { code: { value: codeValue, text: codeText(codeValue, id.field), ...(codeValue.type === 'color' ? { swatch: codeText(codeValue, id.field) } : {}) } } : {}),
    ...(wanted ? { wanted } : {}),
    ...(before ? { before } : {}),
    ...(shown ? { shown } : {}),
    edited: edit !== undefined,
    status: codeValue === undefined ? 'no-code' as const : matches ? 'match' as const : 'differs' as const,
  };
  return { ...cell, key, columnId: column.pair.id, ...(problem ? { problem } : {}), note: noteOf(cell, slot.kind === 'new', id.field) };
}

/** Code without a mode goes by the name of its folder. */
const columnName = ({ modeless, sourceLabel, target }: ComponentPair): string => (modeless ? sourceLabel : targetModeName(target));

const modeText = ({ modeless, target }: ComponentPair): string =>
  (!modeless ? `${targetModeName(target)} mode` : target.brandCollectionId === '' ? 'No variable modes' : `Default mode (${targetModeName(target)})`);

/** One mode holds one value: of several folders that read the same mode, only the one it was chosen for can change it. */
export function writerOf<C extends Pick<ColumnInput, 'pair'>>(sharing: readonly C[]): C | undefined {
  const owners = sharing.length === 1 ? sharing : sharing.filter((c) => !c.pair.modeless);
  return owners.length === 1 ? owners[0] : undefined;
}

function sharedProblem({ pair }: Column, columns: readonly Column[]): string | undefined {
  const key = targetModeKey(pair.target);
  const sharing = columns.filter((c) => targetModeKey(c.pair.target) === key);
  if (writerOf(sharing)?.pair === pair) return undefined;
  const others = [...new Set(sharing.filter((c) => c.pair !== pair).map((c) => c.pair.sourceLabel))].join(', ');
  return `${targetModeName(pair.target) || 'This'} mode is also used for ${others}. Choose another mode for ${pair.sourceLabel} in Settings to change its values.`;
}

/** React components of web folders are run for the preview. */
function runOf({ pair, selection }: Column, { state }: VariantOption, label: string): { readonly run?: CodeRun } {
  const { file, name } = pair.component;
  if (pair.platform !== 'web' || !isScript(file)) return {};
  return { run: { sourceId: pair.sourceId, request: { file, name, props: selection, state, label } } };
}

/** Figma can only export what is in the file, so not a mode with unsaved edits. */
function exportOf({ pair }: Column, { variant, state }: VariantOption, edits: Edits): { readonly figmaPicture?: FigmaPictureRequest } {
  const mode = targetModeKey(pair.target);
  if (Object.values(edits).some((e) => targetModeKey(e.target) === mode)) return {};
  const wanted = Object.keys(variant).some(isStateProp) ? variant : { ...variant, State: state };
  return { figmaPicture: { figma: pair.figma, variant: wanted, target: modeTargetOf(pair.target) } };
}

/** The properties of one variant, without anything to draw. `variants` is what variantOptions gives, the default first. */
export function compareVariant(input: ViewInput, variants: readonly VariantOption[], variant: VariantOption): { readonly columns: readonly Column[]; readonly rows: readonly VariableRow[] } {
  const columns = input.columns.map((c) => columnOf(c, variant, variants[0], input));
  const problems = columns.map((c) => sharedProblem(c, columns));
  const rows = rowIds(columns).map((id): VariableRow => {
    const { slot, problem } = slotOf(id, columns, variant, variants[0], input);
    return {
      key: `${id.field}|${id.state}`, ...id, label: rowLabel(id.field, id.state), slot, ...(problem ? { problem } : {}),
      cells: columns.map((c, i) => cellOf(id, slot, c, input, problems[i])),
    };
  });
  return { columns, rows };
}

function viewOf(input: ViewInput, variants: readonly VariantOption[], variant: VariantOption): VariablesView {
  const { columns, rows } = compareVariant(input, variants, variant);
  const cells = rows.flatMap((r) => r.cells);
  const count = (list: readonly VariableCell[], status: VariableCell['status']): number => list.filter((c) => c.status === status).length;
  return {
    variant, variants, rows,
    columns: columns.map((c, i): ModeColumn => ({
      id: c.pair.id, target: c.pair.target, modeName: columnName(c.pair), modeText: modeText(c.pair), sourceLabel: c.pair.sourceLabel,
      fileName: fileBaseName(c.pair.component.file), differs: count(rows.map((r) => r.cells[i]), 'differs'), missingVariant: c.missing,
      ...previews(c, i, rows, variant, input),
      ...runOf(c, variant, input.name),
      ...exportOf(c, variant, input.edits),
    })),
    counts: { changed: Object.keys(input.edits).length, differs: count(cells, 'differs'), matches: count(cells, 'match') },
  };
}

export function buildView(input: ViewInput): VariablesView | undefined {
  const [first] = input.columns;
  if (!first) return undefined;
  const variants = variantOptions(first.spec);
  return viewOf(input, variants, variants.find((v) => v.id === input.variantId) ?? variants[0]);
}

/** Every variant and state. */
export function buildViews(input: ViewInput): VariablesView[] {
  const variants = input.columns.length > 0 ? variantOptions(input.columns[0].spec) : [];
  return variants.map((v) => viewOf(input, variants, v));
}
