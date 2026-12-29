import { clamp01, linearToSrgb, mulMat3, srgbToLinear, type Mat3, type RGBA, type Vec3 } from './rgba';

// CSS Color 4 matrices (D65).
const P3_TO_XYZ: Mat3 = [
  [0.4865709486482162, 0.26566769316909306, 0.1982172852343625],
  [0.2289745640697488, 0.6917385218365064, 0.079286914093745],
  [0, 0.04511338185890264, 1.043944368900976],
];
const XYZ_TO_LIN_SRGB: Mat3 = [
  [3.2409699419045226, -1.537383177570094, -0.4986107602930034],
  [-0.9692436362808796, 1.8759675015077202, 0.04155505740717559],
  [0.05563007969699366, -0.20397695888897652, 1.0569715142428786],
];

// Björn Ottosson's OKLab matrices (as used by CSS Color 4).
const OKLAB_TO_LMS: Mat3 = [
  [1, 0.3963377774, 0.2158037573],
  [1, -0.1055613458, -0.0638541728],
  [1, -0.0894841775, -1.291485548],
];
const LMS_TO_LIN_SRGB: Mat3 = [
  [4.0767416621, -3.3077115913, 0.2309699292],
  [-1.2684380046, 2.6097574011, -0.3413193965],
  [-0.0041960863, -0.7034186147, 1.707614701],
];
const LIN_SRGB_TO_LMS: Mat3 = [
  [0.4122214708, 0.5363351198, 0.0514459929],
  [0.2119034982, 0.6806995451, 0.1073969566],
  [0.0883024619, 0.2817188376, 0.6299787005],
];
const LMS_TO_OKLAB: Mat3 = [
  [0.2104542553, 0.793617785, -0.0040720468],
  [1.9779984951, -2.428592205, 0.4505937099],
  [0.0259040371, 0.7827717662, -0.808675766],
];

const GAMUT_JND = 0.02;
const GAMUT_EPSILON = 0.0001;
const GAMUT_EPS_INSIDE = 0.000001;

function finiteOr(v: number, fallback: number): number {
  return Number.isFinite(v) ? v : fallback;
}

/** Convert a Display-P3 colour (gamma-encoded 0–1) to sRGB, clipped to gamut. */
export function displayP3ToSrgb(c: RGBA): RGBA {
  const lin: Vec3 = [srgbToLinear(clamp01(c.r)), srgbToLinear(clamp01(c.g)), srgbToLinear(clamp01(c.b))];
  const srgbLin = mulMat3(XYZ_TO_LIN_SRGB, mulMat3(P3_TO_XYZ, lin));
  return {
    r: clamp01(linearToSrgb(srgbLin[0])),
    g: clamp01(linearToSrgb(srgbLin[1])),
    b: clamp01(linearToSrgb(srgbLin[2])),
    a: clamp01(c.a),
  };
}

function oklabToSrgbUnclamped(lab: Vec3): Vec3 {
  const lms = mulMat3(OKLAB_TO_LMS, lab);
  const cubed: Vec3 = [lms[0] ** 3, lms[1] ** 3, lms[2] ** 3];
  const lin = mulMat3(LMS_TO_LIN_SRGB, cubed);
  return [linearToSrgb(lin[0]), linearToSrgb(lin[1]), linearToSrgb(lin[2])];
}

function srgbToOklab(rgb: Vec3): Vec3 {
  const lin: Vec3 = [srgbToLinear(rgb[0]), srgbToLinear(rgb[1]), srgbToLinear(rgb[2])];
  const lms = mulMat3(LIN_SRGB_TO_LMS, lin);
  return mulMat3(LMS_TO_OKLAB, [Math.cbrt(lms[0]), Math.cbrt(lms[1]), Math.cbrt(lms[2])]);
}

function oklchToOklab(l: number, c: number, hDeg: number): Vec3 {
  const h = (hDeg * Math.PI) / 180;
  return [l, c * Math.cos(h), c * Math.sin(h)];
}

function inGamut(rgb: Vec3): boolean {
  return rgb.every((v) => v >= -GAMUT_EPS_INSIDE && v <= 1 + GAMUT_EPS_INSIDE);
}

function clipVec(rgb: Vec3): Vec3 {
  return [clamp01(rgb[0]), clamp01(rgb[1]), clamp01(rgb[2])];
}

function deltaEOK(a: Vec3, b: Vec3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/** CSS Color 4 gamut mapping: binary-search chroma in OKLCH until the clipped colour is within a JND. */
function gamutMapOklch(l: number, c: number, h: number): Vec3 {
  const direct = oklabToSrgbUnclamped(oklchToOklab(l, c, h));
  if (inGamut(direct)) return clipVec(direct);
  let clipped = clipVec(direct);
  if (deltaEOK(srgbToOklab(clipped), oklchToOklab(l, c, h)) < GAMUT_JND) return clipped;
  let min = 0;
  let max = c;
  let minInGamut = true;
  while (max - min > GAMUT_EPSILON) {
    const chroma = (min + max) / 2;
    const current = oklabToSrgbUnclamped(oklchToOklab(l, chroma, h));
    if (minInGamut && inGamut(current)) {
      min = chroma;
      continue;
    }
    clipped = clipVec(current);
    const e = deltaEOK(srgbToOklab(clipped), oklchToOklab(l, chroma, h));
    if (e < GAMUT_JND) {
      if (GAMUT_JND - e < GAMUT_EPSILON) return clipped;
      minInGamut = false;
      min = chroma;
    } else {
      max = chroma;
    }
  }
  return clipped;
}

/**
 * OKLCH → sRGB (CSS Color 4: OKLCH → OKLab → linear sRGB → sRGB) with gamut mapping.
 * `l` is 0–1, `c` is absolute chroma (≈0–0.4), `h` in degrees.
 */
export function oklchToSrgb(l: number, c: number, h: number, alpha = 1): RGBA {
  const a = clamp01(finiteOr(alpha, 1));
  const lightness = finiteOr(l, 0);
  if (lightness >= 1) return { r: 1, g: 1, b: 1, a };
  if (lightness <= 0) return { r: 0, g: 0, b: 0, a };
  const rgb = gamutMapOklch(lightness, Math.max(0, finiteOr(c, 0)), finiteOr(h, 0));
  return { r: rgb[0], g: rgb[1], b: rgb[2], a };
}
