// Pixel comparison of two renders (pixelmatch idea, no dependency).
import type { PixelDiffResult } from '../../shared/spec';
import { antialiased, colorDelta, MAX_YIQ_DELTA } from './pixelColor';

export interface RgbaImage {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;
}

export interface PixelDiffOptions {
  /** 0–1 matching threshold; smaller is more sensitive. Default 0.1. */
  readonly threshold?: number;
  /** Count anti-aliased pixels as differences. Default false (they are detected and ignored). */
  readonly includeAA?: boolean;
}

const DEFAULT_THRESHOLD = 0.1;
const FADE = 0.1;

function validate(img: RgbaImage, label: string): void {
  const okSize = Number.isInteger(img.width) && Number.isInteger(img.height) && img.width >= 0 && img.height >= 0;
  if (!okSize) throw new Error(`Image ${label} has an invalid size ${img.width}×${img.height}`);
  if (img.data.length !== img.width * img.height * 4) {
    throw new Error(`Image ${label} data length ${img.data.length} does not match ${img.width}×${img.height}×4`);
  }
}

/** Copies the image centred onto a transparent canvas (transparent blends to white when compared). */
export function centerOnCanvas(img: RgbaImage, width: number, height: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(width * height * 4);
  const ox = Math.floor((width - img.width) / 2);
  const oy = Math.floor((height - img.height) / 2);
  for (let y = 0; y < img.height; y += 1) {
    const src = y * img.width * 4;
    out.set(img.data.subarray(src, src + img.width * 4), ((y + oy) * width + ox) * 4);
  }
  return out;
}

function writeGray(out: Uint8ClampedArray, img: Uint8ClampedArray, i: number): void {
  const a = (img[i + 3] / 255) * FADE;
  const y = img[i] * 0.29889531 + img[i + 1] * 0.58662247 + img[i + 2] * 0.11448223;
  const v = 255 + (y - 255) * a;
  out.set([v, v, v, 255], i);
}

function clampThreshold(t: number | undefined): number {
  if (t === undefined || !Number.isFinite(t)) return DEFAULT_THRESHOLD;
  return Math.min(1, Math.max(0, t));
}

/**
 * Compares two RGBA images centred on a canvas of the larger width × height. Diff image: unchanged pixels are a
 * faded grey of `a`, changed pixels red, ignored anti-aliased pixels yellow.
 */
export function pixelDiff(a: RgbaImage, b: RgbaImage, opts?: PixelDiffOptions): PixelDiffResult {
  validate(a, 'a');
  validate(b, 'b');
  const width = Math.max(a.width, b.width);
  const height = Math.max(a.height, b.height);
  const img1 = centerOnCanvas(a, width, height);
  const img2 = centerOnCanvas(b, width, height);
  const diff = new Uint8ClampedArray(width * height * 4);
  const t = clampThreshold(opts?.threshold);
  const maxDelta = MAX_YIQ_DELTA * t * t;
  let changed = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      const delta = colorDelta(img1, img2, i, i);
      if (Math.abs(delta) <= maxDelta) writeGray(diff, img1, i);
      else if (!opts?.includeAA && (antialiased(img1, x, y, width, height, img2) || antialiased(img2, x, y, width, height, img1))) {
        diff.set([255, 255, 0, 255], i);
      } else {
        diff.set([255, 0, 0, 255], i);
        changed += 1;
      }
    }
  }
  const total = width * height;
  const changedRatio = total === 0 ? 0 : changed / total;
  return { width, height, changedRatio, similarity: Math.round((1 - changedRatio) * 100), diff };
}
