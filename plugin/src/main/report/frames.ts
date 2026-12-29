// Frames of the detailed report: numbers, pictures and tables in any combination.
import type { ReportCell, ReportFrame, ReportGallery, ReportPayload, ReportPicture, ReportTable, ReportTone } from '../../shared/spec';
import type { ReportFonts } from './fonts';
import { append, box, filled, imageRect, solid, swatch, text } from './nodes';
import type { Child } from './nodes';
import { header, sectionTitle, title } from './sections';
import { COLORS, LAYOUT } from './theme';

const TONES: Readonly<Record<ReportTone, string>> = { good: COLORS.green, warn: COLORS.amber, bad: COLORS.red, muted: COLORS.muted };
const FIRST_COLUMN = 220;
const COLUMN = 160;
const CELL_GAP = 16;
const PER_ROW = 4;
const STAGE = { width: 210, height: 120 } as const;

const toneColor = (tone: ReportTone | undefined, plain: string): string => (tone ? TONES[tone] : plain);

/** Wide enough for the table with the most columns. */
export function frameWidth(frame: ReportFrame): number {
  const columns = Math.max(0, ...(frame.tables ?? []).map((t) => t.columns.length));
  return Math.max(LAYOUT.frameWidth, 2 * LAYOUT.padding + 2 * CELL_GAP + FIRST_COLUMN + (columns - 1) * (COLUMN + CELL_GAP));
}

function statCards(fonts: ReportFonts, stats: NonNullable<ReportFrame['stats']>): FrameNode {
  const cards = stats.map((s) => {
    const card = box(`Stat / ${s.label}`, { direction: 'VERTICAL', gap: 4, padding: 16, fill: COLORS.white, radius: 16, stroke: COLORS.border });
    return filled(append(card, [
      filled(text(fonts, s.label, { style: 'Medium', size: 12, color: COLORS.muted })),
      text(fonts, s.value, { style: 'Semi Bold', size: 28, color: toneColor(s.tone, COLORS.text) }),
    ]));
  });
  return append(box('Stats', { direction: 'HORIZONTAL', gap: 16 }), cards);
}

/** All pictures of a group have one scale, so that sizes can be compared; none is enlarged. */
function groupScale(pictures: readonly ReportPicture[]): number {
  return Math.min(1, ...pictures.filter((p) => p.png && p.width > 0 && p.height > 0).map((p) => Math.min(STAGE.width / p.width, STAGE.height / p.height)));
}

function stage(fonts: ReportFonts, picture: ReportPicture, scale: number): FrameNode {
  const frame = box('Stage', { direction: 'HORIZONTAL', width: STAGE.width, align: 'CENTER' });
  frame.counterAxisSizingMode = 'FIXED';
  frame.resize(STAGE.width, STAGE.height);
  const child = picture.png && picture.width > 0 && picture.height > 0
    ? imageRect(`${picture.label} image`, picture.png, picture.width * scale, picture.height * scale, 0)
    : text(fonts, 'No picture', { size: 12, color: COLORS.muted });
  return append(frame, [child]);
}

function pictureCard(fonts: ReportFonts, picture: ReportPicture, scale: number): FrameNode {
  const card = box(`Picture / ${picture.label}`, { direction: 'VERTICAL', gap: 8, padding: 12, fill: COLORS.surface, radius: 16, stroke: COLORS.border, width: STAGE.width + 24 });
  return append(card, [
    filled(text(fonts, picture.label, { style: 'Semi Bold', size: 12 })),
    stage(fonts, picture, scale),
    ...(picture.caption ? [filled(text(fonts, picture.caption, { size: 11, color: COLORS.muted }))] : []),
  ]);
}

const rowsOf = <T,>(list: readonly T[], size: number): T[][] => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));

function gallery(fonts: ReportFonts, { title: name, note, pictures }: ReportGallery): FrameNode {
  const scale = groupScale(pictures);
  const rows = rowsOf(pictures, PER_ROW).map((group) => {
    const row = append(box('Pictures', { direction: 'HORIZONTAL', gap: 16 }), group.map((p) => pictureCard(fonts, p, scale)));
    row.counterAxisAlignItems = 'MIN';
    return row;
  });
  return append(box(name, { direction: 'VERTICAL', gap: 12 }), [
    sectionTitle(fonts, name),
    ...(note ? [filled(text(fonts, note, { size: 12, color: COLORS.muted }))] : []),
    ...rows,
  ]);
}

function cellNode(fonts: ReportFonts, name: string, cell: ReportCell, first: boolean): FrameNode {
  const value = box('Value', { direction: 'HORIZONTAL', gap: 6 });
  append(value, [
    ...(cell.color ? [swatch(cell.color)] : []),
    filled(text(fonts, cell.text, { size: 12, color: toneColor(cell.tone, COLORS.text), ...(first ? { style: 'Medium' as const } : {}) })),
  ]);
  const frame = box(name, { direction: 'VERTICAL', gap: 2, ...(first ? { width: FIRST_COLUMN } : {}) });
  return append(frame, [filled(value), ...(cell.sub ? [filled(text(fonts, cell.sub, { size: 11, color: COLORS.muted }))] : [])]);
}

function tableRow(name: string, cells: readonly FrameNode[], heading: boolean): FrameNode {
  const row = box(name, { direction: 'HORIZONTAL', gap: CELL_GAP, padding: { x: CELL_GAP, y: 10 }, ...(heading ? { fill: COLORS.surface } : {}) });
  row.counterAxisAlignItems = 'MIN';
  if (!heading) {
    row.strokes = [solid(COLORS.border)];
    row.strokeTopWeight = 1;
    row.strokeBottomWeight = 0;
    row.strokeLeftWeight = 0;
    row.strokeRightWeight = 0;
  }
  return append(row, cells.map((c, i): Child => (i === 0 ? c : filled(c))));
}

function table(fonts: ReportFonts, { title: name, note, columns, rows, empty }: ReportTable): FrameNode {
  const section = append(box(name, { direction: 'VERTICAL', gap: 12 }), [
    sectionTitle(fonts, name),
    ...(note ? [filled(text(fonts, note, { size: 12, color: COLORS.muted }))] : []),
  ]);
  if (rows.length === 0) return append(section, [filled(text(fonts, empty ?? 'Nothing to list.', { size: 13, color: COLORS.muted }))]);
  const grid = box('Table', { direction: 'VERTICAL', radius: 16, stroke: COLORS.border, fill: COLORS.white });
  grid.clipsContent = true;
  const head = tableRow('Table header', columns.map((c, i) => cellNode(fonts, c, { text: c, tone: 'muted' }, i === 0)), true);
  const body = rows.map((r) => tableRow(`Row / ${r[0]?.text ?? ''}`, r.map((c, i) => cellNode(fonts, columns[i] ?? '', c, i === 0)), false));
  return append(section, [filled(append(grid, [head, ...body].map(filled)))]);
}

function reportFrame(fonts: ReportFonts, frame: ReportFrame, generatedAt: string): FrameNode {
  const outer = box(`Report · ${frame.title}`, {
    direction: 'VERTICAL', gap: 32, padding: LAYOUT.padding, fill: COLORS.white, radius: LAYOUT.radius, stroke: COLORS.border, width: frameWidth(frame),
  });
  return append(outer, [
    filled(header(fonts, generatedAt, 'Code → Figma report')),
    title(fonts, frame.title),
    ...(frame.subtitle ? [filled(text(fonts, frame.subtitle, { size: 13, color: COLORS.muted }))] : []),
    ...(frame.stats && frame.stats.length > 0 ? [filled(statCards(fonts, frame.stats))] : []),
    ...(frame.galleries ?? []).map((g) => filled(gallery(fonts, g))),
    ...(frame.tables ?? []).map((t) => filled(table(fonts, t))),
  ]);
}

export function buildFrames(fonts: ReportFonts, payload: ReportPayload): FrameNode[] {
  return (payload.frames ?? []).map((f) => reportFrame(fonts, f, payload.generatedAt));
}
