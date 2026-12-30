// New variables need a value in every mode of their collection. What the modes get that were not edited (pure).
import { findCollection } from '../../../core/variables/resolve';
import type { CompareTarget, VariableCatalog, VariableValue } from '../../../shared/spec';
import { isGuess } from './drawing';
import { exactVariable } from './picker';
import { columnOf, compares, writerOf } from './rows';
import type { Column, ViewInput } from './rows';
import type { FilledValue, VariableEdit, VariantOption } from './types';
import { codeToVariable, shownRaw, slotType, storedAs } from './values';
import { variantKeyOf, variantOptions } from './variants';

/** What the code of a mode has for the property of an edit: 'own' in the edited variant, 'code' in the default one. */
export type CodeFill = (edit: VariableEdit, modeId: string) => { readonly write: VariableValue; readonly source: 'own' | 'code' } | undefined;

export const modeIdOf = (t: CompareTarget): string => t.newMode?.tempId ?? t.brandModeId;
/** An override in an extended collection leaves the mode of the parent collection as it is. */
const writesTo = ({ target }: VariableEdit, modeId: string): boolean => !target.extensionCollectionId && modeIdOf(target) === modeId;

/** The code value of one column, as the variable of the edit would store it. */
function codeIn(column: Column | undefined, { field, state, slot }: VariableEdit, catalog: VariableCatalog): VariableValue | undefined {
  const key = `${field}|${state}`;
  const prop = column && compares(column, key, true) ? column.code.get(key) : undefined;
  const type = slotType(slot, catalog);
  if (!column || !prop?.value || isGuess(prop) || !type) return undefined;
  const value = storedAs(catalog, slot, codeToVariable(prop.value, field), field);
  const exact = value && exactVariable(catalog, { field, type, target: column.pair.target, code: value });
  return exact ? { type: 'alias', id: exact.id } : value;
}

export function defaultCodeOf(input: Omit<ViewInput, 'edits'>): CodeFill {
  if (input.columns.length === 0) return () => undefined;
  const variants = variantOptions(input.columns[0].spec);
  const [first] = variants;
  const columnsOf = (option: VariantOption): readonly Column[] => input.columns.filter((c) => !c.pair.target.extensionCollectionId).map((c) => columnOf(c, option, first, { ...input, edits: {} }));
  const known = new Map<string, readonly Column[]>();
  const columnsFor = (option: VariantOption): readonly Column[] => {
    const key = variantKeyOf(option);
    const columns = known.get(key) ?? columnsOf(option);
    known.set(key, columns);
    return columns;
  };
  const valueFor = (option: VariantOption | undefined, edit: VariableEdit, modeId: string): VariableValue | undefined =>
    option && codeIn(writerOf(columnsFor(option).filter((c) => modeIdOf(c.pair.target) === modeId)), edit, input.catalog);
  return (edit, modeId) => {
    const own = valueFor(variants.find((v) => variantKeyOf(v) === edit.variantKey), edit, modeId);
    const write = own ?? valueFor(first, edit, modeId);
    return write && { write, source: own ? 'own' : 'code' };
  };
}

interface Mode {
  readonly id: string;
  readonly name: string;
}

/** The modes of the collection, and those the same edits make. */
export function modesFor({ target }: VariableEdit, edits: readonly VariableEdit[], catalog: VariableCatalog): Mode[] {
  const added = edits.flatMap(({ target: { newMode } }) => (newMode ? [[newMode.tempId, { id: newMode.tempId, name: newMode.name }] as const] : []));
  return [...(findCollection(catalog, target.brandCollectionId)?.modes ?? []).map(({ id, name }) => ({ id, name })), ...new Map(added).values()];
}

/** One edit per new variable: the first one that was made. */
export const newVariables = (edits: readonly VariableEdit[]): VariableEdit[] =>
  edits.filter((e, i) => e.slot.kind === 'new' && edits.findIndex((x) => x.slot.key === e.slot.key) === i);

/** What the layer shows now, else the code of the edited variant in that mode, else that of the default variant, else the edited value. */
export function fillsOf(edits: readonly VariableEdit[], catalog: VariableCatalog, codeFor: CodeFill = () => undefined): FilledValue[] {
  return newVariables(edits).flatMap((e) => {
    const { slot } = e;
    if (slot.kind !== 'new') return [];
    const own = edits.filter((x) => x.slot.key === slot.key);
    const parent = findCollection(catalog, e.target.brandCollectionId)?.name;
    return modesFor(e, edits, catalog).filter((m) => !own.some((x) => writesTo(x, m.id))).map((mode): FilledValue => {
      const overridden = own.find((x) => modeIdOf(x.target) === mode.id);
      const { write, source }: Pick<FilledValue, 'write' | 'source'> = slot.seed ? { write: slot.seed, source: 'layer' } : codeFor(e, mode.id) ?? { write: (overridden ?? e).write, source: 'edit' };
      const { newMode: _new, extensionCollectionId: _extension, ...target } = e.target;
      return {
        slotKey: slot.key, name: slot.name, modeId: mode.id, modeName: overridden && parent ? `${mode.name} in ${parent}` : mode.name, write, source,
        value: shownRaw(catalog, write, e.field, { ...target, brandModeId: mode.id, brandModeName: mode.name }),
      };
    });
  });
}

/** What the change set writes into a mode of a new variable: the layer's own value first, then the edit, then what was listed. */
export function newValueIn(edits: readonly VariableEdit[], fills: readonly FilledValue[]) {
  return (edit: VariableEdit, modeId: string): VariableValue => {
    const { slot } = edit;
    return (slot.kind === 'new' ? slot.seed : undefined)
      ?? edits.find((x) => x.slot.key === slot.key && writesTo(x, modeId))?.write
      ?? fills.find((f) => f.slotKey === slot.key && f.modeId === modeId)?.write ?? edit.write;
  };
}
