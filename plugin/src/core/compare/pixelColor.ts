// YIQ colour delta and anti-aliasing detection (the pixelmatch approach), on RGBA byte buffers.

export const MAX_YIQ_DELTA = 35215;

function blend(c: number, a: number): number {
  return 255 + (c - 255) * a;
}

function rgb2y(r: number, g: number, b: number): number {
  return r * 0.29889531 + g * 0.58662247 + b * 0.11448223;
}
function rgb2i(r: number, g: number, b: number): number {
  return r * 0.59597799 - g * 0.2741761 - b * 0.32180189;
}
function rgb2q(r: number, g: number, b: number): number {
  return r * 0.21147017 - g * 0.52261711 + b * 0.31114694;
}

function blended(img: Uint8ClampedArray, k: number): readonly [number, number, number] {
  const a = img[k + 3] / 255;
  return a < 1 ? [blend(img[k], a), blend(img[k + 1], a), blend(img[k + 2], a)] : [img[k], img[k + 1], img[k + 2]];
}

/**
 * Perceptual delta between pixel k of img1 and pixel m of img2, alpha blended onto white.
 * Signed: negative when the first pixel is brighter. With yOnly, returns the brightness difference only.
 */
export function colorDelta(img1: Uint8ClampedArray, img2: Uint8ClampedArray, k: number, m: number, yOnly = false): number {
  if (img1[k] === img2[m] && img1[k + 1] === img2[m + 1] && img1[k + 2] === img2[m + 2] && img1[k + 3] === img2[m + 3]) {
    return 0;
  }
  const [r1, g1, b1] = blended(img1, k);
  const [r2, g2, b2] = blended(img2, m);
  const y1 = rgb2y(r1, g1, b1);
  const y2 = rgb2y(r2, g2, b2);
  const y = y1 - y2;
  if (yOnly) return y;
  const i = rgb2i(r1, g1, b1) - rgb2i(r2, g2, b2);
  const q = rgb2q(r1, g1, b1) - rgb2q(r2, g2, b2);
  const delta = 0.5053 * y * y + 0.299 * i * i + 0.1957 * q * q;
  return y1 > y2 ? -delta : delta;
}

interface Box {
  readonly x0: number;
  readonly y0: number;
  readonly x2: number;
  readonly y2: number;
  readonly edge: number;
}

function box(x: number, y: number, width: number, height: number): Box {
  const x0 = Math.max(x - 1, 0);
  const y0 = Math.max(y - 1, 0);
  const x2 = Math.min(x + 1, width - 1);
  const y2 = Math.min(y + 1, height - 1);
  return { x0, y0, x2, y2, edge: x === x0 || x === x2 || y === y0 || y === y2 ? 1 : 0 };
}

function samePixel(img: Uint8ClampedArray, a: number, b: number): boolean {
  return img[a] === img[b] && img[a + 1] === img[b + 1] && img[a + 2] === img[b + 2] && img[a + 3] === img[b + 3];
}

/** True when the pixel has more than 2 identical neighbours. */
export function hasManySiblings(img: Uint8ClampedArray, x1: number, y1: number, width: number, height: number): boolean {
  const b = box(x1, y1, width, height);
  const pos = (y1 * width + x1) * 4;
  let zeroes = b.edge;
  for (let x = b.x0; x <= b.x2; x += 1) {
    for (let y = b.y0; y <= b.y2; y += 1) {
      if ((x !== x1 || y !== y1) && samePixel(img, pos, (y * width + x) * 4)) zeroes += 1;
      if (zeroes > 2) return true;
    }
  }
  return false;
}

interface Extremes {
  readonly zeroes: number;
  readonly min: number;
  readonly max: number;
  readonly minAt: readonly [number, number];
  readonly maxAt: readonly [number, number];
}

function brightnessExtremes(img: Uint8ClampedArray, x1: number, y1: number, width: number, height: number): Extremes | null {
  const b = box(x1, y1, width, height);
  const pos = (y1 * width + x1) * 4;
  let e: Extremes = { zeroes: b.edge, min: 0, max: 0, minAt: [x1, y1], maxAt: [x1, y1] };
  for (let x = b.x0; x <= b.x2; x += 1) {
    for (let y = b.y0; y <= b.y2; y += 1) {
      if (x === x1 && y === y1) continue;
      const d = colorDelta(img, img, pos, (y * width + x) * 4, true);
      if (d === 0) e = { ...e, zeroes: e.zeroes + 1 };
      else if (d < e.min) e = { ...e, min: d, minAt: [x, y] };
      else if (d > e.max) e = { ...e, max: d, maxAt: [x, y] };
      if (e.zeroes > 2) return null;
    }
  }
  return e;
}

/** Whether the pixel at (x1, y1) of img looks like anti-aliasing (compared against img2). */
export function antialiased(
  img: Uint8ClampedArray,
  x1: number,
  y1: number,
  width: number,
  height: number,
  img2: Uint8ClampedArray,
): boolean {
  const e = brightnessExtremes(img, x1, y1, width, height);
  if (e === null || e.min === 0 || e.max === 0) return false;
  const both = ([x, y]: readonly [number, number]): boolean =>
    hasManySiblings(img, x, y, width, height) && hasManySiblings(img2, x, y, width, height);
  return both(e.minAt) || both(e.maxAt);
}
