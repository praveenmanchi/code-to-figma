import { describe, expect, it } from 'vitest';
import { displayP3ToSrgb } from '../units/color';
import { documentToSrgb, srgbToDisplayP3, srgbToDocument, toColorProfile } from './colorProfile';

describe('colorProfile', () => {
  it('srgbToDisplayP3 is the inverse of displayP3ToSrgb', () => {
    const red = srgbToDisplayP3({ r: 1, g: 0, b: 0, a: 1 });
    expect(red.r).toBeCloseTo(0.9175, 3);
    expect(red.g).toBeCloseTo(0.2003, 3);
    expect(red.b).toBeCloseTo(0.1387, 3);
    const back = displayP3ToSrgb(srgbToDisplayP3({ r: 0.2, g: 0.6, b: 0.9, a: 0.5 }));
    expect(back.r).toBeCloseTo(0.2, 4);
    expect(back.g).toBeCloseTo(0.6, 4);
    expect(back.b).toBeCloseTo(0.9, 4);
    expect(back.a).toBe(0.5);
  });
  it('converts only for DISPLAY_P3 documents', () => {
    const c = { r: 1, g: 0, b: 0, a: 1 };
    expect(srgbToDocument(c, 'SRGB')).toBe(c);
    expect(srgbToDocument(c, undefined)).toBe(c);
    expect(documentToSrgb(c, 'LEGACY')).toBe(c);
    expect(srgbToDocument(c, 'DISPLAY_P3').g).toBeGreaterThan(0.1);
  });
  it('narrows unknown profile values', () => {
    expect(toColorProfile('DISPLAY_P3')).toBe('DISPLAY_P3');
    expect(toColorProfile('CMYK')).toBeUndefined();
  });
});
