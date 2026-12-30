// Unsaved edits: what they belong to, and the catalog as it will be once they are written (pure).
import { srgbToDocument } from '../../../core/figma/colorProfile';
import { toVariableScale } from '../../../core/recommend/writable';
import { extensionModeFor, findVariable } from '../../../core/variables/resolve';
import type { CompareTarget, VariableCatalog, VariableInfo, VariableValue } from '../../../shared/spec';
import type { AppState } from '../../state/reducer';
import { targetModeKey } from '../target';
import type { VariableCell, VariableEdit } from './types';

export type Edits = Readonly<Record<string, VariableEdit>>;

export const editKey = (slotKey: string, modeKey: string): string => `${slotKey}@${modeKey}`;

/** One cell of the table: several folders can read the same variable in the same mode. */
export const cellId = ({ key, columnId }: Pick<VariableCell, 'key' | 'columnId'>): string => `${key} ${columnId}`;

/**
 * Edits belong to one component compared with one Figma component of one file. Choosing another one hides them,
 * going back (or Cancel in Settings) shows them again.
 */
export function editsKeyOf(state: Pick<AppState, 'connection' | 'variablesFileKey'>, mappingId: string, figmaKey: string | undefined): string {
  return [state.connection === 'rest' ? `rest:${state.variablesFileKey ?? ''}` : 'open file', mappingId, figmaKey ?? ''].join('|');
}

/** A written value on the scale the catalog stores it. */
function stored(catalog: VariableCatalog, edit: VariableEdit, variable: VariableInfo): VariableValue {
  const { write } = edit;
  if (write.type === 'color') return { type: 'color', ...srgbToDocument({ r: write.r, g: write.g, b: write.b, a: write.a }, catalog.colorProfile) };
  return toVariableScale(write, edit.field, variable);
}

/** The catalog as `target` will read it once the edits of its mode are written. New variables are not in it: nothing can point at them yet. */
export function withPending(catalog: VariableCatalog, edits: Edits, target: CompareTarget): VariableCatalog {
  const mode = targetModeKey(target);
  const values = new Map(Object.values(edits).flatMap((e) => {
    if (e.slot.kind !== 'existing' || targetModeKey(e.target) !== mode) return [];
    const variable = findVariable(catalog, e.slot.variableId);
    return variable ? [[variable.id, stored(catalog, e, variable)] as const] : [];
  }));
  if (values.size === 0) return catalog;
  const extension = target.extensionCollectionId;
  if (extension) {
    const modeId = extensionModeFor(catalog, extension, target.brandModeId);
    if (!modeId) return catalog;
    const own = catalog.overrides[extension] ?? {};
    const changed = Object.fromEntries([...values].map(([id, value]) => [id, { ...own[id], [modeId]: value }]));
    return { ...catalog, overrides: { ...catalog.overrides, [extension]: { ...own, ...changed } } };
  }
  return {
    ...catalog,
    variables: catalog.variables.map((v) => {
      const value = values.get(v.id);
      return value ? { ...v, valuesByMode: { ...v.valuesByMode, [target.brandModeId]: value } } : v;
    }),
  };
}
