// What can be done with the values on the Variables screen.
import type { VariableCatalog } from '../../../shared/spec';
import { valueOf } from '../loadable';
import { editValue, editVariable, queryFor, withoutEdit } from './edits';
import { matchVariant } from './match';
import { withPending } from './pending';
import type { Edits } from './pending';
import { pickerList } from './picker';
import type { LastStep, PickerList, VariablesApi } from './types';
import type { OpenView } from './useOpenView';
import { parseCustom, slotType, storedAs } from './values';

const NO_EDITS: Edits = {};
const NO_OPTIONS: PickerList = { closest: [], all: [] };

export type EditActions = Pick<VariablesApi, 'options' | 'pickVariable' | 'setCustom' | 'resetValue' | 'matchAll' | 'discard'>;

export function editActions({ open, view, edits }: Pick<OpenView, 'open' | 'view' | 'edits'>, catalog: VariableCatalog | undefined, setEdits: (next: Edits, step?: LastStep) => void): EditActions {
  const current = valueOf(view);
  return {
    options: (row, cell) => {
      const column = current?.columns.find((c) => c.id === cell.columnId);
      const query = catalog && column ? queryFor(row, cell, column, catalog) : undefined;
      return catalog && column && query ? pickerList(withPending(catalog, edits, column.target), query) : NO_OPTIONS;
    },
    pickVariable: (row, cell, id) => { if (current && catalog) setEdits(editVariable(edits, current, row, cell, id, catalog)); },
    setCustom: (row, cell, text) => {
      if (!catalog || !current) return false;
      const typed = parseCustom(text, row.field, slotType(row.slot, catalog));
      const value = typed && storedAs(catalog, row.slot, typed, row.field);
      if (!value) return false;
      setEdits(editValue(edits, current, row, cell, value));
      return true;
    },
    resetValue: (cell) => setEdits(withoutEdit(edits, cell.key)),
    matchAll: () => {
      if (!current || !open) return;
      const next = matchVariant({ ...open, edits }, current.variant.id);
      const count = Object.entries(next).filter(([key, e]) => edits[key] !== e).length;
      if (count > 0) setEdits(next, { kind: 'matched', count });
    },
    discard: () => {
      const count = Object.keys(edits).length;
      if (count > 0) setEdits(NO_EDITS, { kind: 'discarded', count });
    },
  };
}
