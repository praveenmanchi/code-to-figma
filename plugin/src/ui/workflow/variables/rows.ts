// The comparison of one Figma variant with the code of every mode, edits applied (pure).
import { diffLabel, fieldRank, stateRank } from '../../../core/compare/labels';
import { selectCodeProps, selectFigmaProps } from '../../../core/compare/select';
import { expectedType, fieldSlug, formatValue, scopesForField } from '../../../core/recommend/fields';
import { isNamed, newVariableName, uniqueName } from '../../../core/recommend/naming';
import { brandWriteProblem, undoPaintOpacity } from '../../../core/recommend/writable';
import { findCollection, findVariable, rawValue } from '../../../core/variables/resolve';
import type { ComponentPair, FigmaComponentSpec, FigmaSpecProp, SpecField, SpecProp, SpecState, SpecValue, VariableCatalog, VariantMapping, VariantSelection } from '../../../shared/spec';
import type { DiscoveredComponent } from '../../../shared/types';
import { isStateProp } from '../../../core/figma/stateValues';
import { variantMapOf } from '../../../core/match/pair';
import { codeVariantProps } from '../../../core/match/variants';
import { isScript } from '../../../core/webrender/resolve';
import { fileBaseName } from '../selectors';
import { modeTargetOf, targetModeKey, targetModeName } from '../target';
import { cellId, editKey, withPending } from './pending';
import type { Edits } from './pending';
import { isGuess, previews } from './drawing';
import { layerValue, ownValue } from './layerValue';
import type {
  CodeRun, OtherNames, FigmaPictureRequest, ModeColumn, ShownValue, VariableCell, VariableRow, VariableSlot, VariablesView, VariantOption,
} from './types';
import { codeToVariable, editText, resolveTargetOf, sameAsCode, shownRaw, storedAs } from './values';
import { codeVariantFor, variantKeyOf, variantOptions } from './variants';
import type { CodeVariant } from './variants';
import { missingShort } from './missingText';

export interface ColumnInput {
  readonly pair: ComponentPair;
  readonly spec: FigmaComponentSpec;
  readonly component?: DiscoveredComponent;
  /** The catalog with the edits of its mode, when it is known already. */
  readonly pending?: VariableCatalog;
}

export interface ViewInput {
  readonly name: string;
  readonly columns: readonly ColumnInput[];
  readonly catalog: VariableCatalog;
  readonly edits: Edits;
  readonly variantId?: string;
}

/** The properties (field|state) that can be compared although the code lacks the variant. */
export interface Limits {
  /** Through a variable that a variant the code does have uses too. */
  readonly shared: ReadonlySet<string>;
  /** The code sets them for all its variants alike. */
  readonly free: ReadonlySet<string>;
}

/** A column with the properties of the chosen variant. */
export interface Column extends ColumnInput {
  readonly figma: ReadonlyMap<string, FigmaSpecProp>;
  readonly code: ReadonlyMap<string, SpecProp>;
  readonly missing: readonly string[];
  readonly otherNames: readonly OtherNames[];
  /** Only when the code lacks the variant: what can be compared all the same. */
  readonly limits?: Limits;
  /** The code variant that is compared. */
  readonly selection: VariantSelection;
  /** The catalog with the edits of this mode. */
  readonly pending: VariableCatalog;
}

const LABELS: Partial<Record<SpecField, string>> = { 'padding-x': 'Side padding', 'padding-y': 'Top and bottom padding' };

export function rowLabel(field: SpecField, state: SpecState): string {
  return state === 'default' ? LABELS[field] ?? diffLabel(field, state) : diffLabel(field, state);
}

/**
 * What is known not to depend on the variant the code lacks: the Figma layer uses the same variable as in the variant the
 * code does have, and the code value is the same one. Such a variable has one value, so it is right or wrong for both.
 * Anything else may be meant to look different (that is what a variant is for), so there is nothing to compare it with.
 */
function sharedProps(figma: Column['figma'], code: Column['code'], figmaBase: Column['figma'], codeBase: Column['code']): ReadonlySet<string> {
  return new Set([...figma].flatMap(([key, prop]) => {
    const base = figmaBase.get(key);
    const same = prop.variable !== undefined && prop.variable.id === base?.variable?.id && prop.paintOpacity === base.paintOpacity;
    return same && code.get(key) === codeBase.get(key) ? [key] : [];
  }));
}

/** Whether the code of a column says something about a property of this variant. `isNew`: it has no variable of its own. */
export const compares = ({ limits }: Pick<Column, 'limits'>, key: string, isNew = false): boolean =>
  limits === undefined || limits.free.has(key) || (!isNew && limits.shared.has(key));

/** Only stored once the component was opened, but a report covers all of them. */
export const variantMapFor = ({ pair, component, spec }: Pick<ColumnInput, 'pair' | 'component' | 'spec'>): readonly VariantMapping[] =>
  (pair.variantMap.length > 0 ? pair.variantMap : variantMapOf(component, spec));

/**
 * What the code sets without looking at some of its properties. Undefined when nothing it sets is known to depend on one
 * of them: then the scan may have missed how they are used, so it says nothing.
 */
function independentOf(names: readonly string[], props: readonly SpecProp[], code: Column['code']): ReadonlySet<string> | undefined {
  const uses = (name: string) => (p: SpecProp): boolean => Object.keys(p.variant ?? {}).some((k) => k.toLowerCase() === name.toLowerCase());
  if (names.length === 0 || !names.every((n) => props.some(uses(n)))) return undefined;
  const depends = new Set(props.filter((p) => names.some((n) => uses(n)(p))).map((p) => `${p.field}|${p.state}`));
  return new Set([...code.keys()].filter((key) => !depends.has(key)));
}

function limitsOf(variant: CodeVariant, figmaVariant: VariantSelection, defaults: VariantSelection, props: readonly SpecProp[], code: Column['code'], sharedWith: (near: VariantSelection) => ReadonlySet<string>): Limits {
  const shared = sharedWith(variant.nearest);
  const free = independentOf(variant.unmatched, props, code);
  if (!free) return { shared, free: new Set() };
  if (variant.unknown.length === 0) return { shared, free };
  // The rest of the variant is not in the code at all, so only a variable that is shared across it can be compared.
  const across = sharedWith({ ...figmaVariant, ...Object.fromEntries(variant.unknown.flatMap((p) => (defaults[p] === undefined ? [] : [[p, defaults[p]]]))) });
  return { shared: new Set([...shared, ...[...free].filter((key) => across.has(key))]), free: new Set() };
}

export function columnOf(input: ColumnInput, option: VariantOption, defaults: VariantOption, { catalog, edits }: ViewInput): Column {
  const { component, pair, spec } = input;
  const props = component ? codeVariantProps(component) : [];
  const map = variantMapFor(input);
  const variant = codeVariantFor(option.variant, map, props, defaults.variant);
  const codeProps = component?.spec?.props ?? [];
  const figma = selectFigmaProps(spec.props, option.variant);
  const code = selectCodeProps(codeProps, variant.selection);
  const sharedWith = (near: VariantSelection): ReadonlySet<string> => sharedProps(figma, code, selectFigmaProps(spec.props, near), selectCodeProps(codeProps, codeVariantFor(near, map, props, defaults.variant).selection));
  return {
    ...input, figma, code,
    missing: variant.missing,
    otherNames: variant.otherNames,
    ...(variant.missing.length > 0 ? { limits: limitsOf(variant, option.variant, defaults.variant, codeProps, code, sharedWith) } : {}),
    selection: variant.selection,
    pending: input.pending ?? withPending(catalog, edits, pair.target),
  };
}

interface RowId {
  readonly field: SpecField;
  readonly state: SpecState;
}

/**
 * Every property some code sets to a known value. Figma-only properties have nothing to be compared with. For a variant the
 * code lacks, its default still tells which layers can be edited by hand, but not which ones are needed.
 */
function rowIds(columns: readonly Column[]): RowId[] {
  const rowFor = (c: Column, key: string): boolean => compares(c, key) || c.figma.has(key);
  const found = columns.flatMap((c) => [...c.code.values()].filter((p) => p.value !== undefined && !isGuess(p) && rowFor(c, `${p.field}|${p.state}`)).map((p) => [`${p.field}|${p.state}`, { field: p.field, state: p.state }] as const));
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

function noteOf(cell: Omit<VariableCell, 'note' | 'key' | 'columnId'>, isNew: boolean, field: SpecField, { missing, otherNames, pair }: Column): string {
  const { code, shown, before, edited, status, noVariant } = cell;
  if (noVariant) return missingShort(missing, otherNames, `${pair.sourceLabel} code`);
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

/** In the units of a variable, so that 1rem reads 16 like the value it is compared with. */
const codeText = (value: SpecValue, field: SpecField): string => formatValue(codeToVariable(value, field));

function cellOf(id: RowId, slot: VariableSlot, column: Column, input: ViewInput, problem: string | undefined): VariableCell {
  const propKey = `${id.field}|${id.state}`;
  const prop = column.figma.get(propKey);
  const noVariant = !compares(column, propKey, slot.kind === 'new');
  const codeValue = noVariant ? undefined : column.code.get(propKey)?.value;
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
    ...(noVariant ? { noVariant } : {}),
    status: codeValue === undefined ? 'no-code' as const : matches ? 'match' as const : 'differs' as const,
  };
  return { ...cell, key, columnId: column.pair.id, ...(problem ? { problem } : {}), note: noteOf(cell, slot.kind === 'new', id.field, column) };
}

/** Code without a mode goes by the name of its folder. */
export const columnName = ({ modeless, sourceLabel, target }: ComponentPair): string => (modeless ? sourceLabel : targetModeName(target));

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

/** What differs, by what has to change: a variable that several properties or variants share is one value. */
export const differingCells = (cells: readonly VariableCell[]): ReadonlySet<string> => new Set(cells.filter((c) => c.status === 'differs').map(cellId));

function viewOf(input: ViewInput, variants: readonly VariantOption[], variant: VariantOption): VariablesView {
  const { columns, rows } = compareVariant(input, variants, variant);
  const cells = rows.flatMap((r) => r.cells);
  const differs = differingCells(cells);
  const matches = new Set(cells.filter((c) => c.status === 'match' && !differs.has(cellId(c))).map(cellId));
  return {
    variant, variants, rows,
    columns: columns.map((c, i): ModeColumn => ({
      id: c.pair.id, target: c.pair.target, modeName: columnName(c.pair), modeText: modeText(c.pair), sourceLabel: c.pair.sourceLabel,
      fileName: fileBaseName(c.pair.component.file), differs: differingCells(rows.map((r) => r.cells[i])).size, missingVariant: c.missing, otherNames: c.otherNames,
      ...previews(c, i, rows, variant, input),
      ...runOf(c, variant, input.name),
      ...exportOf(c, variant, input.edits),
    })),
    counts: { changed: Object.keys(input.edits).length, differs: differs.size, matches: matches.size },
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
