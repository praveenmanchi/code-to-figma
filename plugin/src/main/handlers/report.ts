// Places the audit report ("07 · Canvas report") on a page, to the right of existing content.
import type { ReportOptions, ReportPayload } from '../../shared/spec';
import type { ReportFonts } from '../report/fonts';
import { buildPerComponent, buildSingle } from '../report/build';
import { loadReportFonts } from '../report/fonts';
import { LAYOUT, startX } from '../report/theme';
import { parseReportPayload } from '../report/validate';

export const DEFAULT_PAGE_NAME = 'Audits';

async function resolvePage(options: ReportOptions): Promise<{ page: PageNode; created: boolean }> {
  if (options.pageId !== undefined) {
    const node = await figma.getNodeByIdAsync(options.pageId);
    if (!node || node.type !== 'PAGE') throw new Error('The chosen page no longer exists. Pick another page or create a new one.');
    return { page: node, created: false };
  }
  const page = figma.createPage();
  page.name = options.pageName.trim() || DEFAULT_PAGE_NAME;
  return { page, created: true };
}

interface Placement {
  readonly page: PageNode;
  readonly created: boolean;
  readonly previousPage: PageNode;
  readonly existing: ReadonlySet<string>;
}

/** Undoes a failed placement: removes every node this call added (and the page if it made one), restores the page. */
async function rollback(p: Placement): Promise<void> {
  p.page.children.filter((n) => !p.existing.has(n.id)).forEach((n) => n.remove());
  if (p.previousPage !== p.page) await figma.setCurrentPageAsync(p.previousPage);
  if (p.created) p.page.remove();
}

function position(frames: readonly FrameNode[], x0: number): void {
  frames.reduce((x, frame) => {
    frame.x = x;
    frame.y = 0;
    return x + frame.width + LAYOUT.frameGap;
  }, x0);
}

function build(fonts: ReportFonts, valid: ReportPayload): FrameNode[] {
  return valid.options.layout === 'single' ? buildSingle(fonts, valid) : buildPerComponent(fonts, valid);
}

export async function placeReport(payload: ReportPayload): Promise<{ pageId: string; frameIds: string[] }> {
  const valid = parseReportPayload(payload);
  const fonts = await loadReportFonts();
  const previousPage = figma.currentPage;
  const { page, created } = await resolvePage(valid.options);
  // dynamic-page: a non-current page's children may only be read after it is loaded.
  await figma.setCurrentPageAsync(page);
  const placement: Placement = { page, created, previousPage, existing: new Set(page.children.map((n) => n.id)) };
  try {
    const x0 = startX(page.children);
    const frames = build(fonts, valid);
    position(frames, x0);
    page.selection = frames;
    figma.viewport.scrollAndZoomIntoView(frames);
    // One undo step for the whole report, separate from the next Apply.
    figma.commitUndo();
    return { pageId: page.id, frameIds: frames.map((f) => f.id) };
  } catch (error: unknown) {
    await rollback(placement);
    throw error;
  }
}
