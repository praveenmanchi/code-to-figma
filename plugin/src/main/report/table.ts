// "Property differences & recommendations" table: header row plus one row per ReportRow.
import type { ReportRow } from '../../shared/spec';
import type { ReportFonts } from './fonts';
import { append, box, chip, filled, solid, swatch, text } from './nodes';
import type { Child } from './nodes';
import { sectionTitle } from './sections';
import { COLORS, STATUS_TONES } from './theme';

interface Column {
  readonly label: string;
  readonly width?: number;
}

export function columns(withRecommendations: boolean): Column[] {
  const base: Column[] = [{ label: 'Property', width: 180 }, { label: 'Code', width: 200 }, { label: 'Figma', width: 200 }, { label: 'Status', width: 140 }];
  return withRecommendations ? [...base, { label: 'Recommendation' }] : base;
}

function cell(name: string, column: Column, children: readonly Child[]): FrameNode {
  const frame = box(name, { direction: 'HORIZONTAL', gap: 6, ...(column.width !== undefined ? { width: column.width } : {}) });
  return append(frame, children);
}

function valueCell(fonts: ReportFonts, column: Column, value: string, color: string | undefined): FrameNode {
  const parts = [...(color ? [swatch(color)] : []), filled(text(fonts, value, { mono: true, size: 12 }))];
  return cell(column.label, column, parts);
}

function placeCells(row: FrameNode, cols: readonly Column[], cells: readonly FrameNode[]): FrameNode {
  cells.forEach((c, i) => {
    row.appendChild(c);
    if (cols[i].width === undefined) c.layoutSizingHorizontal = 'FILL';
  });
  return row;
}

function headerRow(fonts: ReportFonts, cols: readonly Column[]): FrameNode {
  const row = box('Table header', { direction: 'HORIZONTAL', gap: 16, padding: { x: 16, y: 10 }, fill: COLORS.surface });
  const cells = cols.map((c) => cell(c.label, c, [text(fonts, c.label.toUpperCase(), { style: 'Semi Bold', size: 11, color: COLORS.muted })]));
  return placeCells(row, cols, cells);
}

function dataRow(fonts: ReportFonts, cols: readonly Column[], r: ReportRow): FrameNode {
  const row = box(`Row / ${r.property}`, { direction: 'HORIZONTAL', gap: 16, padding: { x: 16, y: 12 } });
  row.strokes = [solid(COLORS.border)];
  row.strokeTopWeight = 1;
  row.strokeBottomWeight = 0;
  row.strokeLeftWeight = 0;
  row.strokeRightWeight = 0;
  const tone = STATUS_TONES[r.status];
  const cells = [
    cell('Property', cols[0], [filled(text(fonts, r.property, { style: 'Medium', size: 13 }))]),
    valueCell(fonts, cols[1], r.code, r.codeColor),
    valueCell(fonts, cols[2], r.figma, r.figmaColor),
    cell('Status', cols[3], [chip(fonts, tone.label, tone)]),
    ...(cols.length > 4 ? [cell('Recommendation', cols[4], [filled(text(fonts, r.recommendation, { size: 12, color: COLORS.zinc }))])] : []),
  ];
  return placeCells(row, cols, cells);
}

export function diffTable(fonts: ReportFonts, rows: readonly ReportRow[], withRecommendations: boolean): FrameNode {
  const heading = withRecommendations ? 'Property differences & recommendations' : 'Property differences';
  const section = box(heading, { direction: 'VERTICAL', gap: 12 });
  const table = box('Table', { direction: 'VERTICAL', radius: 16, stroke: COLORS.border, fill: COLORS.white });
  table.clipsContent = true;
  const cols = columns(withRecommendations);
  const all = [headerRow(fonts, cols), ...rows.map((r) => dataRow(fonts, cols, r))];
  append(table, all.map(filled));
  return append(section, [sectionTitle(fonts, heading), filled(table)]);
}
