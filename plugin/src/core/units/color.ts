import { parseColorFunction } from './cssFunctions';
import { srgbToLab, deltaE2000Lab } from './deltaE';
import { clamp01, type RGBA } from './rgba';

export type { RGBA } from './rgba';
export { displayP3ToSrgb, oklchToSrgb } from './colorSpaces';
export { hslToRgb } from './cssFunctions';

const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

const NAMED: Readonly<Record<string, RGBA>> = {
  transparent: { r: 0, g: 0, b: 0, a: 0 },
  white: { r: 1, g: 1, b: 1, a: 1 },
  black: { r: 0, g: 0, b: 0, a: 1 },
};

/** Expand a 3/4/6/8 hex digit string to an array of 0–255 bytes. */
function hexBytes(digits: string): number[] {
  const full = digits.length <= 4 ? digits.replace(/./g, (ch) => ch + ch) : digits;
  const bytes: number[] = [];
  for (let i = 0; i < full.length; i += 2) bytes.push(parseInt(full.slice(i, i + 2), 16));
  return bytes;
}

function matchHex(input: string): number[] | null {
  const m = HEX_RE.exec(input);
  return m ? hexBytes(m[1]) : null;
}

function fromBytes(r: number, g: number, b: number, a: number): RGBA {
  return { r: r / 255, g: g / 255, b: b / 255, a: a / 255 };
}

/** Parse a CSS colour: hex (#RGB/#RGBA/#RRGGBB/#RRGGBBAA), rgb()/rgba(), hsl()/hsla(), oklch(), and a few keywords. */
export function parseCssColor(input: string): RGBA | null {
  if (typeof input !== 'string') return null;
  const s = input.trim();
  if (s === '') return null;
  const named = NAMED[s.toLowerCase()];
  if (named) return { ...named };
  if (s.startsWith('#')) {
    const bytes = matchHex(s);
    if (!bytes) return null;
    const [r, g, b, a = 255] = bytes;
    return fromBytes(r, g, b, a);
  }
  return parseColorFunction(s);
}

/** Parse an Android colour resource value: #RGB, #ARGB, #RRGGBB, #AARRGGBB (alpha first). */
export function parseAndroidColor(input: string): RGBA | null {
  if (typeof input !== 'string') return null;
  const bytes = matchHex(input.trim());
  if (!bytes) return null;
  if (bytes.length === 4) {
    const [a, r, g, b] = bytes;
    return fromBytes(r, g, b, a);
  }
  const [r, g, b] = bytes;
  return fromBytes(r, g, b, 255);
}

function byteHex(v: number): string {
  return Math.round(clamp01(v) * 255)
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
}

/** Format as uppercase `#RRGGBB`, or `#RRGGBBAA` when `withAlpha` is true. */
export function toHex(c: RGBA, withAlpha = false): string {
  const rgb = `#${byteHex(c.r)}${byteHex(c.g)}${byteHex(c.b)}`;
  return withAlpha ? rgb + byteHex(c.a) : rgb;
}

/** CIEDE2000 difference between two sRGB colours (alpha ignored). */
export function deltaE2000(a: RGBA, b: RGBA): number {
  return deltaE2000Lab(srgbToLab(a), srgbToLab(b));
}
