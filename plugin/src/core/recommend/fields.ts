// Pure field/value helpers shared by the recommendation and change-set modules.
import { toHex } from '../units/color';
import { parseFontWeight } from '../units/fontWeight';
import type {
  CodeSyntaxPlatform,
  CompareTarget,
  OverrideScope,
  SpecField,
  SpecValue,
  VariableInfo,
  VariableType,
  VariableValue,
} from '../../shared/spec';
import type { Platform } from '../../shared/types';

const COLOR_FIELDS: ReadonlySet<SpecField> = new Set<SpecField>(['background', 'foreground', 'border-color']);

const FIELD_SCOPES: Readonly<Record<SpecField, readonly string[]>> = {
  background: ['FRAME_FILL', 'SHAPE_FILL'],
  foreground: ['TEXT_FILL'],
  'border-color': ['STROKE_COLOR'],
  radius: ['CORNER_RADIUS'],
  height: ['WIDTH_HEIGHT'],
  width: ['WIDTH_HEIGHT'],
  'min-height': ['WIDTH_HEIGHT'],
  'padding-x': ['GAP'],
  'padding-y': ['GAP'],
  gap: ['GAP'],
  'font-family': ['FONT_FAMILY'],
  'font-size': ['FONT_SIZE'],
  'font-weight': ['FONT_WEIGHT'],
  'line-height': ['LINE_HEIGHT'],
  opacity: ['OPACITY'],
  'border-width': ['STROKE_FLOAT'],
};

/** Broader Figma scopes that also cover a field's scopes. */
const UMBRELLA_SCOPES: Readonly<Record<string, readonly string[]>> = {
  FRAME_FILL: ['ALL_FILLS'],
  SHAPE_FILL: ['ALL_FILLS'],
  TEXT_FILL: ['ALL_FILLS'],
  OPACITY: ['COLOR_OPACITY'],
};

const FIELD_SLUGS: Partial<Record<SpecField, string>> = { background: 'bg', foreground: 'fg', 'border-color': 'border' };

const PLATFORM_SYNTAX: Readonly<Record<Platform, CodeSyntaxPlatform>> = { ios: 'iOS', android: 'ANDROID', web: 'WEB' };

export function isColorField(field: SpecField): boolean {
  return COLOR_FIELDS.has(field);
}

export function scopesForField(field: SpecField): readonly string[] {
  return FIELD_SCOPES[field];
}

/** True when a variable's scopes allow it on the field (empty or ALL_SCOPES = anywhere). */
export function scopeAllows(variable: VariableInfo, field: SpecField): boolean {
  if (variable.scopes.length === 0 || variable.scopes.includes('ALL_SCOPES')) return true;
  const wanted = FIELD_SCOPES[field].flatMap((s) => [s, ...(UMBRELLA_SCOPES[s] ?? [])]);
  return variable.scopes.some((s) => wanted.includes(s));
}

export function expectedType(field: SpecField): VariableType {
  if (isColorField(field)) return 'COLOR';
  return field === 'font-family' ? 'STRING' : 'FLOAT';
}

export function overrideScopeFor(field: SpecField, target: CompareTarget): OverrideScope {
  return isColorField(field) ? target.scope.colors : target.scope.dimensions;
}

export function fieldSlug(field: SpecField): string {
  return FIELD_SLUGS[field] ?? field;
}

export function codeSyntaxPlatform(platform: Platform): CodeSyntaxPlatform {
  return PLATFORM_SYNTAX[platform];
}

function fontWeight(value: string): number | undefined {
  return parseFontWeight(value);
}

/** SpecValue → VariableValue: number units are dropped, font weights become numbers. */
export function toVariableValue(value: SpecValue, field: SpecField): VariableValue {
  if (value.type === 'color') return { type: 'color', r: value.r, g: value.g, b: value.b, a: value.a };
  if (value.type === 'number') return { type: 'number', value: value.value };
  if (field === 'font-weight') {
    const weight = fontWeight(value.value);
    if (weight !== undefined) return { type: 'number', value: weight };
  }
  return { type: 'string', value: value.value };
}

export function resolvedTypeOf(value: VariableValue): VariableType | undefined {
  switch (value.type) {
    case 'color': return 'COLOR';
    case 'number': return 'FLOAT';
    case 'string': return 'STRING';
    case 'boolean': return 'BOOLEAN';
    default: return undefined;
  }
}

const channel = (v: number): number => Math.round(Math.min(1, Math.max(0, v)) * 255);

/** Exact equality at the precision Figma stores: 8-bit colour channels, 1e-4 for numbers, trimmed case-insensitive strings. */
export function valuesEqual(a: VariableValue, b: VariableValue): boolean {
  if (a.type === 'color' && b.type === 'color') {
    return channel(a.r) === channel(b.r) && channel(a.g) === channel(b.g) && channel(a.b) === channel(b.b) && channel(a.a) === channel(b.a);
  }
  if (a.type === 'number' && b.type === 'number') return Math.abs(a.value - b.value) < 1e-4;
  if (a.type === 'string' && b.type === 'string') return a.value.trim().toLowerCase() === b.value.trim().toLowerCase();
  if (a.type === 'boolean' && b.type === 'boolean') return a.value === b.value;
  if (a.type === 'alias' && b.type === 'alias') return a.id === b.id;
  return false;
}

const round = (n: number): string => String(Math.round(n * 100) / 100);

/** Short display form: #RRGGBB(AA), rounded numbers, raw strings, "→ name" for aliases. */
export function formatValue(value: VariableValue, nameOf?: (id: string) => string | undefined): string {
  switch (value.type) {
    case 'color': return toHex({ r: value.r, g: value.g, b: value.b, a: value.a }, channel(value.a) < 255);
    case 'number': return round(value.value);
    case 'string': return value.value;
    case 'boolean': return String(value.value);
    default: return `→ ${nameOf?.(value.id) ?? value.id}`;
  }
}

export function formatSpecValue(value: SpecValue | undefined, field: SpecField): string {
  return value === undefined ? '—' : formatValue(toVariableValue(value, field));
}
