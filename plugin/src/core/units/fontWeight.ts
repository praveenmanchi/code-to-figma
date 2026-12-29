/**
 * The one font-weight keyword table for the whole plugin (code parsers, Figma snapshot,
 * compare and recommend all use it, so a keyword always means the same number).
 *
 * Values follow the OpenType usWeightClass names: Thin/Hairline 100, Extra/Ultra Light 200,
 * Extra/Ultra Bold 800, Heavy 800 (SF Pro Heavy, SwiftUI .heavy), Black 900.
 */
export const FONT_WEIGHTS: Readonly<Record<string, number>> = {
  thin: 100,
  hairline: 100,
  extralight: 200,
  ultralight: 200,
  light: 300,
  normal: 400,
  regular: 400,
  book: 400,
  roman: 400,
  medium: 500,
  semibold: 600,
  demibold: 600,
  bold: 700,
  extrabold: 800,
  ultrabold: 800,
  heavy: 800,
  black: 900,
};

/** Style names for writing a numeric weight back into a STRING (font style) variable. */
const STYLE_NAMES: Readonly<Record<number, string>> = {
  100: 'Thin', 200: 'Extra Light', 300: 'Light', 400: 'Regular', 500: 'Medium',
  600: 'Semi Bold', 700: 'Bold', 800: 'Extra Bold', 900: 'Black',
};

const MIN_WEIGHT = 1;
const MAX_WEIGHT = 1000;

function keyOf(value: string): string {
  return value.trim().toLowerCase().replace(/[\s_-]+/g, '');
}

/** Keyword or numeric weight → number ("Semi Bold" → 600, "700" → 700, 500 → 500). Undefined when unknown. */
export function parseFontWeight(value: string | number): number | undefined {
  if (typeof value === 'number') return Number.isFinite(value) && value >= MIN_WEIGHT && value <= MAX_WEIGHT ? value : undefined;
  const key = keyOf(value);
  if (key === '') return undefined;
  const numeric = Number(key);
  if (Number.isFinite(numeric)) return parseFontWeight(numeric);
  return FONT_WEIGHTS[key];
}

/** Weight from a Figma font style name: "Semi Bold" → 600, "Bold Italic" → 700, "Italic" → 400. */
export function weightFromStyle(style: string): number | undefined {
  const key = keyOf(style.toLowerCase().replace(/italic|oblique/g, ''));
  if (key === '') return 400;
  return FONT_WEIGHTS[key];
}

/** How a font family spells its style names: "Semi Bold" (sep " ", capital), "Semibold" (sep "", lower), "SemiBold" (sep "", capital). */
export interface StyleSpelling {
  readonly sep: string;
  readonly capital: boolean;
}

/** Spelling and slant of an existing style name, used to write a new weight the same way. */
export interface StyleConvention {
  /** Undefined when the name has no compound word ("Bold", "Regular") to learn the spelling from. */
  readonly spelling?: StyleSpelling;
  /** Slant suffix as written, separator included (" Italic", "-Oblique"); undefined when upright. */
  readonly suffix?: string;
}

const SLANT = /([\s_-]*)(italic|oblique)$/i;
const COMPOUND = /^(semi|demi|extra|ultra)([\s_-]*)(bold|light)$/i;
const CANONICAL: StyleSpelling = { sep: ' ', capital: true };

/** Convention of a Figma font style name; undefined when the name is not a known weight (e.g. "Condensed Wide"). */
export function styleConventionOf(style: string): StyleConvention | undefined {
  if (weightFromStyle(style) === undefined) return undefined;
  const trimmed = style.trim();
  const slant = SLANT.exec(trimmed);
  const core = slant ? trimmed.slice(0, slant.index).trim() : trimmed;
  // "BoldItalic" attaches the slant with no separator; a bare "Italic" (Regular) needs one when a weight is prepended.
  const attached = slant !== null && slant[1] === '' && core !== '';
  const suffix = slant ? `${attached ? '' : slant[1] || ' '}${slant[2]}` : undefined;
  const compound = COMPOUND.exec(core);
  const third = compound?.[3] ?? '';
  const spelling = compound
    ? { sep: compound[2] ?? '', capital: third.charAt(0) === third.charAt(0).toUpperCase() }
    : attached ? { sep: '', capital: true } : undefined;
  return { ...(spelling ? { spelling } : {}), ...(suffix ? { suffix } : {}) };
}

function spell(name: string, spelling: StyleSpelling): string {
  const [first, second] = name.split(' ');
  if (second === undefined || first === undefined) return name;
  return `${first}${spelling.sep}${spelling.capital ? second : second.toLowerCase()}`;
}

/**
 * Numeric weight → style name (700 → "Bold"). Undefined when not a hundred step.
 * With a convention, the name follows its spelling ("Semibold") and keeps its slant (400 + " Italic" → "Italic").
 */
export function styleFromWeight(weight: number, convention: StyleConvention = {}): string | undefined {
  const name = STYLE_NAMES[weight];
  if (name === undefined) return undefined;
  const spelled = spell(name, convention.spelling ?? CANONICAL);
  if (convention.suffix === undefined) return spelled;
  return weight === 400 ? convention.suffix.replace(/^[\s_-]+/, '') : `${spelled}${convention.suffix}`;
}
