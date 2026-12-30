// What the unsaved edits change in the look of the component, variant by variant (pure).
import type { SpecBox } from '../../lib/specRender';
import type { Edits } from './pending';
import { hasNoLayer } from './layerValue';
import type { ChangedColumn, ChangePreview, VariablesView, VariantOption } from './types';

export type ShowVariant = (edits: Edits, variantId: string) => VariablesView | undefined;

const sameBox = (a: SpecBox, b: SpecBox): boolean => JSON.stringify(a) === JSON.stringify(b);

function changedColumns(before: VariablesView, after: VariablesView): ChangedColumn[] {
  return after.columns.flatMap((column, i) => {
    const old = before.columns[i].figma.box;
    if (sameBox(old, column.figma.box)) return [];
    const drawn = (state: string): boolean => state === 'default' || state === after.variant.state;
    const noLayer = after.rows.filter((r) => drawn(r.state) && r.cells[i].edited && hasNoLayer(r.slot)).map((r) => r.label);
    return [{ id: column.id, modeName: column.modeName, before: old, after: column.figma.box, code: column.code.box, differs: column.differs, noLayer, notInCode: column.notInCode, missingVariant: column.missingVariant, ...(column.otherNames ? { otherNames: column.otherNames } : {}), ...(column.run ? { run: column.run } : {}) }];
  });
}

/** Variants that look different with the edits; the shown one first. A variable shared by variants changes all of them. */
export function changePreviews(view: VariablesView, edits: Edits, show: ShowVariant): ChangePreview[] {
  if (Object.keys(edits).length === 0) return [];
  const ordered: readonly VariantOption[] = [view.variant, ...view.variants.filter((v) => v.id !== view.variant.id)];
  return ordered.flatMap((variant) => {
    const before = show({}, variant.id);
    const after = show(edits, variant.id);
    const columns = before && after ? changedColumns(before, after) : [];
    return columns.length > 0 ? [{ variant, columns }] : [];
  });
}
