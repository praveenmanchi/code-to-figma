// Pictures for the detailed report: the real component where there is one, else the drawing from its values.
import { missingVariantText } from '../variables/missingText';
import type { ReportGallery, ReportPicture } from '../../../shared/spec';
import type { SpecBox } from '../../lib/specRender';
import { renderSpec } from '../../lib/specRender';
import type { FigmaPictures } from '../../render/figmaPictures';
import { settled } from '../../render/picture';
import type { Picture, PictureState } from '../../render/picture';
import type { Pictures } from '../../render/pictures';
import { picturePng, pngBytes } from '../../render/png';
import { errorText } from '../loadable';
import type { ModeColumn, VariablesView } from '../variables/types';
import { pictureRows } from './rows';

/** More would make one component's report very long. The report says how many are left out. */
export const MAX_PICTURED = 6;

export interface PictureSources {
  readonly figma: FigmaPictures;
  /** Absent when web code cannot be run. */
  readonly code?: Pictures;
}

const px = (n: number): string => String(Math.round(n * 10) / 10);
const sizeText = (s: { readonly width: number; readonly height: number }): string => `${px(s.width)} × ${px(s.height)} px`;

async function drawn(label: string, box: SpecBox, why: string): Promise<ReportPicture> {
  const size = { width: box.width, height: box.height };
  try {
    return { label, ...size, caption: `${sizeText(box)}. ${why}`, png: (await renderSpec(box)).png };
  } catch (e: unknown) {
    return { label, ...size, caption: `No picture could be made. ${errorText(e)}` };
  }
}

const exported = (label: string, p: Picture, image: string): ReportPicture => ({
  label, png: pngBytes(image), width: p.bounds?.width ?? p.width, height: p.bounds?.height ?? p.height, caption: [`${sizeText(p)}. Exported by Figma.`, ...p.notes].join(' '),
});

async function figmaPicture(label: string, column: ModeColumn, figma: FigmaPictures): Promise<ReportPicture> {
  const request = column.figmaPicture;
  const state = request && (await settled<PictureState>(() => figma.get(request), figma.subscribe));
  if (state?.status === 'ready' && state.snapshot.images.all) return exported(label, state.snapshot, state.snapshot.images.all);
  return drawn(label, column.figma.box, `Drawn from its values.${state?.status === 'failed' ? ` ${state.reason}` : ''}`);
}

async function codePicture(column: ModeColumn, code: Pictures | undefined): Promise<ReportPicture> {
  const label = `Code · ${column.sourceLabel}`;
  const { run } = column;
  const files = run && code?.filesOf(run.sourceId);
  if (!run || !files || !code) return drawn(label, column.code.box, 'Drawn from the values in code.');
  const state = await settled<PictureState>(() => code.renderer.get(files, run.request), code.renderer.subscribe);
  if (state?.status !== 'ready') return drawn(label, column.code.box, `Drawn from the values in code. ${state?.status === 'failed' ? state.reason : ''}`.trim());
  try {
    return { label, ...(await picturePng(state.snapshot)), caption: `${sizeText(state.snapshot)}. Your real component.` };
  } catch (e: unknown) {
    return drawn(label, column.code.box, `Drawn from the values in code. ${errorText(e)}`);
  }
}

async function galleryOf(view: VariablesView, { figma, code }: PictureSources): Promise<ReportGallery> {
  // When all folders share a mode there is one picture in Figma; else every folder has its own above it.
  const oneMode = new Set(view.columns.map((c) => JSON.stringify(c.figmaPicture))).size === 1;
  const [figmaSide, codeSide] = await Promise.all([
    Promise.all((oneMode ? view.columns.slice(0, 1) : view.columns).map((c) => figmaPicture(oneMode ? 'Figma' : `Figma · ${c.modeName}`, c, figma))),
    Promise.all(view.columns.map((c) => codePicture(c, code))),
  ]);
  const missing = view.columns.filter((c) => c.missingVariant.length > 0).map((c) => missingVariantText(c.sourceLabel, c.missingVariant, c.otherNames));
  return { title: view.variant.label, rows: pictureRows(figmaSide, codeSide), ...(missing.length > 0 ? { note: missing.join(' ') } : {}) };
}

export async function galleriesOf(views: readonly VariablesView[], sources: PictureSources): Promise<ReportGallery[]> {
  const out: ReportGallery[] = [];
  for (const view of views.slice(0, MAX_PICTURED)) out.push(await galleryOf(view, sources));
  return out;
}
