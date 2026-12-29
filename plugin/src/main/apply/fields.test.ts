import { describe, expect, it } from 'vitest';
import { bindPlan, CORNER_FIELDS, SIDE_STROKE_FIELDS } from './fields';

const plain = { corners: false, sideStrokes: false };
const rich = { corners: true, sideStrokes: true };

describe('bindPlan', () => {
  it('maps paint fields', () => {
    expect(bindPlan('background', plain)).toEqual({ kind: 'paint', target: 'fills' });
    expect(bindPlan('border-color', plain)).toEqual({ kind: 'paint', target: 'strokes' });
    expect(bindPlan('foreground', plain)).toEqual({ kind: 'text-paint' });
  });
  it('maps text fields', () => {
    expect(bindPlan('font-family', plain)).toEqual({ kind: 'text', field: 'fontFamily' });
    expect(bindPlan('font-size', plain)).toEqual({ kind: 'text', field: 'fontSize' });
    expect(bindPlan('font-weight', plain)).toEqual({ kind: 'text', field: 'fontWeight' });
    expect(bindPlan('line-height', plain)).toEqual({ kind: 'text', field: 'lineHeight' });
  });
  it('uses per-corner radius and per-side strokes when the node has them', () => {
    expect(bindPlan('radius', rich)).toEqual({ kind: 'scalar', fields: CORNER_FIELDS });
    expect(bindPlan('radius', plain)).toEqual({ kind: 'scalar', fields: ['cornerRadius'] });
    expect(bindPlan('border-width', rich)).toEqual({ kind: 'scalar', fields: SIDE_STROKE_FIELDS });
    expect(bindPlan('border-width', plain)).toEqual({ kind: 'scalar', fields: ['strokeWeight'] });
  });
  it('maps layout scalars', () => {
    expect(bindPlan('padding-x', plain)).toEqual({ kind: 'scalar', fields: ['paddingLeft', 'paddingRight'] });
    expect(bindPlan('padding-y', plain)).toEqual({ kind: 'scalar', fields: ['paddingTop', 'paddingBottom'] });
    expect(bindPlan('gap', plain)).toEqual({ kind: 'scalar', fields: ['itemSpacing'] });
    expect(bindPlan('min-height', plain)).toEqual({ kind: 'scalar', fields: ['minHeight'] });
    expect(bindPlan('height', plain)).toEqual({ kind: 'scalar', fields: ['height'] });
    expect(bindPlan('width', plain)).toEqual({ kind: 'scalar', fields: ['width'] });
    expect(bindPlan('opacity', plain)).toEqual({ kind: 'scalar', fields: ['opacity'] });
  });
});
