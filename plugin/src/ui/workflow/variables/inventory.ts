// The variables of a component: what Figma uses, what the code needs and Figma lacks, and what no code has (pure).
import { findCollection, findVariable, rawValue } from '../../../core/variables/resolve';
import type { VariableCatalog } from '../../../shared/spec';
import { queryFor } from './edits';
import { exactVariable } from './picker';
import { compareAll } from './coverage';
import type { ComparedVariant } from './coverage';
import { rowLabel } from './rows';
import type { Column, ColumnInput, ViewInput } from './rows';
import type { Inventory, InventoryItem, InventoryValue, VariableCell, VariableRow, VariantOption } from './types';
import { resolveTargetOf, shownRaw } from './values';
import { variantName } from './variants';
import { variantsText } from './variantsText';

/** One property of one variant, with the variable its layer uses. */
interface Use {
  readonly key: string;
  readonly name: string;
  readonly collection?: string;
  readonly label: string;
  readonly variant: VariantOption;
  readonly bound: boolean;
  /** Some folder has a value for it. */
  readonly coded: boolean;
  /** The variable is made with the update, or exists without a layer. */
  readonly existing: boolean;
  readonly values: readonly InventoryValue[];
  readonly suggestion?: string;
  readonly note?: string;
}

const NO_VALUE: InventoryValue = { status: 'no-code' };

type Suggest = (row: VariableRow, columns: readonly Column[]) => string | undefined;

/** A library variable that already has exactly the value of the code. Variants often need the same one, so it is looked up once. */
function suggester(catalog: VariableCatalog): Suggest {
  const known = new Map<string, string | undefined>();
  return (row, columns) => {
    const index = row.cells.findIndex((c) => c.wanted !== undefined);
    const query = index === -1 ? undefined : queryFor(row, row.cells[index], columns[index].pair, catalog);
    if (!query) return undefined;
    const key = JSON.stringify(query);
    if (!known.has(key)) known.set(key, exactVariable(catalog, query)?.name);
    return known.get(key);
  };
}

function valueOf(cell: VariableCell, token: string | undefined): InventoryValue {
  const code = cell.code && { text: cell.code.text, ...(cell.code.swatch ? { swatch: cell.code.swatch } : {}), ...(token ? { token } : {}) };
  return { status: cell.status, ...(cell.shown ? { shown: cell.shown } : {}), ...(code ? { code } : {}), ...(cell.edited ? { edited: true } : {}), ...(cell.noVariant ? { noVariant: true } : {}) };
}

function usesOf({ columns, rows, variant }: ComparedVariant, catalog: VariableCatalog, suggest: Suggest): Use[] {
  // Without a value in any code (a variant no folder has) it is neither compared nor missing, but it can be changed by hand.
  return rows.filter((r) => r.cells.some((c) => c.code || c.edited)).map((row): Use => {
    const key = `${row.field}|${row.state}`;
    const id = columns.map((c) => c.figma.get(key)?.variable).find((v) => v !== undefined)?.id;
    const variable = id === undefined ? undefined : findVariable(catalog, id);
    const collection = variable && findCollection(catalog, variable.collectionId)?.name;
    const suggestion = id === undefined ? suggest(row, columns) : undefined;
    return {
      key: id ?? row.slot.key, name: variable?.name ?? row.slot.name, ...(collection ? { collection } : {}), label: row.label, variant,
      bound: id !== undefined, coded: row.cells.some((c) => c.code), existing: row.slot.kind === 'existing',
      values: row.cells.map((cell, i) => valueOf(cell, columns[i].code.get(key)?.tokenRef)),
      ...(suggestion ? { suggestion } : {}),
      ...(id === undefined && row.slot.kind === 'existing' ? { note: 'The variable exists, but no layer uses it.' } : {}),
    };
  });
}

/** To go after "in". */
const namesOf = (uses: readonly Use[], total: number): string => variantsText([...new Set(uses.map((u) => variantName(u.variant) || u.variant.label))], total).replace(/^In /, '');

/** The variants that still need a value while others have one: the value of the code would look like that of a changed one. */
function leftIn(uses: readonly Use[], i: number): Pick<InventoryValue, 'left'> {
  const open = uses.filter((u) => u.values[i].status === 'differs' && !u.values[i].edited);
  if (open.length === 0) return {};
  return { left: `${open.every((u) => !u.values[i].shown) ? 'Not set in' : 'Still differs in'} ${namesOf(open, uses.length)}` };
}

/** One folder: the use that says most, which is one that differs, else a changed one, else one the code has. */
function mergedValue(uses: readonly Use[], i: number): InventoryValue {
  const at = (ok: (v: InventoryValue) => boolean): InventoryValue | undefined => uses.find((u) => ok(u.values[i]))?.values[i];
  const main = at((v) => v.status === 'differs') ?? at((v) => v.edited === true) ?? at((v) => v.status === 'match') ?? uses[0].values[i];
  const changed = uses.filter((u) => u.values[i].edited);
  if (main.edited || changed.length === 0) return main;
  const { shown } = changed[0].values[i];
  return { ...main, ...(shown ? { shown } : {}), edited: true, changedIn: namesOf(changed, uses.length), ...leftIn(uses, i) };
}

/** Uses of the same variable are one entry; a folder differs when it differs in any of them. */
function merged(uses: readonly Use[]): InventoryItem[] {
  const groups = new Map<string, Use[]>();
  uses.forEach((use) => { groups.set(use.key, [...(groups.get(use.key) ?? []), use]); });
  return [...groups].map(([key, [first, ...rest]]): InventoryItem => {
    const all = [first, ...rest];
    const cells = all.flatMap((u) => u.values);
    const settled = !first.bound && cells.every((v) => v.status !== 'differs') && (all.every((u) => u.existing) || cells.some((v) => v.edited));
    return {
      key, name: first.name, uses: [...new Set(all.map((u) => u.label))], variants: [...new Set(all.map((u) => u.variant.label))], values: first.values.map((_, i) => mergedValue(all, i)),
      ...(first.collection ? { collection: first.collection } : {}), ...(first.suggestion ? { suggestion: first.suggestion } : {}), ...(first.note ? { note: first.note } : {}),
      ...(settled ? { settled } : {}),
    };
  });
}

interface PropertyGroup {
  readonly key: string;
  /** What each folder needs; undefined while only variants it does not have were seen. */
  readonly wanted: readonly (string | undefined)[];
}

const wantedOf = ({ code, noVariant }: InventoryValue): string | undefined => (noVariant ? undefined : code?.text ?? '');

/** Values without a variable that are needed by several variants get one line per property. A folder without the variant does not decide. */
function byProperty(uses: readonly Use[]): Use[] {
  const start = { groups: new Map<string, readonly PropertyGroup[]>(), out: [] as readonly Use[] };
  return [...uses.reduce((acc, use) => {
    const wanted = use.values.map(wantedOf);
    const known = acc.groups.get(use.label) ?? [];
    const fit = known.find((g) => g.wanted.every((w, i) => w === undefined || wanted[i] === undefined || w === wanted[i]));
    const group: PropertyGroup = { key: fit?.key ?? use.key, wanted: wanted.map((w, i) => w ?? fit?.wanted[i]) };
    return { groups: new Map([...acc.groups, [use.label, [...known.filter((g) => g !== fit), group]]]), out: [...acc.out, { ...use, key: group.key }] };
  }, start).out];
}

/** `changed`: uses of it that were changed by hand. `pending`: the catalog with the edits, by column. */
function unusedByCode(id: string, columns: readonly ColumnInput[], catalog: VariableCatalog, changed: readonly Use[], pending: readonly VariableCatalog[]): InventoryItem {
  const variable = findVariable(catalog, id);
  const props = columns[0].spec.props.filter((p) => p.variable?.id === id);
  const field = props[0]?.field;
  const collection = variable && findCollection(catalog, variable.collectionId)?.name;
  return {
    key: id, name: variable?.name ?? 'A variable of a library that was not read', ...(collection ? { collection } : {}),
    uses: props.length > 0 ? [...new Set(props.map((p) => rowLabel(p.field, p.state)))] : ['Another layer'], variants: [],
    values: columns.map(({ pair }, i): InventoryValue => {
      const edited = changed.find((u) => u.values[i].edited)?.values[i];
      if (edited) return edited;
      const now = pending[i] ?? catalog;
      const raw = variable && rawValue(now, variable, resolveTargetOf(pair.target)).value;
      return raw && variable ? { status: 'no-code', shown: shownRaw(now, raw, field ?? 'background', pair.target, variable) } : NO_VALUE;
    }),
  };
}

/** `compared`: every variant, as compareAll gives them. Edited values are shown with their edits. */
export function inventoryFrom(compared: readonly ComparedVariant[], { columns, catalog }: Pick<ViewInput, 'columns' | 'catalog'>): Inventory {
  if (columns.length === 0) return { variants: 0, used: [], missing: [], notInCode: [] };
  const suggest = suggester(catalog);
  const uses = compared.flatMap((v) => usesOf(v, catalog, suggest));
  const covered = new Set(uses.filter((u) => u.bound && u.coded).map((u) => u.key));
  const pending = compared[0]?.columns.map((c) => c.pending) ?? [];
  const bound = [...new Set(columns.flatMap((c) => c.spec.boundVariableIds ?? c.spec.props.flatMap((p) => (p.variable ? [p.variable.id] : []))))];
  return {
    variants: compared.length,
    used: merged(uses.filter((u) => u.bound && covered.has(u.key))),
    missing: merged(byProperty(uses.filter((u) => !u.bound))),
    notInCode: bound.filter((id) => !covered.has(id)).map((id) => unusedByCode(id, columns, catalog, uses.filter((u) => u.key === id), pending)),
  };
}

/** Reads every variant and state, as the variables are in Figma now: unsaved edits are left out. */
export const inventoryOf = (current: Omit<ViewInput, 'edits'>): Inventory => inventoryFrom(compareAll({ ...current, edits: {} }), current);
