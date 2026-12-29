// The variables of a component: what Figma uses, what the code needs and Figma lacks, and what no code has (pure).
import { findCollection, findVariable, rawValue } from '../../../core/variables/resolve';
import type { VariableCatalog } from '../../../shared/spec';
import { queryFor } from './edits';
import { exactVariable } from './picker';
import { compareVariant, rowLabel } from './rows';
import type { Column, ColumnInput, ViewInput } from './rows';
import type { Inventory, InventoryItem, InventoryValue, VariableCell, VariableRow, VariantOption } from './types';
import { resolveTargetOf, shownRaw } from './values';
import { perVariant, variantOptions } from './variants';

/** One property of one variant, with the variable its layer uses. */
interface Use {
  readonly key: string;
  readonly name: string;
  readonly collection?: string;
  readonly label: string;
  readonly variant: VariantOption;
  readonly bound: boolean;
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
  return { status: cell.status, ...(cell.shown ? { shown: cell.shown } : {}), ...(code ? { code } : {}) };
}

function usesOf(input: ViewInput, variants: readonly VariantOption[], variant: VariantOption, suggest: Suggest): Use[] {
  const { catalog } = input;
  const { columns, rows } = compareVariant(input, variants, variant);
  return rows.map((row): Use => {
    const key = `${row.field}|${row.state}`;
    const id = columns.map((c) => c.figma.get(key)?.variable).find((v) => v !== undefined)?.id;
    const variable = id === undefined ? undefined : findVariable(catalog, id);
    const collection = variable && findCollection(catalog, variable.collectionId)?.name;
    const suggestion = id === undefined ? suggest(row, columns) : undefined;
    return {
      key: id ?? row.slot.key, name: variable?.name ?? row.slot.name, ...(collection ? { collection } : {}), label: row.label, variant, bound: id !== undefined,
      values: row.cells.map((cell, i) => valueOf(cell, columns[i].code.get(key)?.tokenRef)),
      ...(suggestion ? { suggestion } : {}),
      ...(id === undefined && row.slot.kind === 'existing' ? { note: 'The variable exists, but no layer uses it.' } : {}),
    };
  });
}

/** Uses of the same variable are one entry; a folder differs when it differs in any of them. */
function merged(uses: readonly Use[]): InventoryItem[] {
  const groups = new Map<string, Use[]>();
  uses.forEach((use) => { groups.set(use.key, [...(groups.get(use.key) ?? []), use]); });
  return [...groups].map(([key, [first, ...rest]]): InventoryItem => {
    const all = [first, ...rest];
    // The use that says most: one that differs, else one the code has.
    const valueAt = (i: number): InventoryValue => all.find((u) => u.values[i].status === 'differs')?.values[i] ?? all.find((u) => u.values[i].status === 'match')?.values[i] ?? first.values[i];
    return {
      key, name: first.name, uses: [...new Set(all.map((u) => u.label))], variants: [...new Set(all.map((u) => u.variant.label))], values: first.values.map((_, i) => valueAt(i)),
      ...(first.collection ? { collection: first.collection } : {}), ...(first.suggestion ? { suggestion: first.suggestion } : {}), ...(first.note ? { note: first.note } : {}),
    };
  });
}

/** Values without a variable that are needed by several variants get one line per property. */
function byProperty(uses: readonly Use[]): Use[] {
  const same = (u: Use): string => JSON.stringify([u.label, u.values.map((v) => v.code?.text)]);
  const first = new Map([...uses].reverse().map((u) => [same(u), u.key]));
  return uses.map((u) => ({ ...u, key: first.get(same(u)) ?? u.key }));
}

function unusedByCode(id: string, columns: readonly ColumnInput[], catalog: VariableCatalog): InventoryItem {
  const variable = findVariable(catalog, id);
  const props = columns[0].spec.props.filter((p) => p.variable?.id === id);
  const field = props[0]?.field;
  const collection = variable && findCollection(catalog, variable.collectionId)?.name;
  return {
    key: id, name: variable?.name ?? 'A variable of a library that was not read', ...(collection ? { collection } : {}),
    uses: props.length > 0 ? [...new Set(props.map((p) => rowLabel(p.field, p.state)))] : ['Another layer'], variants: [],
    values: columns.map(({ pair }): InventoryValue => {
      const raw = variable && rawValue(catalog, variable, resolveTargetOf(pair.target)).value;
      return raw && variable ? { status: 'no-code', shown: shownRaw(catalog, raw, field ?? 'background', pair.target, variable) } : NO_VALUE;
    }),
  };
}

/** Reads every variant and state, as the variables are in Figma now: unsaved edits are left out. */
export function inventoryOf(current: Omit<ViewInput, 'edits'>): Inventory {
  const input: ViewInput = { ...current, edits: {} };
  const { columns, catalog } = input;
  if (columns.length === 0) return { variants: 0, used: [], missing: [], notInCode: [] };
  const variants = variantOptions(columns[0].spec);
  // The rows of a variant already cover its states.
  const compared = perVariant(variants, (v) => v);
  const suggest = suggester(catalog);
  const uses = compared.flatMap((v) => usesOf(input, variants, v, suggest));
  const used = merged(uses.filter((u) => u.bound));
  const covered = new Set(used.map((i) => i.key));
  const bound = [...new Set(columns.flatMap((c) => c.spec.boundVariableIds ?? c.spec.props.flatMap((p) => (p.variable ? [p.variable.id] : []))))];
  return {
    variants: compared.length,
    used,
    missing: merged(byProperty(uses.filter((u) => !u.bound))),
    notInCode: bound.filter((id) => !covered.has(id)).map((id) => unusedByCode(id, columns, catalog)),
  };
}
