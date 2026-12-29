// Maps a SpecField to the Figma node properties a variable is bound to. Pure.
import type { SpecField } from '../../shared/spec';

export type ScalarNodeField =
  | 'height' | 'width' | 'minHeight' | 'itemSpacing' | 'opacity'
  | 'paddingLeft' | 'paddingRight' | 'paddingTop' | 'paddingBottom'
  | 'cornerRadius' | 'topLeftRadius' | 'topRightRadius' | 'bottomLeftRadius' | 'bottomRightRadius'
  | 'strokeWeight' | 'strokeTopWeight' | 'strokeRightWeight' | 'strokeBottomWeight' | 'strokeLeftWeight';

export type TextNodeField = 'fontFamily' | 'fontSize' | 'fontWeight' | 'lineHeight';

export type BindPlan =
  | { readonly kind: 'scalar'; readonly fields: readonly ScalarNodeField[] }
  | { readonly kind: 'paint'; readonly target: 'fills' | 'strokes' }
  | { readonly kind: 'text-paint' }
  | { readonly kind: 'text'; readonly field: TextNodeField };

export const CORNER_FIELDS: readonly ScalarNodeField[] = ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'];
export const SIDE_STROKE_FIELDS: readonly ScalarNodeField[] = ['strokeTopWeight', 'strokeRightWeight', 'strokeBottomWeight', 'strokeLeftWeight'];

/** Which capabilities the target node has (decides corner vs uniform radius, side vs uniform stroke weight). */
export interface NodeCaps {
  readonly corners: boolean;
  readonly sideStrokes: boolean;
}

const TEXT_FIELDS: Partial<Record<SpecField, TextNodeField>> = {
  'font-family': 'fontFamily',
  'font-size': 'fontSize',
  'font-weight': 'fontWeight',
  'line-height': 'lineHeight',
};

const SIMPLE_SCALARS: Partial<Record<SpecField, readonly ScalarNodeField[]>> = {
  height: ['height'],
  width: ['width'],
  'min-height': ['minHeight'],
  'padding-x': ['paddingLeft', 'paddingRight'],
  'padding-y': ['paddingTop', 'paddingBottom'],
  gap: ['itemSpacing'],
  opacity: ['opacity'],
};

export function bindPlan(field: SpecField, caps: NodeCaps): BindPlan {
  if (field === 'background') return { kind: 'paint', target: 'fills' };
  if (field === 'border-color') return { kind: 'paint', target: 'strokes' };
  if (field === 'foreground') return { kind: 'text-paint' };
  const text = TEXT_FIELDS[field];
  if (text) return { kind: 'text', field: text };
  if (field === 'radius') return { kind: 'scalar', fields: caps.corners ? CORNER_FIELDS : ['cornerRadius'] };
  if (field === 'border-width') return { kind: 'scalar', fields: caps.sideStrokes ? SIDE_STROKE_FIELDS : ['strokeWeight'] };
  return { kind: 'scalar', fields: SIMPLE_SCALARS[field] ?? [] };
}
