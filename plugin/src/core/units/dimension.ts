import type { DimensionUnit } from '../../shared/types';

export type Dimension = { value: number; unit: DimensionUnit };
export type ToPxOptions = { remBase?: number; percentBase?: number };

const DEFAULT_REM_BASE = 16;
const DIMENSION_RE = /^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*([a-z%]*)$/i;

const UNIT_ALIASES: Readonly<Record<string, DimensionUnit>> = {
  px: 'px',
  pt: 'pt',
  dp: 'dp',
  dip: 'dp',
  sp: 'sp',
  rem: 'rem',
  em: 'em',
  '%': '%',
};

/** Parse `16dp`, `14sp`, `12pt`, `1.5rem`, `4px`, `50%` or a bare number (→ `fallbackUnit`, default `none`). */
export function parseDimension(
  input: string,
  fallbackUnit: DimensionUnit = 'none',
): { value: number; unit: DimensionUnit } | null {
  if (typeof input !== 'string') return null;
  const m = DIMENSION_RE.exec(input.trim());
  if (!m) return null;
  const value = Number(m[1]);
  if (!Number.isFinite(value)) return null;
  const rawUnit = m[2].toLowerCase();
  if (rawUnit === '') return { value, unit: fallbackUnit };
  const unit = UNIT_ALIASES[rawUnit];
  return unit ? { value, unit } : null;
}

function validBase(v: number | undefined, fallback: number): number {
  return v !== undefined && Number.isFinite(v) && v > 0 ? v : fallback;
}

/**
 * Convert to pixels at 1×: pt = dp = sp = px, rem/em × remBase (16).
 * `%` needs a reference: with `percentBase` it returns value% of it, otherwise the raw value.
 */
export function toPx(d: { value: number; unit: DimensionUnit }, opts?: ToPxOptions): number {
  switch (d.unit) {
    case 'rem':
    case 'em':
      return d.value * validBase(opts?.remBase, DEFAULT_REM_BASE);
    case '%':
      return opts?.percentBase !== undefined && Number.isFinite(opts.percentBase)
        ? (d.value / 100) * opts.percentBase
        : d.value;
    default:
      return d.value;
  }
}
