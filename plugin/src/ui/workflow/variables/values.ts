// Conversions between code values, variable values and what a cell shows (pure).
import { formatValue, isColorField, scopeAllows, toVariableValue } from '../../../core/recommend/fields';
import { coerceToType, fromVariableScale } from '../../../core/recommend/writable';
import { compareValues } from '../../../core/compare/values';
import { parseCssColor, toHex } from '../../../core/units/color';
import { weightFromStyle } from '../../../core/units/fontWeight';
import { toPx } from '../../../core/units/dimension';
import { findVariable, resolveVariable } from '../../../core/variables/resolve';
import type { ResolveTarget } from '../../../core/variables/resolve';
import { DEFAULT_THRESHOLDS } from '../../../shared/spec';
import type { CompareTarget, SpecField, SpecValue, VariableCatalog, VariableInfo, VariableType, VariableValue } from '../../../shared/spec';
import type { Platform } from '../../../shared/types';
import type { ShownValue, VariableSlot } from './types';

export const resolveTargetOf = (t: CompareTarget): ResolveTarget => ({
  modeId: t.brandModeId,
  ...(t.extensionCollectionId ? { extensionCollectionId: t.extensionCollectionId } : {}),
});

const swatchOf = (v: VariableValue): string | undefined => (v.type === 'color' ? toHex(v, v.a < 1) : undefined);

export function shownPlain(value: VariableValue): ShownValue {
  const swatch = swatchOf(value);
  return { value, text: formatValue(value), ...(swatch ? { swatch } : {}) };
}

/** A library variable as the value of a cell. */
export function shownVariable(catalog: VariableCatalog, variable: VariableInfo, field: SpecField, target: CompareTarget): ShownValue {
  const resolved = resolveVariable(catalog, variable.id, resolveTargetOf(target))?.value;
  if (!resolved) return { id: variable.id, name: variable.name, text: variable.name };
  return { ...shownPlain(fromVariableScale(catalog, resolved, field, variable)), id: variable.id, name: variable.name };
}

/** A stored value: an alias shows the variable it points at. */
export function shownRaw(catalog: VariableCatalog, raw: VariableValue, field: SpecField, target: CompareTarget, owner?: VariableInfo): ShownValue {
  if (raw.type !== 'alias') return shownPlain(fromVariableScale(catalog, raw, field, owner));
  const variable = findVariable(catalog, raw.id);
  return variable ? shownVariable(catalog, variable, field, target) : { id: raw.id, name: 'Missing variable', text: 'Missing variable' };
}

/** A code value in the units variables are written in: px, opacity 0–1, numeric weights. */
export function codeToVariable(value: SpecValue, field: SpecField): VariableValue {
  if (value.type !== 'number') return toVariableValue(value, field);
  if (field === 'opacity') return { type: 'number', value: value.unit === '%' ? value.value / 100 : value.value };
  return { type: 'number', value: toPx({ value: value.value, unit: value.unit }) };
}

/** What the variable of a slot stores. */
export function slotType(slot: VariableSlot, catalog: VariableCatalog): VariableType | undefined {
  return slot.kind === 'new' ? slot.resolvedType : findVariable(catalog, slot.variableId)?.resolvedType;
}

/** Variable whose type and spelling a slot follows. */
function modelOf(catalog: VariableCatalog, slot: VariableSlot): VariableInfo | undefined {
  if (slot.kind === 'existing') return findVariable(catalog, slot.variableId);
  return slot.seed?.type === 'alias' ? findVariable(catalog, slot.seed.id) : undefined;
}

/** The value as the slot's variable has to store it: 700 is "Bold" in a font style variable. Undefined when that is unclear. */
export function storedAs(catalog: VariableCatalog, slot: VariableSlot, value: VariableValue, field: SpecField): VariableValue | undefined {
  const variable = modelOf(catalog, slot);
  if (!variable) return value;
  const result = coerceToType(catalog, value, field, variable);
  return result.kind === 'ok' ? result.value : undefined;
}

const DECIMALS = 1e4;

/** The value to start typing from: numbers are not shortened as they are elsewhere. */
export const editText = (value: VariableValue): string => (value.type === 'number' ? String(Math.round(value.value * DECIMALS) / DECIMALS) : formatValue(value));

/** A font style is compared as the weight it stands for: "Bold Italic" is 700. */
export function toSpecValue(value: VariableValue, field?: SpecField): SpecValue | undefined {
  const weight = field === 'font-weight' && value.type === 'string' ? weightFromStyle(value.value) : undefined;
  if (weight !== undefined) return { type: 'number', value: weight, unit: 'none' };
  if (value.type === 'number') return { type: 'number', value: value.value, unit: 'px' };
  if (value.type === 'color' || value.type === 'string') return value;
  return undefined;
}

/** `paintOpacity`: what the layer multiplies a colour's alpha by. */
export function sameAsCode(field: SpecField, code: SpecValue, shown: VariableValue | undefined, platform: Platform, paintOpacity = 1): boolean {
  const figma = shown ? toSpecValue(shown.type === 'color' ? { ...shown, a: shown.a * paintOpacity } : shown, field) : undefined;
  return figma !== undefined && compareValues(field, code, figma, { platform, thresholds: DEFAULT_THRESHOLDS }).status === 'match';
}

/** What the user typed as a value for the field; undefined when it is not one. `type`: what the variable stores. */
export function parseCustom(text: string, field: SpecField, type?: VariableType): VariableValue | undefined {
  const trimmed = text.trim();
  if (trimmed === '') return undefined;
  if (isColorField(field)) {
    const color = parseCssColor(/^[0-9a-f]{3,8}$/i.test(trimmed) ? `#${trimmed}` : trimmed);
    return color ? { type: 'color', r: color.r, g: color.g, b: color.b, a: color.a } : undefined;
  }
  if (field === 'font-family') return { type: 'string', value: trimmed };
  const match = /^(\d+(?:\.\d+)?|\.\d+)\s*(px|pt|dp|sp)?$/i.exec(trimmed);
  // A font style variable takes a name; a weight typed for it is turned into one (storedAs).
  if (!match) return type === 'STRING' ? { type: 'string', value: trimmed } : undefined;
  const value = Number(match[1]);
  return field === 'opacity' && value > 1 ? undefined : { type: 'number', value };
}

/** Whether a variable can be the value of a row that stores `type`. */
export function fitsRow(variable: VariableInfo, field: SpecField, type: VariableInfo['resolvedType']): boolean {
  if (variable.resolvedType !== type) return false;
  return scopeAllows(variable, field) || (field === 'font-weight' && type === 'STRING' && variable.scopes.includes('FONT_STYLE'));
}
