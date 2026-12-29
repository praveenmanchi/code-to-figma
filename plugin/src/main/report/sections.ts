// Report sections above the table: header, title, chips, stat cards, visual comparison, footer.
import type { ReportItem } from '../../shared/spec';
import type { ReportFonts } from './fonts';
import { append, box, chip, filled, imageRect, solid, text } from './nodes';
import { COLORS, formatDate, STAT_TONES } from './theme';

/** A plain 20×20 rounded square (a rectangle, not an empty auto-layout frame that would collapse when hugging). */
function logo(): RectangleNode {
  const rect = figma.createRectangle();
  rect.name = 'Logo';
  rect.resize(20, 20);
  rect.cornerRadius = 6;
  rect.fills = [solid(COLORS.brand)];
  return rect;
}

export function header(fonts: ReportFonts, generatedAt: string, name?: string): FrameNode {
  const left = box('Brand', { direction: 'HORIZONTAL', gap: 8 });
  append(left, [logo(), text(fonts, name ?? 'Code → Figma audit', { style: 'Medium', size: 13, color: COLORS.muted })]);
  const meta = text(fonts, `Generated ${formatDate(generatedAt)}${name ? '' : ' · ChangeSet v1'}`, { size: 12, color: COLORS.muted });
  return append(box('Header', { direction: 'HORIZONTAL', align: 'SPACE_BETWEEN' }), [left, meta]);
}

export function title(fonts: ReportFonts, value: string): TextNode {
  const node = text(fonts, value, { style: 'Bold', size: 32 });
  node.name = 'Title';
  return node;
}

export function chips(fonts: ReportFonts, item: ReportItem): FrameNode {
  const row = box('Chips', { direction: 'HORIZONTAL', gap: 8 });
  const similarity =
    item.similarity !== undefined
      ? [chip(fonts, `Similarity ${Math.round(item.similarity)}%`, { fg: COLORS.green, bg: COLORS.greenBg })]
      : [];
  return append(row, [
    chip(fonts, item.codeLabel, { fg: COLORS.white, bg: COLORS.text }),
    chip(fonts, item.figmaLabel, { fg: COLORS.violet, bg: COLORS.violetBg }),
    chip(fonts, item.targetLabel, { fg: COLORS.brandText, bg: COLORS.brandBg }),
    ...similarity,
  ]);
}

export function stats(fonts: ReportFonts, counts: ReportItem['counts']): FrameNode {
  const row = box('Stats', { direction: 'HORIZONTAL', gap: 16 });
  const cards = STAT_TONES.map((tone) => {
    const card = box(`Stat / ${tone.label}`, { direction: 'VERTICAL', gap: 4, padding: 16, fill: COLORS.white, radius: 16, stroke: COLORS.border });
    append(card, [
      text(fonts, tone.label, { style: 'Medium', size: 12, color: COLORS.muted }),
      text(fonts, String(counts[tone.key]), { style: 'Semi Bold', size: 28, color: tone.fg }),
    ]);
    return filled(card);
  });
  return append(row, cards);
}

function sectionTitle(fonts: ReportFonts, value: string): TextNode {
  return text(fonts, value, { style: 'Semi Bold', size: 16 });
}

const VISUALS = [
  { label: 'CODE', key: 'codePng' },
  { label: 'FIGMA', key: 'figmaPng' },
  { label: 'DIFF', key: 'diffPng' },
] as const;

export function visuals(fonts: ReportFonts, item: ReportItem): FrameNode {
  const section = box('Visual comparison', { direction: 'VERTICAL', gap: 12 });
  const row = box('Renders', { direction: 'HORIZONTAL', gap: 16 });
  const cards = VISUALS.map(({ label, key }) => {
    const card = box(`Render / ${label}`, { direction: 'VERTICAL', gap: 8, padding: 12, fill: COLORS.surface, radius: 16, stroke: COLORS.border });
    const image = imageRect(`${label} image`, item[key], 316, 200);
    append(card, [text(fonts, label, { style: 'Semi Bold', size: 11, color: COLORS.muted }), filled(image)]);
    return filled(card);
  });
  append(row, cards);
  return append(section, [sectionTitle(fonts, 'Visual comparison'), filled(row)]);
}

export function footer(fonts: ReportFonts, source: string): TextNode {
  const node = text(fonts, source, { size: 11, color: COLORS.muted });
  node.name = 'Source';
  return node;
}

export function unmatchedList(fonts: ReportFonts, names: readonly string[]): FrameNode {
  const section = box('Unmatched components', { direction: 'VERTICAL', gap: 8, padding: 24, fill: COLORS.surface, radius: 16, stroke: COLORS.border });
  const lines = names.length > 0 ? names.map((n) => filled(text(fonts, `• ${n}`, { size: 13 }))) : [filled(text(fonts, 'Every component was matched.', { size: 13, color: COLORS.muted }))];
  return append(section, [sectionTitle(fonts, `Unmatched components (${names.length})`), ...lines]);
}

export { sectionTitle };
