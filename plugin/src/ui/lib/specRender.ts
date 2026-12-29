// Draws a simple preview of a component spec (rounded box + label) for the visual comparison.
import type { FigmaSpecProp, SpecField, SpecProp, SpecState, SpecValue } from '../../shared/spec';
import { toPx } from '../../core/units/dimension';
import { parseFontWeight, weightFromStyle } from '../../core/units/fontWeight';

export interface SpecBox {
  readonly width: number;
  readonly height: number;
  readonly radius: number;
  readonly background?: string;
  readonly foreground?: string;
  readonly borderColor?: string;
  readonly borderWidth: number;
  readonly paddingX: number;
  /** Only when the component sets it. */
  readonly paddingY?: number;
  readonly fontFamily: string;
  readonly fontSize: number;
  readonly fontWeight: number;
  readonly opacity: number;
  readonly label: string;
}

export interface RenderedSpec {
  readonly png: Uint8Array;
  readonly width: number;
  readonly height: number;
  readonly image: ImageData;
}

export const SPEC_BOX_DEFAULTS = {
  height: 44,
  radius: 8,
  paddingX: 16,
  fontFamily: 'system-ui, sans-serif',
  fontSize: 16,
  fontWeight: 500,
  label: 'Label',
} as const;

/** Appended after the spec's family so a missing font (e.g. "SF Pro" in a browser) never falls back to a serif. */
export const FALLBACK_FONTS: readonly string[] = ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'];

const GENERIC_FAMILIES = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-sans-serif', 'ui-serif', 'ui-monospace', 'ui-rounded', 'emoji', 'math', 'fangsong']);

/** Quotes a family name unless it is a generic keyword, a vendor keyword (-apple-system) or already quoted. */
function quoteFamily(name: string): string {
  const n = name.trim();
  if (/^["'].*["']$/.test(n) || GENERIC_FAMILIES.has(n.toLowerCase()) || n.startsWith('-')) return n;
  return `"${n.replace(/["\\]/g, '')}"`;
}

const familyKey = (name: string): string => name.replace(/["']/g, '').trim().toLowerCase();

/** CSS font stack: the spec family (or families) first, then the system fallbacks (ending in sans-serif), without duplicates. */
export function fontStack(family: string): string {
  // 'sans-serif' always closes the stack, so it is dropped from the spec's own list.
  const own = family.split(',').map((f) => f.trim()).filter((f) => f !== '' && f.toLowerCase() !== 'sans-serif').map(quoteFamily);
  const seen = new Set(own.map(familyKey));
  const rest = FALLBACK_FONTS.filter((f) => !seen.has(familyKey(f)));
  return [...own, ...rest].join(', ');
}

/** Line height of a label without one of its own, as a share of the font size. */
const LINE_HEIGHT_EM = 1.25;

/** Average glyph advance as a share of the font size, for the auto width estimate. */
const CHAR_WIDTH_EM = 0.6;

type AnyProp = SpecProp | FigmaSpecProp;

function find(props: readonly AnyProp[], field: SpecField, state: SpecState): SpecValue | undefined {
  const exact = props.find((p) => p.field === field && p.state === state && p.value !== undefined);
  return (exact ?? props.find((p) => p.field === field && p.state === 'default' && p.value !== undefined))?.value;
}

function cssColor(v: SpecValue | undefined): string | undefined {
  if (v?.type !== 'color') return undefined;
  const c = (n: number): number => Math.round(Math.min(1, Math.max(0, n)) * 255);
  return `rgba(${c(v.r)}, ${c(v.g)}, ${c(v.b)}, ${Math.min(1, Math.max(0, v.a))})`;
}

function px(v: SpecValue | undefined): number | undefined {
  if (v?.type === 'number') return toPx({ value: v.value, unit: v.unit });
  if (v?.type === 'string' && v.value.trim() !== '' && Number.isFinite(Number(v.value))) return Number(v.value);
  return undefined;
}

function weight(v: SpecValue | undefined): number | undefined {
  if (v?.type === 'string') return parseFontWeight(v.value) ?? px(v) ?? weightFromStyle(v.value);
  return px(v);
}

function opacityOf(v: SpecValue | undefined): number {
  if (v?.type !== 'number') return 1;
  const o = v.unit === '%' ? v.value / 100 : v.value;
  return Math.min(1, Math.max(0, o));
}

/** Pure: a size in px for the values of a state. */
export const sizeOf = (props: readonly AnyProp[], field: SpecField, state: SpecState): number | undefined => px(find(props, field, state));

/** Pure: how large one line of text with the padding around it is, for the values of a state. */
export function contentSize(props: readonly AnyProp[], state: SpecState, label: string): { readonly width: number; readonly height: number } {
  const get = (f: SpecField): number | undefined => sizeOf(props, f, state);
  const fontSize = get('font-size') ?? SPEC_BOX_DEFAULTS.fontSize;
  return {
    width: label.length * fontSize * CHAR_WIDTH_EM + 2 * (get('padding-x') ?? 0),
    height: (get('line-height') ?? fontSize * LINE_HEIGHT_EM) + 2 * (get('padding-y') ?? 0),
  };
}

/** Pure: whether the label fits the box, and if not, whether enough of it does to be worth drawing. */
export function labelFit(box: SpecBox): 'fits' | 'cut' | 'none' {
  if (box.label.length * box.fontSize * CHAR_WIDTH_EM <= box.width) return 'fits';
  return box.width >= 4 * box.fontSize ? 'cut' : 'none';
}

/** Pure: the box to draw for a state (state values fall back to the default state, then to defaults). */
export function specBox(props: readonly AnyProp[], state: SpecState, opts?: { label?: string }): SpecBox {
  const get = (f: SpecField): SpecValue | undefined => find(props, f, state);
  const family = get('font-family');
  const fontSize = px(get('font-size')) ?? SPEC_BOX_DEFAULTS.fontSize;
  const paddingX = px(get('padding-x')) ?? SPEC_BOX_DEFAULTS.paddingX;
  const paddingY = px(get('padding-y'));
  // Without a height of its own the component is as tall as its label and the padding around it.
  const hugged = paddingY === undefined ? undefined : Math.round((px(get('line-height')) ?? fontSize * LINE_HEIGHT_EM) + 2 * paddingY);
  const minHeight = px(get('min-height'));
  const label = opts?.label ?? SPEC_BOX_DEFAULTS.label;
  const autoWidth = Math.ceil(label.length * fontSize * CHAR_WIDTH_EM + 2 * paddingX);
  const optional = {
    background: cssColor(get('background')),
    foreground: cssColor(get('foreground')),
    borderColor: cssColor(get('border-color')),
  };
  return {
    width: px(get('width')) ?? autoWidth,
    // A least height also holds for a height that is set.
    height: Math.max(px(get('height')) ?? hugged ?? minHeight ?? SPEC_BOX_DEFAULTS.height, minHeight ?? 0),
    radius: px(get('radius')) ?? SPEC_BOX_DEFAULTS.radius,
    ...Object.fromEntries(Object.entries(optional).filter(([, v]) => v !== undefined)),
    borderWidth: px(get('border-width')) ?? 0,
    paddingX,
    ...(paddingY === undefined ? {} : { paddingY }),
    fontFamily: family?.type === 'string' && family.value.trim() !== '' ? family.value : SPEC_BOX_DEFAULTS.fontFamily,
    fontSize,
    fontWeight: weight(get('font-weight')) ?? SPEC_BOX_DEFAULTS.fontWeight,
    opacity: opacityOf(get('opacity')),
    label,
  };
}

type Ctx2D = OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D;

interface Surface {
  readonly ctx: Ctx2D;
  toPng(): Promise<Blob>;
}

function createSurface(width: number, height: number): Surface {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D is not available');
    return { ctx, toPng: () => canvas.convertToBlob({ type: 'image/png' }) };
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');
  const toPng = (): Promise<Blob> =>
    new Promise((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not encode the preview as PNG'))), 'image/png');
    });
  return { ctx, toPng };
}

function roundedRect(ctx: Ctx2D, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function draw(ctx: Ctx2D, box: SpecBox, scale: number): void {
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.globalAlpha = box.opacity;
  const bw = box.borderColor ? box.borderWidth : 0;
  roundedRect(ctx, bw / 2, bw / 2, box.width - bw, box.height - bw, box.radius - bw / 2);
  if (box.background) {
    ctx.fillStyle = box.background;
    ctx.fill();
  }
  if (box.borderColor && bw > 0) {
    ctx.strokeStyle = box.borderColor;
    ctx.lineWidth = bw;
    ctx.stroke();
  }
  ctx.fillStyle = box.foreground ?? '#000000';
  ctx.font = `${box.fontWeight} ${box.fontSize}px ${fontStack(box.fontFamily)}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(box.label, box.width / 2, box.height / 2);
}

/** Renders the box at `scale` and returns PNG bytes plus the raw pixels (for pixelDiff). */
export async function renderSpec(box: SpecBox, scale = 2): Promise<RenderedSpec> {
  if (!Number.isFinite(scale) || scale <= 0) throw new Error(`Invalid render scale ${scale}`);
  const width = Math.max(1, Math.round(box.width * scale));
  const height = Math.max(1, Math.round(box.height * scale));
  const surface = createSurface(width, height);
  draw(surface.ctx, box, scale);
  const image = surface.ctx.getImageData(0, 0, width, height);
  const blob = await surface.toPng();
  return { png: new Uint8Array(await blob.arrayBuffer()), width, height, image };
}
