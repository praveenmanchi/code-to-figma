// Text and tables of the detailed report (pure). Pictures are added in pictures.ts.
import type { ReportCell, ReportFrame, ReportGallery, ReportTable } from '../../../shared/spec';
import { variantsText } from '../variables/variantsText';
import { perVariant } from '../variables/variants';
import { plural } from '../../lib/diffFormat';
import { tierLabel } from '../matrix';
import type { ComponentMatrix } from '../matrix';
import { buildViews } from '../variables/rows';
import type { ViewInput } from '../variables/rows';
import type { Inventory, InventoryItem, InventoryValue, ShownValue, VariableCell, VariableEdit, VariablesView } from '../variables/types';

const MISSING: ReportCell = { text: 'Missing', tone: 'warn' };
const NONE: ReportCell = { text: 'None', tone: 'muted' };

const fileCell = (file: string | undefined): ReportCell => (file ? { text: 'Yes', sub: file, tone: 'good' } : MISSING);
const figmaCell = (name: string | undefined): ReportCell => (name ? { text: 'Yes', sub: name, tone: 'good' } : MISSING);
const shownCell = (v: ShownValue | undefined): ReportCell => (v ? { text: v.name ?? v.text, ...(v.swatch ? { color: v.swatch } : {}) } : NONE);

/* ───────────── All components ───────────── */

export interface NotCompared {
  readonly name: string;
  readonly reason: string;
}

function missingTable({ missing, notInFigma, onlyInFigma }: ComponentMatrix): ReportTable {
  const row = (place: string, names: readonly string[]): ReportCell[] => [
    { text: place }, { text: String(names.length), tone: names.length > 0 ? 'warn' : 'good' }, names.length > 0 ? { text: names.join(', ') } : { text: 'Nothing is missing', tone: 'muted' },
  ];
  return {
    title: 'Missing components', columns: ['Where', 'Missing', 'Components'],
    rows: [
      ...missing.map((m) => row(m.label, m.names)), row('Figma file', notInFigma),
      ...(onlyInFigma.length > 0 ? [[{ text: 'Only in Figma' }, { text: String(onlyInFigma.length) }, { text: onlyInFigma.join(', ') }]] : []),
    ],
  };
}

export function overviewFrame(matrix: ComponentMatrix, notCompared: readonly NotCompared[]): ReportFrame {
  const { folders, rows, tiers, notInFigma } = matrix;
  return {
    title: 'All components',
    subtitle: `${plural(rows.length, 'component')} in ${plural(folders.length, 'code folder')}: ${folders.map((f) => f.label).join(', ')}.`,
    stats: [
      ...tiers.map((t) => ({ label: tierLabel(t.count, folders.length), value: String(t.names.length) })),
      { label: 'Missing in Figma', value: String(notInFigma.length), ...(notInFigma.length > 0 ? { tone: 'warn' as const } : {}) },
    ],
    tables: [
      {
        title: 'Component matrix', columns: ['Component', ...folders.map((f) => f.label), 'Figma'],
        rows: rows.map((r) => [{ text: r.name, sub: `In ${r.found} of ${plural(folders.length, 'folder')}` }, ...r.files.map(fileCell), figmaCell(r.figma)]),
      },
      missingTable(matrix),
      ...(notCompared.length > 0 ? [{ title: 'Not compared', columns: ['Component', 'Why'], rows: notCompared.map((n) => [{ text: n.name }, { text: n.reason }]) }] : []),
    ],
  };
}

/* ───────────── One component ───────────── */

/** The comparison of every variant as Figma is now. */
export const viewsOf = (input: Omit<ViewInput, 'edits'>): VariablesView[] => buildViews({ ...input, edits: {} });

/** Why there is no value to compare with. */
const noCode = ({ noVariant }: { readonly noVariant?: boolean }): string => (noVariant ? 'Variant not in code' : 'Not in code');

function comparedCell(cell: VariableCell): ReportCell {
  const { status, code, shown } = cell;
  if (!code) return { text: shown?.name ?? shown?.text ?? 'None', sub: noCode(cell), tone: 'muted' };
  const figma = shown ? shown.name && shown.name !== shown.text && !shown.swatch ? `${shown.text} (${shown.name})` : shown.name ?? shown.text : 'nothing';
  const color = code.swatch ? { color: code.swatch } : {};
  return status === 'match' ? { text: code.text, sub: 'Matches Figma', ...color } : { text: code.text, sub: `Figma has ${figma}`, tone: 'warn', ...color };
}

/** Properties that differ in some folder; variants with the same difference share a row. */
export function differencesTable(all: readonly VariablesView[]): ReportTable {
  // The rows of a variant already cover its states.
  const views = perVariant(all, (v) => v.variant);
  const found = views.flatMap((view) => view.rows.filter((r) => r.cells.some((c) => c.status === 'differs')).map((r) => ({ label: r.label, variant: view.variant.label, cells: r.cells.map(comparedCell) })));
  const groups = found.reduce((acc, f) => {
    const key = JSON.stringify([f.label, f.cells]);
    const known = acc.get(key);
    return new Map([...acc, [key, { ...f, variants: [...(known?.variants ?? []), f.variant] }]]);
  }, new Map<string, (typeof found)[number] & { readonly variants: readonly string[] }>());
  return {
    title: 'Differences between code and Figma', note: 'The value in code, and below it what Figma has now.', columns: ['Property', ...(views[0]?.columns.map((c) => c.modeName) ?? [])],
    rows: [...groups.values()].map((g) => [{ text: g.label, sub: variantsText(g.variants, views.length) }, ...g.cells]), empty: 'Every value that was compared matches.',
  };
}

function usedCell(value: InventoryValue): ReportCell {
  const { shown, code, status } = value;
  const token = code?.token ? ` (${code.token})` : '';
  const sub = !code ? noCode(value) : status === 'match' ? `Same in code${token}` : `Code has ${code.text}${token}`;
  return { ...shownCell(shown), sub, ...(status === 'differs' ? { tone: 'warn' as const } : {}) };
}

const missingCell = ({ code, ...value }: InventoryValue): ReportCell => (code ? { text: code.text, ...(code.swatch ? { color: code.swatch } : {}), ...(code.token ? { sub: code.token } : {}) } : { text: noCode(value), tone: 'muted' });

function missingName(item: InventoryItem): ReportCell {
  const hint = item.note ?? (item.suggestion ? `${item.suggestion} has this value` : 'Suggested name of a new variable');
  return { text: item.name, sub: `${item.uses.join(', ')}. ${hint}` };
}

export function variableTables({ used, missing, notInCode }: Inventory, folders: readonly string[]): ReportTable[] {
  const named = (i: InventoryItem): ReportCell => ({ text: i.name, sub: [i.uses.join(', '), i.collection].filter(Boolean).join(' · ') });
  return [
    { title: `Variables used in Figma (${used.length})`, columns: ['Variable', ...folders], rows: used.map((i) => [named(i), ...i.values.map(usedCell)]), empty: 'The Figma component uses no variable that has a value in code.' },
    { title: `Missing in Figma (${missing.length})`, note: 'The code sets these values, but the Figma layer has no variable for them yet.', columns: ['Variable needed', ...folders], rows: missing.map((i) => [missingName(i), ...i.values.map(missingCell)]), empty: 'Every value in code has a variable in Figma.' },
    { title: `Not found in code (${notInCode.length})`, note: 'The Figma component uses these variables, but no value was found in the code.', columns: ['Variable', ...folders], rows: notInCode.map((i) => [named(i), ...i.values.map((v) => shownCell(v.shown))]), empty: 'Every variable in Figma has a value in code.' },
  ];
}

function plannedTable(edits: readonly VariableEdit[]): ReportTable {
  return {
    title: 'Planned changes', note: 'Chosen in the plugin, but not in Figma yet.', columns: ['Variable', 'Mode', 'Now', 'Planned'],
    rows: edits.map((e) => [{ text: e.slot.name, sub: e.label }, { text: e.modeName }, shownCell(e.before), shownCell(e.after)]),
  };
}

function placesTable({ folders, rows }: ComponentMatrix, mappingId: string): ReportTable[] {
  const row = rows.find((r) => r.id === mappingId);
  if (!row) return [];
  return [{ title: 'Where this component is', columns: ['Component', ...folders.map((f) => f.label), 'Figma'], rows: [[{ text: row.name }, ...row.files.map(fileCell), figmaCell(row.figma)]] }];
}

export interface ComponentReport {
  readonly mappingId: string;
  readonly name: string;
  readonly views: readonly VariablesView[];
  readonly inventory: Inventory;
  readonly edits: readonly VariableEdit[];
  readonly galleries: readonly ReportGallery[];
}

export function componentFrame(report: ComponentReport, matrix: ComponentMatrix): ReportFrame {
  const { views, inventory, galleries, edits } = report;
  const folders = views[0]?.columns.map((c) => c.modeName) ?? [];
  const differences = differencesTable(views);
  const pictured = galleries.length < views.length ? ` Pictures show the first ${galleries.length} of ${views.length} variants and states, the tables cover all.` : '';
  const warn = (n: number) => ({ value: String(n), ...(n > 0 ? { tone: 'warn' as const } : {}) });
  return {
    title: report.name,
    subtitle: `Compared in ${folders.join(', ')}. ${plural(perVariant(views, (v) => v.variant).length, 'variant')}, with all states.${pictured}`,
    stats: [
      { label: 'Properties that differ', ...warn(new Set(differences.rows.map((r) => r[0].text)).size) }, { label: 'Variables used in Figma', value: String(inventory.used.length) },
      { label: 'Missing in Figma', ...warn(inventory.missing.length) }, { label: 'Not found in code', value: String(inventory.notInCode.length) },
    ],
    galleries,
    tables: [...placesTable(matrix, report.mappingId), differences, ...variableTables(inventory, folders), ...(edits.length > 0 ? [plannedTable(edits)] : [])],
  };
}
