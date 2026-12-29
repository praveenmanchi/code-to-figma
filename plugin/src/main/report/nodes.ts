// Small node builders for the report: auto-layout frames, text, chips, swatches, image cards.
import type { InterStyle, ReportFonts } from './fonts';
import { COLORS, rgb } from './theme';
import type { Tone } from './theme';

export const solid = (hex: string): SolidPaint => ({ type: 'SOLID', color: rgb(hex) });

export interface BoxOptions {
  readonly direction: 'HORIZONTAL' | 'VERTICAL';
  readonly gap?: number;
  readonly padding?: number | { readonly x: number; readonly y: number };
  readonly fill?: string;
  readonly radius?: number;
  readonly stroke?: string;
  /** Fixed width; otherwise the frame hugs its content. */
  readonly width?: number;
  readonly align?: 'MIN' | 'CENTER' | 'SPACE_BETWEEN';
}

function applyPadding(frame: FrameNode, padding: BoxOptions['padding']): void {
  const p = typeof padding === 'number' ? { x: padding, y: padding } : padding ?? { x: 0, y: 0 };
  frame.paddingLeft = p.x;
  frame.paddingRight = p.x;
  frame.paddingTop = p.y;
  frame.paddingBottom = p.y;
}

/** An auto-layout frame (hugs height; fixed width when given). */
export function box(name: string, opts: BoxOptions): FrameNode {
  const frame = figma.createFrame();
  frame.name = name;
  frame.layoutMode = opts.direction;
  frame.itemSpacing = opts.gap ?? 0;
  applyPadding(frame, opts.padding);
  frame.fills = opts.fill ? [solid(opts.fill)] : [];
  frame.cornerRadius = opts.radius ?? 0;
  if (opts.stroke) {
    frame.strokes = [solid(opts.stroke)];
    frame.strokeWeight = 1;
  }
  if (opts.width !== undefined) frame.resize(opts.width, 10);
  frame.primaryAxisSizingMode = opts.direction === 'VERTICAL' || opts.width === undefined ? 'AUTO' : 'FIXED';
  frame.counterAxisSizingMode = opts.direction === 'HORIZONTAL' || opts.width === undefined ? 'AUTO' : 'FIXED';
  frame.primaryAxisAlignItems = opts.align ?? 'MIN';
  frame.counterAxisAlignItems = opts.direction === 'HORIZONTAL' ? 'CENTER' : 'MIN';
  return frame;
}

export interface TextOptions {
  readonly style?: InterStyle;
  readonly size?: number;
  readonly color?: string;
  readonly mono?: boolean;
}

export function text(fonts: ReportFonts, characters: string, opts: TextOptions = {}): TextNode {
  const node = figma.createText();
  node.fontName = opts.mono ? fonts.mono : fonts.inter(opts.style ?? 'Regular');
  node.fontSize = opts.size ?? 13;
  node.characters = characters;
  node.fills = [solid(opts.color ?? COLORS.text)];
  return node;
}

/** A child to append; `fill` stretches it across the parent's width (text then wraps). */
export type Child = SceneNode | { readonly node: FrameNode | TextNode | RectangleNode; readonly fill: true };

export const filled = (node: FrameNode | TextNode | RectangleNode): Child => ({ node, fill: true });

/**
 * Appends children in order to an auto-layout parent. Plugin API rules: "FILL" is only valid on children of
 * auto-layout frames, so it is set after appendChild; filled text gets textAutoResize HEIGHT so it wraps at the
 * parent's width instead of growing sideways.
 */
export function append(parent: FrameNode, children: readonly Child[]): FrameNode {
  children.forEach((child) => {
    if (!('fill' in child)) {
      parent.appendChild(child);
      return;
    }
    parent.appendChild(child.node);
    if (child.node.type === 'TEXT') child.node.textAutoResize = 'HEIGHT';
    child.node.layoutSizingHorizontal = 'FILL';
  });
  return parent;
}

export function chip(fonts: ReportFonts, label: string, tone: Pick<Tone, 'fg' | 'bg'>): FrameNode {
  const frame = box(`Chip / ${label}`, { direction: 'HORIZONTAL', padding: { x: 10, y: 4 }, fill: tone.bg, radius: 999 });
  return append(frame, [text(fonts, label, { style: 'Medium', size: 11, color: tone.fg })]);
}

export function swatch(hex: string): RectangleNode {
  const rect = figma.createRectangle();
  rect.name = `Swatch ${hex}`;
  rect.resize(14, 14);
  rect.cornerRadius = 4;
  rect.fills = [solid(hex)];
  rect.strokes = [solid(COLORS.border)];
  rect.strokeWeight = 1;
  return rect;
}

/** Image fill for PNG bytes, or undefined when Figma rejects them (over 4096 px a side, or not a valid image). */
function imagePaint(png: Uint8Array): ImagePaint | undefined {
  try {
    return { type: 'IMAGE', scaleMode: 'FIT', imageHash: figma.createImage(png).hash };
  } catch {
    return undefined;
  }
}

/** A rectangle showing PNG bytes scaled to fit, or a grey placeholder when there are none or they are unusable. */
export function imageRect(name: string, png: Uint8Array | undefined, width: number, height: number, radius = 12): RectangleNode {
  const rect = figma.createRectangle();
  rect.name = name;
  rect.resize(width, height);
  rect.cornerRadius = radius;
  const image = png ? imagePaint(png) : undefined;
  rect.fills = image ? [image] : [solid(COLORS.zincBg)];
  return rect;
}
