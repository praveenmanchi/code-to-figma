// Assembles report frames from sections: one frame per item, or a single tall frame with every item.
import type { ReportItem, ReportOptions, ReportPayload } from '../../shared/spec';
import type { ReportFonts } from './fonts';
import { append, box, filled } from './nodes';
import type { Child } from './nodes';
import { chips, footer, header, stats, title, unmatchedList, visuals } from './sections';
import { codeSnippets } from './snippets';
import { diffTable } from './table';
import { COLORS, LAYOUT } from './theme';

export function reportFrame(name: string): FrameNode {
  return box(name, {
    direction: 'VERTICAL',
    gap: LAYOUT.gap,
    padding: LAYOUT.padding,
    fill: COLORS.white,
    radius: LAYOUT.radius,
    stroke: COLORS.border,
    width: LAYOUT.frameWidth,
  });
}

/** The sections of one item, in wireframe order, honouring the report options. */
export function itemSections(fonts: ReportFonts, item: ReportItem, options: ReportOptions): Child[] {
  const showTable = options.diffTable || options.recommendations;
  return [
    title(fonts, item.title),
    chips(fonts, item),
    filled(stats(fonts, item.counts)),
    ...(options.renders ? [filled(visuals(fonts, item))] : []),
    ...(showTable ? [filled(diffTable(fonts, item.rows, options.recommendations))] : []),
    ...(options.snippets && item.snippets && item.snippets.length > 0 ? [filled(codeSnippets(fonts, item.snippets))] : []),
    footer(fonts, item.source),
  ];
}

/** Per-component layout: one frame per item (plus an unmatched frame when asked). */
export function buildPerComponent(fonts: ReportFonts, payload: ReportPayload): FrameNode[] {
  const frames = payload.items.map((item) =>
    append(reportFrame(`Audit · ${item.title}`), [filled(header(fonts, payload.generatedAt)), ...itemSections(fonts, item, payload.options)]),
  );
  if (!payload.options.unmatched) return frames;
  const unmatched = append(reportFrame('Audit · Unmatched'), [filled(header(fonts, payload.generatedAt)), filled(unmatchedList(fonts, payload.unmatched))]);
  return [...frames, unmatched];
}

/** Single layout: one tall frame, header once, then every item and the unmatched list. */
export function buildSingle(fonts: ReportFonts, payload: ReportPayload): FrameNode[] {
  const frame = reportFrame('Code → Figma audit');
  const items = payload.items.flatMap((item) => itemSections(fonts, item, payload.options));
  const unmatched = payload.options.unmatched ? [filled(unmatchedList(fonts, payload.unmatched))] : [];
  return [append(frame, [filled(header(fonts, payload.generatedAt)), ...items, ...unmatched])];
}
