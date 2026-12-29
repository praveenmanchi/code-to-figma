/** Straight (non-premultiplied) sRGB colour, every channel a 0–1 float. */
export type RGBA = { r: number; g: number; b: number; a: number };

export type Vec3 = readonly [number, number, number];
export type Mat3 = readonly [Vec3, Vec3, Vec3];

/** Clamp to 0..1; NaN becomes 0. */
export function clamp01(v: number): number {
  if (Number.isNaN(v)) return 0;
  return Math.min(1, Math.max(0, v));
}

export function mulMat3(m: Mat3, v: Vec3): Vec3 {
  return [
    m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
    m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
    m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
  ];
}

/** sRGB (and Display-P3, which shares it) EOTF: gamma-encoded → linear. Sign-preserving. */
export function srgbToLinear(v: number): number {
  const abs = Math.abs(v);
  const lin = abs <= 0.04045 ? abs / 12.92 : Math.pow((abs + 0.055) / 1.055, 2.4);
  return Math.sign(v) * lin;
}

/** Inverse of srgbToLinear. Sign-preserving. */
export function linearToSrgb(v: number): number {
  const abs = Math.abs(v);
  const enc = abs <= 0.0031308 ? abs * 12.92 : 1.055 * Math.pow(abs, 1 / 2.4) - 0.055;
  return Math.sign(v) * enc;
}
