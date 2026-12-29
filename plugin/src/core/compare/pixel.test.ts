import { describe, expect, it } from 'vitest';
import { centerOnCanvas, pixelDiff, type RgbaImage } from './pixel';
import { antialiased, colorDelta, hasManySiblings, MAX_YIQ_DELTA } from './pixelColor';

type Px = readonly [number, number, number, number];
const WHITE: Px = [255, 255, 255, 255];
const BLACK: Px = [0, 0, 0, 255];
const RED: Px = [255, 0, 0, 255];

function solid(width: number, height: number, px: Px): RgbaImage {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i += 1) data.set(px, i * 4);
  return { width, height, data };
}
function withPixel(img: RgbaImage, x: number, y: number, px: Px): RgbaImage {
  const data = new Uint8ClampedArray(img.data);
  data.set(px, (y * img.width + x) * 4);
  return { ...img, data };
}
function pixelAt(data: Uint8ClampedArray, width: number, x: number, y: number): number[] {
  const i = (y * width + x) * 4;
  return [...data.slice(i, i + 4)];
}

describe('pixelDiff', () => {
  it('reports identical images as 100% similar with a faded grey diff', () => {
    const img = solid(4, 3, BLACK);
    const r = pixelDiff(img, solid(4, 3, BLACK));
    expect(r).toMatchObject({ width: 4, height: 3, changedRatio: 0, similarity: 100 });
    const [g] = pixelAt(r.diff, 4, 0, 0);
    expect(g).toBe(230);
    expect(r.diff.length).toBe(4 * 3 * 4);
  });

  it('counts changed pixels and paints them red', () => {
    const a = solid(4, 4, WHITE);
    const b = withPixel(withPixel(a, 0, 0, BLACK), 3, 3, BLACK);
    const r = pixelDiff(a, b);
    expect(r.changedRatio).toBeCloseTo(2 / 16);
    expect(r.similarity).toBe(88);
    expect(pixelAt(r.diff, 4, 0, 0)).toEqual([255, 0, 0, 255]);
    expect(pixelAt(r.diff, 4, 1, 1)).toEqual([255, 255, 255, 255]);
  });

  it('centres differently sized images on a white canvas', () => {
    const r = pixelDiff(solid(2, 2, WHITE), solid(4, 4, WHITE));
    expect(r).toMatchObject({ width: 4, height: 4, changedRatio: 0 });
    const r2 = pixelDiff(solid(2, 2, BLACK), solid(4, 4, WHITE));
    expect(r2.changedRatio).toBeCloseTo(4 / 16);
    expect(pixelAt(r2.diff, 4, 1, 1)).toEqual([255, 0, 0, 255]);
    expect(pixelAt(r2.diff, 4, 0, 0)).toEqual([255, 255, 255, 255]);
  });

  it('treats transparent pixels as white', () => {
    expect(pixelDiff(solid(3, 3, [0, 0, 0, 0]), solid(3, 3, WHITE)).changedRatio).toBe(0);
    expect(pixelDiff(solid(3, 3, [0, 0, 0, 128]), solid(3, 3, WHITE)).changedRatio).toBe(1);
  });

  it('honours the threshold (clamped to 0–1, invalid → default)', () => {
    const a = solid(2, 2, [200, 200, 200, 255]);
    const b = solid(2, 2, [190, 190, 190, 255]);
    expect(pixelDiff(a, b, { threshold: 0.1 }).changedRatio).toBe(0);
    expect(pixelDiff(a, b, { threshold: 0 }).changedRatio).toBe(1);
    expect(pixelDiff(a, b, { threshold: -3 }).changedRatio).toBe(1);
    expect(pixelDiff(a, solid(2, 2, BLACK), { threshold: 5 }).changedRatio).toBe(0);
    expect(pixelDiff(a, b, { threshold: Number.NaN }).changedRatio).toBe(0);
  });

  it('ignores anti-aliased pixels unless includeAA', () => {
    // A vertical black/white edge with one grey anti-aliasing column in image b.
    const make = (mid: Px): RgbaImage => {
      let img = solid(5, 5, WHITE);
      for (let y = 0; y < 5; y += 1) {
        img = withPixel(img, 0, y, BLACK);
        img = withPixel(img, 1, y, BLACK);
        img = withPixel(img, 2, y, mid);
      }
      return img;
    };
    const a = make(WHITE);
    const b = withPixel(make(WHITE), 2, 2, [128, 128, 128, 255]);
    const ignored = pixelDiff(a, b);
    expect(ignored.changedRatio).toBe(0);
    expect(pixelAt(ignored.diff, 5, 2, 2)).toEqual([255, 255, 0, 255]);
    expect(pixelDiff(a, b, { includeAA: true }).changedRatio).toBeCloseTo(1 / 25);
  });

  it('handles empty images', () => {
    const empty = { width: 0, height: 0, data: new Uint8ClampedArray(0) };
    expect(pixelDiff(empty, empty)).toMatchObject({ width: 0, height: 0, changedRatio: 0, similarity: 100 });
  });

  it('rejects malformed images', () => {
    expect(() => pixelDiff({ width: 2, height: 2, data: new Uint8ClampedArray(3) }, solid(2, 2, WHITE))).toThrow(/data length/);
    expect(() => pixelDiff(solid(1, 1, WHITE), { width: 1.5, height: 1, data: new Uint8ClampedArray(4) })).toThrow(/invalid size/);
    expect(() => pixelDiff(solid(1, 1, WHITE), { width: -1, height: 1, data: new Uint8ClampedArray(0) })).toThrow(/invalid size/);
  });

  it('does not mutate its inputs', () => {
    const a = solid(2, 2, WHITE);
    const b = solid(2, 2, RED);
    const copyA = new Uint8ClampedArray(a.data);
    pixelDiff(a, b);
    expect(a.data).toEqual(copyA);
  });
});

describe('pixelColor helpers', () => {
  it('colorDelta is 0 for equal pixels, signed by brightness, y-only on request', () => {
    const w = new Uint8ClampedArray(WHITE);
    const k = new Uint8ClampedArray(BLACK);
    expect(colorDelta(w, w, 0, 0)).toBe(0);
    expect(colorDelta(w, k, 0, 0)).toBeLessThan(0);
    expect(colorDelta(k, w, 0, 0)).toBeGreaterThan(0);
    expect(Math.abs(colorDelta(k, w, 0, 0))).toBeGreaterThan(30000);
    expect(Math.abs(colorDelta(k, w, 0, 0))).toBeLessThanOrEqual(MAX_YIQ_DELTA);
    expect(colorDelta(w, k, 0, 0, true)).toBeCloseTo(255, 0);
  });

  it('hasManySiblings and antialiased on flat areas', () => {
    const flat = solid(3, 3, WHITE).data;
    expect(hasManySiblings(flat, 1, 1, 3, 3)).toBe(true);
    const noisy = new Uint8ClampedArray(9 * 4);
    for (let i = 0; i < 9; i += 1) noisy.set([i * 20, i * 7, i * 3, 255], i * 4);
    expect(hasManySiblings(noisy, 1, 1, 3, 3)).toBe(false);
    expect(antialiased(flat, 1, 1, 3, 3, flat)).toBe(false);
    expect(antialiased(noisy, 1, 1, 3, 3, noisy)).toBe(false);
  });

  it('centerOnCanvas places the image in the middle', () => {
    const out = centerOnCanvas(solid(1, 1, RED), 3, 3);
    expect(pixelAt(out, 3, 1, 1)).toEqual([...RED]);
    expect(pixelAt(out, 3, 0, 0)).toEqual([0, 0, 0, 0]);
  });
});
