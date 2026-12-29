// Shared display helpers for spec values and property diffs (screens 3–6), built on core/recommend/fields
// so a diff reads the same on Compare, Mapping and the report.
import { formatSpecValue, isColorField } from '../../core/recommend/fields';
import type { PropertyDiff, SpecField, SpecValue } from '../../shared/spec';

export { isColorField };

/** "1 change" / "2 changes"; pass `many` for irregular plurals ("properties"). */
export const plural = (n: number, word: string, many = `${word}s`): string => `${n} ${n === 1 ? word : many}`;

/** Number with at most `digits` decimals and no trailing zeros: 0.1, 1.25, 48. */
const trimmed = (n: number, digits: number): string => String(Number(n.toFixed(digits)));

/** Field used when the caller does not know one: no field-specific parsing (font weights stay as written). */
const NEUTRAL_FIELD: SpecField = 'background';

/**
 * "#1F5EFF" / "#FF000080", "48", "1.25rem", "Inter", "700" (font-weight "bold"). Undefined → "—".
 * Built on core formatSpecValue (same colours, rounding and field parsing as the report) but keeps
 * non-px units, so screens 4 and 5 show the same text for the same value.
 */
export function formatValue(value: SpecValue | undefined, field: SpecField = NEUTRAL_FIELD): string {
  if (!value) return '—';
  const text = formatSpecValue(value, field);
  return value.type === 'number' && value.unit !== 'px' && value.unit !== 'none' ? `${text}${value.unit}` : text;
}

/** CSS colour (#RRGGBB or #RRGGBBAA) for a swatch, or undefined when the value is not a colour. */
export function swatchColor(value: SpecValue | undefined): string | undefined {
  return value?.type === 'color' ? formatValue(value) : undefined;
}

type DeltaInput = Pick<PropertyDiff, 'delta' | 'field' | 'status'> & Partial<Pick<PropertyDiff, 'code' | 'figma'>>;

const isColorDiff = (diff: DeltaInput): boolean =>
  isColorField(diff.field) || diff.code?.value?.type === 'color' || diff.figma?.value?.type === 'color';

/** "ΔE 3.1" for colours, "Δ0.1" for opacity, "Δ2px" for dimensions; undefined when there is no delta. */
export function deltaText(diff: DeltaInput): string | undefined {
  if (diff.delta === undefined || diff.status === 'match') return undefined;
  if (isColorDiff(diff)) return `ΔE ${diff.delta.toFixed(1)}`;
  if (diff.field === 'opacity') return `Δ${trimmed(diff.delta, 2)}`;
  return `Δ${trimmed(diff.delta, 1)}px`;
}
