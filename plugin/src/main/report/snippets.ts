// "Code snippets" section: one mono block per code excerpt (file name + line, then the source text).
import type { ReportItem } from '../../shared/spec';
import type { ReportFonts } from './fonts';
import { append, box, filled, text } from './nodes';
import { sectionTitle } from './sections';
import { COLORS } from './theme';

type Snippet = NonNullable<ReportItem['snippets']>[number];

function snippetBlock(fonts: ReportFonts, snippet: Snippet): FrameNode {
  const block = box(`Snippet / ${snippet.label}`, { direction: 'VERTICAL', gap: 6, padding: { x: 16, y: 12 }, fill: COLORS.surface, radius: 12, stroke: COLORS.border });
  return append(block, [
    filled(text(fonts, snippet.label, { style: 'Medium', size: 11, color: COLORS.muted })),
    filled(text(fonts, snippet.code, { mono: true, size: 12 })),
  ]);
}

export function codeSnippets(fonts: ReportFonts, snippets: readonly Snippet[]): FrameNode {
  const section = box('Code snippets', { direction: 'VERTICAL', gap: 12 });
  return append(section, [sectionTitle(fonts, 'Code snippets'), ...snippets.map((s) => filled(snippetBlock(fonts, s)))]);
}
