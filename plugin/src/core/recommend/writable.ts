// Guards shared by recommend/ and changeset/: which variables a write may touch, and with what value.
import { findCollection, findVariable, resolveVariable } from '../variables/resolve';
import { documentToSrgb } from '../figma/colorProfile';
import { opacityFromVariable, opacityToVariable } from '../figma/opacityScale';
import { styleConventionOf, styleFromWeight, type StyleConvention } from '../units/fontWeight';
import type { CompareTarget, PropertyDiff, SpecField, VariableCatalog, VariableInfo, VariableType, VariableValue } from '../../shared/spec';
import { isColorField, resolvedTypeOf, toVariableValue } from './fields';

/** Paint opacity at or above this counts as fully opaque (nothing to divide out). */
const OPAQUE = 0.999;
const ALPHA_EPSILON = 1e-3;

/**
 * Why an override / alias / value write on this variable is not allowed, or undefined when it is.
 * Only local variables owned by the target's Brand collection can take extension overrides or brand-mode values.
 */
export function brandWriteProblem(catalog: VariableCatalog, target: CompareTarget, variable: VariableInfo | undefined): string | undefined {
  if (!variable) return 'the variable is not in the loaded catalog';
  const collection = findCollection(catalog, variable.collectionId);
  if (variable.remote || collection?.remote) return `${variable.name} is a library (remote) variable`;
  if (variable.collectionId !== target.brandCollectionId) {
    const brand = findCollection(catalog, target.brandCollectionId)?.name ?? 'Brand';
    return `${variable.name} belongs to ${collection?.name ?? variable.collectionId}, not ${brand}`;
  }
  return undefined;
}

/** brandWriteProblem by id. */
export function brandWriteProblemById(catalog: VariableCatalog, target: CompareTarget, variableId: string): string | undefined {
  return brandWriteProblem(catalog, target, findVariable(catalog, variableId));
}

/** True when the value can be stored in a variable of this type (aliases are checked by Figma against the target's type). */
export function valueFitsType(value: VariableValue, type: VariableType): boolean {
  return value.type === 'alias' || resolvedTypeOf(value) === type;
}

export type Coerced =
  | { readonly kind: 'ok'; readonly value: VariableValue }
  | { readonly kind: 'mismatch' }
  /** The conversion would have to guess (e.g. the current style name can't be parsed): route the row to review. */
  | { readonly kind: 'review'; readonly reason: string };

/** Resolved STRING values of a variable across its modes. */
function currentStrings(catalog: VariableCatalog, variable: VariableInfo): string[] {
  return Object.keys(variable.valuesByMode).flatMap((modeId) => {
    const value = resolveVariable(catalog, variable.id, { modeId })?.value;
    return value?.type === 'string' ? [value.value] : [];
  });
}

const distinct = (items: readonly (string | undefined)[]): number => new Set(items.map((i) => i?.trim().toLowerCase())).size;

/** One spelling / slant convention shared by every current value, or the reason there is none. */
function styleConventionFor(catalog: VariableCatalog, variable: VariableInfo): StyleConvention | string {
  const current = currentStrings(catalog, variable);
  const conventions: StyleConvention[] = [];
  for (const style of current) {
    const convention = styleConventionOf(style);
    if (!convention) return `the current value "${style}" of ${variable.name} is not a font style this plugin can read`;
    conventions.push(convention);
  }
  if (distinct(conventions.map((c) => c.suffix)) > 1) return `the modes of ${variable.name} disagree on italic / oblique`;
  const spellings = conventions.flatMap((c) => (c.spelling ? [`${c.spelling.sep}|${String(c.spelling.capital)}`] : []));
  if (new Set(spellings).size > 1) return `the modes of ${variable.name} spell style names differently`;
  const spelling = conventions.find((c) => c.spelling)?.spelling;
  const suffix = conventions[0]?.suffix;
  return { ...(spelling ? { spelling } : {}), ...(suffix ? { suffix } : {}) };
}

/**
 * The code value converted to the variable's type.
 * The only conversion is a numeric font weight written into a STRING font-style variable (700 → "Bold"); the name
 * follows the spelling and slant of the variable's current values ("Semibold Italic" + 700 → "Bold Italic").
 */
export function coerceToType(catalog: VariableCatalog, value: VariableValue, field: SpecField, variable: VariableInfo): Coerced {
  if (valueFitsType(value, variable.resolvedType)) return { kind: 'ok', value };
  if (field !== 'font-weight' || variable.resolvedType !== 'STRING' || value.type !== 'number') return { kind: 'mismatch' };
  const convention = styleConventionFor(catalog, variable);
  if (typeof convention === 'string') return { kind: 'review', reason: `Not overriding: ${convention} — review manually` };
  const style = styleFromWeight(value.value, convention);
  return style === undefined ? { kind: 'mismatch' } : { kind: 'ok', value: { type: 'string', value: style } };
}

export interface PaintAdjusted {
  readonly value: VariableValue;
  /** Set when the paint opacity makes the code alpha unreachable (clamped) or impossible (opacity 0). */
  readonly warning?: string;
}

/**
 * The value to store in a colour variable so that, after the layer's own paint opacity is applied on top,
 * the layer renders at the code alpha. Non-colours and opaque paints pass through unchanged.
 */
export function undoPaintOpacity(value: VariableValue, field: SpecField, paintOpacity: number | undefined): PaintAdjusted {
  if (value.type !== 'color' || !isColorField(field) || paintOpacity === undefined || paintOpacity >= OPAQUE) return { value };
  const pct = `${Math.round(paintOpacity * 100)}%`;
  if (paintOpacity <= 0) return { value, warning: `the layer paint opacity is 0%, so no variable value can show the code colour — fix the paint opacity` };
  const wanted = value.a / paintOpacity;
  if (wanted > 1 + ALPHA_EPSILON) {
    return { value: { ...value, a: 1 }, warning: `the layer paint opacity (${pct}) is below the code alpha; the variable is set opaque — raise the paint opacity` };
  }
  return { value: { ...value, a: Math.min(1, wanted) } };
}

/** True when the variable stores opacity: its scopes include OPACITY, or it is (to be) bound to the opacity field. */
export function isOpacityVariable(field: SpecField, variable?: VariableInfo): boolean {
  return field === 'opacity' || (variable?.scopes.includes('OPACITY') ?? false);
}

/**
 * A 0–1 spec value on the scale the catalog stores for the variable (×100 for opacity variables), for comparing
 * against catalog values only. Change sets keep 0–1; apply / REST convert on write (core/figma/opacityScale).
 */
export function toVariableScale(value: VariableValue, field: SpecField, variable?: VariableInfo): VariableValue {
  if (value.type !== 'number' || !isOpacityVariable(field, variable)) return value;
  return { type: 'number', value: opacityToVariable(value.value) };
}

/** The reverse of a write: a value as stored in the catalog, in change-set units (sRGB colours, opacity 0–1). */
export function fromVariableScale(catalog: VariableCatalog, value: VariableValue, field: SpecField, variable?: VariableInfo): VariableValue {
  if (value.type === 'color') return { type: 'color', ...documentToSrgb({ r: value.r, g: value.g, b: value.b, a: value.a }, catalog.colorProfile) };
  if (value.type !== 'number' || !isOpacityVariable(field, variable)) return value;
  return { type: 'number', value: opacityFromVariable(value.value) };
}

/** The code value as it must be stored in a variable: paint opacity on the layer is divided out of colour alpha. */
export function codeValueOf(diff: PropertyDiff): VariableValue | undefined {
  if (!diff.code?.value) return undefined;
  return undoPaintOpacity(toVariableValue(diff.code.value, diff.field), diff.field, diff.figma?.paintOpacity).value;
}

/**
 * The Figma value as the base value of a new variable of this type, with paint opacity divided back out.
 * Undefined when Figma has no value of that type (the base must then be seeded from code).
 */
export function figmaSeedValue(diff: PropertyDiff | undefined, type: VariableType): VariableValue | undefined {
  if (!diff?.figma?.value) return undefined;
  const value = undoPaintOpacity(toVariableValue(diff.figma.value, diff.field), diff.field, diff.figma.paintOpacity).value;
  return resolvedTypeOf(value) === type ? value : undefined;
}
