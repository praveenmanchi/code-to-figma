// iOS token sources: asset catalog `.colorset/Contents.json` and Swift constants (see swift.ts).
import type { CodeToken, ResolvedValue, SourceFile } from '../../shared/types';
import { displayP3ToSrgb, type RGBA } from '../units/color';
import { linearToSrgb } from '../units/rgba';
import { aliasValue, colorValue, lineOf } from './common';

export { parseSwiftTokens } from './swift';

type Json = Record<string, unknown>;

function isObject(v: unknown): v is Json {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Colorset folder name, e.g. `…/BrandPrimary.colorset/Contents.json` → `BrandPrimary`. */
export function colorsetName(path: string): string {
  const parts = path.split('/');
  const folder = parts.find((p) => p.endsWith('.colorset'));
  if (folder) return folder.slice(0, -'.colorset'.length);
  const last = parts[parts.length - 1];
  return last.replace(/\.json$/i, '');
}

function rawNumber(v: unknown): { n: number; int: boolean } | null {
  if (typeof v === 'number') return Number.isFinite(v) ? { n: v, int: false } : null;
  if (typeof v !== 'string') return null;
  const s = v.trim();
  if (/^0x[0-9a-f]+$/i.test(s)) return { n: parseInt(s, 16) / 255, int: false };
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  return { n: Number(s), int: !s.includes('.') };
}

/** Components may be float strings, `0xFF` hex, or 0–255 ints (Xcode's "8-bit" display). */
function channels(comps: Json, keys: readonly string[]): number[] | null {
  const raw = keys.map((k) => rawNumber(comps[k]));
  if (raw.some((r) => r === null)) return null;
  const nums = raw as Array<{ n: number; int: boolean }>;
  const eightBit = nums.every((r) => r.int) && nums.some((r) => r.n > 1);
  return nums.map((r) => (eightBit ? r.n / 255 : r.n));
}

function alphaOf(comps: Json): number {
  return rawNumber(comps.alpha)?.n ?? 1;
}

function clampColor(c: RGBA): RGBA {
  const f = (v: number): number => Math.min(1, Math.max(0, v));
  return { r: f(c.r), g: f(c.g), b: f(c.b), a: f(c.a) };
}

function convertSpace(space: string, comps: Json): RGBA | null {
  const a = alphaOf(comps);
  if (space.startsWith('gray') || space === 'extended-gray') {
    const w = channels(comps, ['white']);
    if (!w) return null;
    const v = space === 'gray-gamma-22' ? linearToSrgb(Math.pow(w[0], 2.2)) : w[0];
    return { r: v, g: v, b: v, a };
  }
  const rgb = channels(comps, ['red', 'green', 'blue']);
  if (!rgb) return null;
  const [r, g, b] = rgb;
  if (space === 'display-p3') return displayP3ToSrgb({ r, g, b, a });
  if (space === 'extended-linear-srgb' || space === 'linear-srgb') {
    return { r: linearToSrgb(r), g: linearToSrgb(g), b: linearToSrgb(b), a };
  }
  return { r, g, b, a };
}

function entryValue(color: Json): ResolvedValue | undefined {
  if (typeof color.reference === 'string') return aliasValue(color.reference);
  if (!isObject(color.components)) return undefined;
  const space = typeof color['color-space'] === 'string' ? color['color-space'] : 'srgb';
  const c = convertSpace(space, color.components);
  return c ? colorValue(clampColor(c)) : undefined;
}

function appearanceQualifier(a: unknown): string | null {
  if (!isObject(a) || typeof a.value !== 'string') return null;
  if (a.appearance === 'contrast') return a.value === 'high' ? 'high-contrast' : null;
  return a.value;
}

function qualifiersOf(entry: Json): string[] {
  const apps = Array.isArray(entry.appearances) ? entry.appearances : [];
  const quals = apps.map(appearanceQualifier).filter((q): q is string => q !== null);
  const idiom = typeof entry.idiom === 'string' && entry.idiom !== 'universal' ? [entry.idiom] : [];
  return [...quals, ...idiom];
}

function parseJson(content: string): Json | null {
  try {
    const parsed: unknown = JSON.parse(content);
    return isObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** Offsets of each `"color" :` key, used to approximate per-entry line numbers. */
function colorKeyLines(content: string): number[] {
  const lines: number[] = [];
  const re = /"(components|reference)"\s*:/g;
  for (const m of content.matchAll(re)) lines.push(lineOf(content, m.index ?? 0));
  return lines;
}

/** Parse an Xcode asset catalog colorset. Never throws; malformed files yield []. */
export function parseColorset(file: SourceFile): CodeToken[] {
  const json = parseJson(file.content);
  if (!json || !Array.isArray(json.colors)) return [];
  const name = colorsetName(file.path);
  const lines = colorKeyLines(file.content);
  const tokens: CodeToken[] = [];
  for (const entry of json.colors) {
    if (!isObject(entry) || !isObject(entry.color)) continue;
    const line = lines[tokens.length] ?? 1;
    tokens.push({
      name,
      platform: 'ios',
      kind: 'color',
      rawValue: JSON.stringify(entry.color),
      value: entryValue(entry.color),
      file: file.path,
      line,
      qualifiers: qualifiersOf(entry),
      source: 'xcassets',
    });
  }
  return tokens;
}
