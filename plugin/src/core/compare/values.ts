// Compares one resolved code value with one resolved Figma value.
import type { Platform } from '../../shared/types';
import type { CompareThresholds, DiffStatus, SpecField, SpecValue } from '../../shared/spec';
import { deltaE2000 } from '../units/color';
import { toPx } from '../units/dimension';
import { parseFontWeight } from '../units/fontWeight';

export interface ValueComparison {
  readonly status: Extract<DiffStatus, 'match' | 'near' | 'mismatch'>;
  readonly delta?: number;
}

export interface CompareContext {
  readonly platform: Platform;
  readonly thresholds: CompareThresholds;
  /** Font size in px on each side, used for `%` line heights. */
  readonly codeFontSize?: number;
  readonly figmaFontSize?: number;
}

const ALPHA_TOLERANCE = 0.02;
const EPSILON = 1e-6;

const DIMENSION_FIELDS: ReadonlySet<SpecField> = new Set<SpecField>([
  'border-width', 'radius', 'height', 'min-height', 'width', 'padding-x', 'padding-y', 'gap', 'font-size', 'line-height',
]);

const SF_ALIASES: ReadonlySet<string> = new Set(['sfpro', 'sfprotext', 'sfprodisplay', 'sfprorounded', 'sanfrancisco']);
const IOS_SYSTEM: ReadonlySet<string> = new Set(['.applesystemuifont', 'applesystemuifont', 'system-ui', 'systemui', '-apple-system', 'system']);
const ANDROID_DEFAULT: ReadonlySet<string> = new Set(['roboto', 'sans-serif', 'sansserif', 'default', 'system', 'system-ui']);

function colorStatus(a: Extract<SpecValue, { type: 'color' }>, b: Extract<SpecValue, { type: 'color' }>, t: CompareThresholds): ValueComparison {
  const delta = deltaE2000(a, b);
  if (Math.abs(a.a - b.a) > ALPHA_TOLERANCE) return { status: 'mismatch', delta };
  if (delta < t.colorMatch) return { status: 'match', delta };
  return { status: delta < t.colorNear ? 'near' : 'mismatch', delta };
}

function numberOf(v: SpecValue, percentBase: number | undefined): number | undefined {
  if (v.type === 'number') return toPx({ value: v.value, unit: v.unit }, { percentBase });
  if (v.type === 'string') {
    const numeric = Number(v.value);
    return v.value.trim() !== '' && Number.isFinite(numeric) ? numeric : parseFontWeight(v.value);
  }
  return undefined;
}

function opacityOf(v: SpecValue): number | undefined {
  return v.type === 'number' ? (v.unit === '%' ? v.value / 100 : v.value) : undefined;
}

function graded(delta: number, near: number): ValueComparison {
  if (delta <= EPSILON) return { status: 'match', delta: 0 };
  return { status: delta <= near + EPSILON ? 'near' : 'mismatch', delta };
}

/** Canonical font family: first family of a list, case/space-insensitive, platform system aliases folded. */
export function canonicalFontFamily(raw: string, platform: Platform): string {
  const first = (raw.split(',')[0] ?? '').trim().replace(/^["']|["']$/g, '');
  const squashed = first.toLowerCase().replace(/\s+/g, '');
  if (SF_ALIASES.has(squashed)) return 'sfpro';
  if (platform === 'ios' && IOS_SYSTEM.has(squashed)) return 'sfpro';
  if (platform === 'android' && ANDROID_DEFAULT.has(squashed)) return 'roboto';
  return squashed;
}

function compareStrings(field: SpecField, a: string, b: string, platform: Platform): ValueComparison {
  const same =
    field === 'font-family'
      ? canonicalFontFamily(a, platform) === canonicalFontFamily(b, platform)
      : a.trim().toLowerCase() === b.trim().toLowerCase();
  return { status: same ? 'match' : 'mismatch' };
}

function compareNumeric(field: SpecField, code: SpecValue, figma: SpecValue, ctx: CompareContext): ValueComparison | undefined {
  if (field === 'opacity') {
    const [a, b] = [opacityOf(code), opacityOf(figma)];
    return a === undefined || b === undefined ? undefined : graded(Math.abs(a - b), ctx.thresholds.opacityNear);
  }
  const isLineHeight = field === 'line-height';
  const a = numberOf(code, isLineHeight ? ctx.codeFontSize : undefined);
  const b = numberOf(figma, isLineHeight ? ctx.figmaFontSize : undefined);
  if (a === undefined || b === undefined) return undefined;
  if (field === 'font-weight') {
    const delta = Math.abs(a - b);
    return { status: delta <= EPSILON ? 'match' : 'mismatch', delta };
  }
  return DIMENSION_FIELDS.has(field) ? graded(Math.abs(a - b), ctx.thresholds.dimensionNear) : undefined;
}

/** Status of a code value against a Figma value for one field. Incomparable kinds are a mismatch without delta. */
export function compareValues(field: SpecField, code: SpecValue, figma: SpecValue, ctx: CompareContext): ValueComparison {
  if (code.type === 'color' && figma.type === 'color') return colorStatus(code, figma, ctx.thresholds);
  if (code.type === 'color' || figma.type === 'color') return { status: 'mismatch' };
  if (field === 'font-family' || (code.type === 'string' && figma.type === 'string' && field !== 'font-weight')) {
    return code.type === 'string' && figma.type === 'string'
      ? compareStrings(field, code.value, figma.value, ctx.platform)
      : { status: 'mismatch' };
  }
  return compareNumeric(field, code, figma, ctx) ?? { status: 'mismatch' };
}
