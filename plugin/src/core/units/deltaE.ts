import { clamp01, mulMat3, srgbToLinear, type Mat3, type RGBA, type Vec3 } from './rgba';

/** CIE L*a*b* triple (D65). */
export type Lab = readonly [number, number, number];

const LIN_SRGB_TO_XYZ: Mat3 = [
  [0.41239079926595934, 0.357584339383878, 0.1804807884018343],
  [0.21263900587151027, 0.715168678767756, 0.07219231536073371],
  [0.01933081871559182, 0.11919477979462598, 0.9505321522496606],
];
const D65_WHITE: Vec3 = [0.3127 / 0.329, 1, (1 - 0.3127 - 0.329) / 0.329];
const LAB_EPSILON = 216 / 24389;
const LAB_KAPPA = 24389 / 27;
const POW25_7 = Math.pow(25, 7);

function labF(t: number): number {
  return t > LAB_EPSILON ? Math.cbrt(t) : (LAB_KAPPA * t + 16) / 116;
}

/** sRGB (0–1, alpha ignored) → CIE Lab (D65). */
export function srgbToLab(c: RGBA): Lab {
  const lin: Vec3 = [srgbToLinear(clamp01(c.r)), srgbToLinear(clamp01(c.g)), srgbToLinear(clamp01(c.b))];
  const xyz = mulMat3(LIN_SRGB_TO_XYZ, lin);
  const fx = labF(xyz[0] / D65_WHITE[0]);
  const fy = labF(xyz[1] / D65_WHITE[1]);
  const fz = labF(xyz[2] / D65_WHITE[2]);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

const toRad = (deg: number): number => (deg * Math.PI) / 180;
const toDeg = (rad: number): number => (rad * 180) / Math.PI;

function hueDeg(b: number, a: number): number {
  if (a === 0 && b === 0) return 0;
  const h = toDeg(Math.atan2(b, a));
  return h < 0 ? h + 360 : h;
}

function meanHue(h1: number, h2: number, c1c2: number): number {
  if (c1c2 === 0) return h1 + h2;
  if (Math.abs(h1 - h2) <= 180) return (h1 + h2) / 2;
  return h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2;
}

function hueDiff(h1: number, h2: number, c1c2: number): number {
  if (c1c2 === 0) return 0;
  const d = h2 - h1;
  if (Math.abs(d) <= 180) return d;
  return d > 180 ? d - 360 : d + 360;
}

/** CIEDE2000 colour difference (Sharma, Wu & Dalal 2005), kL = kC = kH = 1. */
export function deltaE2000Lab(lab1: Lab, lab2: Lab): number {
  const [L1, a1, b1] = lab1;
  const [L2, a2, b2] = lab2;
  const cBar = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
  const g = 0.5 * (1 - Math.sqrt(Math.pow(cBar, 7) / (Math.pow(cBar, 7) + POW25_7)));
  const a1p = (1 + g) * a1;
  const a2p = (1 + g) * a2;
  const c1p = Math.hypot(a1p, b1);
  const c2p = Math.hypot(a2p, b2);
  const h1p = hueDeg(b1, a1p);
  const h2p = hueDeg(b2, a2p);
  const c1c2 = c1p * c2p;
  const dLp = L2 - L1;
  const dCp = c2p - c1p;
  const dHp = 2 * Math.sqrt(c1c2) * Math.sin(toRad(hueDiff(h1p, h2p, c1c2) / 2));
  const lBarP = (L1 + L2) / 2;
  const cBarP = (c1p + c2p) / 2;
  const hBarP = meanHue(h1p, h2p, c1c2);
  const t =
    1 -
    0.17 * Math.cos(toRad(hBarP - 30)) +
    0.24 * Math.cos(toRad(2 * hBarP)) +
    0.32 * Math.cos(toRad(3 * hBarP + 6)) -
    0.2 * Math.cos(toRad(4 * hBarP - 63));
  const dTheta = 30 * Math.exp(-Math.pow((hBarP - 275) / 25, 2));
  const rc = 2 * Math.sqrt(Math.pow(cBarP, 7) / (Math.pow(cBarP, 7) + POW25_7));
  const lMinus50Sq = Math.pow(lBarP - 50, 2);
  const sl = 1 + (0.015 * lMinus50Sq) / Math.sqrt(20 + lMinus50Sq);
  const sc = 1 + 0.045 * cBarP;
  const sh = 1 + 0.015 * cBarP * t;
  const rt = -Math.sin(toRad(2 * dTheta)) * rc;
  const termL = dLp / sl;
  const termC = dCp / sc;
  const termH = dHp / sh;
  return Math.sqrt(termL * termL + termC * termC + termH * termH + rt * termC * termH);
}
