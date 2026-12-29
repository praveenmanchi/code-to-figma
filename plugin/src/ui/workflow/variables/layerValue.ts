// What a Figma layer shows for one property (pure).
import { toVariableValue } from '../../../core/recommend/fields';
import { undoPaintOpacity } from '../../../core/recommend/writable';
import { findVariable, rawValue } from '../../../core/variables/resolve';
import type { CompareTarget, FigmaSpecProp, SpecValue, VariableCatalog, VariableValue } from '../../../shared/spec';
import type { ShownValue, VariableSlot } from './types';
import { resolveTargetOf, shownPlain, shownRaw } from './values';

/** A value without a variable, as a variable would store it: the opacity of the layer's paint stays on the layer. */
export const ownValue = ({ field, paintOpacity }: FigmaSpecProp, value: SpecValue): VariableValue =>
  undoPaintOpacity(toVariableValue(value, field), field, paintOpacity).value;

/** A variable whose value cannot be followed (a library that was not read) shows what its layer shows. */
function withLayerValue(shown: ShownValue, prop: FigmaSpecProp): ShownValue {
  return shown.value || !prop.value ? shown : { ...shownPlain(ownValue(prop, prop.value)), ...(shown.id ? { id: shown.id } : {}), ...(shown.name ? { name: shown.name } : {}) };
}

export function layerValue(prop: FigmaSpecProp, target: CompareTarget, catalog: VariableCatalog): ShownValue | undefined {
  const variable = prop.variable ? findVariable(catalog, prop.variable.id) : undefined;
  if (variable && variable.collectionId !== target.brandCollectionId) return withLayerValue(shownRaw(catalog, { type: 'alias', id: variable.id }, prop.field, target), prop);
  const raw = variable ? rawValue(catalog, variable, resolveTargetOf(target)).value : undefined;
  if (variable && raw) return withLayerValue(shownRaw(catalog, raw, prop.field, target, variable), prop);
  return prop.value ? shownPlain(ownValue(prop, prop.value)) : undefined;
}

/** The variable is made, but Figma has no layer for the property, so the component does not change. */
export const hasNoLayer = (slot: VariableSlot): boolean => (slot.kind === 'new' ? slot.nodeId === undefined : slot.unused === true);
