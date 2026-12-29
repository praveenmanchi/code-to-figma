// CSV export of the recommendation table (one row per property diff).
import { formatSpecValue, formatValue } from '../recommend/fields';
import type { PlannedRow } from './accumulator';
import { plannedReason } from './planned';
import type { PropertyDiff, Recommendation } from '../../shared/spec';

export interface CsvRow {
  readonly pair: string;
  readonly diff: PropertyDiff;
  readonly rec: Recommendation;
  /** Mapping, source and mode of the link, for the multi-source table. */
  readonly mapping?: string;
  readonly source?: string;
  readonly mode?: string;
  /** What is really written (previewRows), when it is known. */
  readonly plan?: PlannedRow;
}

const HEADER = [
  'Pair', 'Property', 'Field', 'State', 'Variant', 'Status', 'Code', 'Code token', 'Figma', 'Figma variable', 'Delta',
  'Action', 'Selected', 'Variable', 'Target variable', 'New variable', 'Value', 'Scope', 'Affected components', 'Code syntax', 'Reason',
  'Mapping', 'Source', 'Mode', 'Result', 'Result variable', 'Result value',
] as const;

/** A plain signed number ("-2", "-0.5") is data, not a formula. */
const PLAIN_NEGATIVE = /^-\d+(\.\d+)?$/;

/** True when a spreadsheet would treat the cell as a formula (OWASP: = + - @ tab CR). */
function isFormulaLike(value: string): boolean {
  if (/^[=+@\t\r]/.test(value)) return true;
  return value.startsWith('-') && !PLAIN_NEGATIVE.test(value);
}

/** RFC 4180 quoting, plus a leading apostrophe for cells a spreadsheet would run as a formula. */
export function csvCell(value: string): string {
  const safe = isFormulaLike(value) ? `'${value}` : value;
  return /[",\r\n]|^\s|\s$/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function variantText(diff: PropertyDiff): string {
  return Object.entries(diff.variant ?? {}).map(([k, v]) => `${k}=${v}`).join('; ');
}

function rowCells({ pair, diff, rec, mapping, source, mode, plan }: CsvRow): string[] {
  return [
    pair, diff.label, diff.field, diff.state, variantText(diff), diff.status,
    formatSpecValue(diff.code?.value, diff.field), diff.code?.tokenRef ?? '',
    formatSpecValue(diff.figma?.value, diff.field), diff.figma?.variable?.name ?? '',
    diff.delta === undefined ? '' : String(Math.round(diff.delta * 100) / 100),
    rec.action, rec.selected ? 'yes' : 'no', rec.variable?.name ?? '', rec.targetVariable?.name ?? '', rec.newVariable?.name ?? '',
    rec.value ? formatValue(rec.value) : '', rec.scope, (rec.action === 'create-variable' ? [] : rec.affectedComponents).join('; '), rec.codeSyntax ?? '', plannedReason(rec, plan, mode),
    mapping ?? '', source ?? '', mode ?? '', plan?.effect ?? '', plan?.variable?.name ?? '', plan?.value ? formatValue(plan.value) : '',
  ];
}

export function recommendationsCsv(rows: readonly CsvRow[]): string {
  const lines = [HEADER, ...rows.map(rowCells)].map((cells) => cells.map(csvCell).join(','));
  return `${lines.join('\r\n')}\r\n`;
}
