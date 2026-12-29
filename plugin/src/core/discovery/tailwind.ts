// Filters Tailwind class strings down to utilities that reference theme tokens.
import { unique } from './text';

const UTILITY_RE =
  /^(bg|text|rounded(?:-[trblse]{1,2})?|min-h|min-w|max-h|max-w|p[xytrblse]?|m[xytrblse]?|h|w|size|gap(?:-[xy])?|space-[xy]|border(?:-[xytrblse])?|ring|fill|stroke|shadow|font|leading|tracking|opacity|outline)(?:-(.+))?$/;
const BARE_ALLOWED = /^(rounded|border|shadow|ring|outline)/;
const COLOR_FAMILIES = /^(bg|text|border|ring|fill|stroke|outline|shadow)/;
const SIZE_FAMILIES = /^(h|w|size|min-h|min-w|max-h|max-w)$/;
const SPACE_FAMILIES = /^(p|m)[xytrblse]?$/;

const TEXT_KEYWORDS = /^(left|center|right|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip)$/;
const BG_KEYWORDS =
  /^(fixed|local|scroll|repeat.*|no-repeat|cover|contain|auto|center|top|bottom|left.*|right.*|none|clip-.*|origin-.*|gradient-.*|linear-.*|radial-.*|conic-.*|blend-.*)$/;
const BORDER_KEYWORDS = /^(solid|dashed|dotted|double|hidden|none|collapse|separate|spacing.*)$/;
const SIZE_KEYWORDS = /^(full|screen|auto|fit|min|max|svh|lvh|dvh|svw|lvw|dvw)$/;
const OUTLINE_KEYWORDS = /^(none|hidden|dashed|dotted|double|solid|offset-.*)$/;

function stripVariants(cls: string): string {
  let depth = 0;
  let lastColon = -1;
  for (let i = 0; i < cls.length; i += 1) {
    const ch = cls[i];
    if (ch === '[' || ch === '(') depth += 1;
    else if (ch === ']' || ch === ')') depth -= 1;
    else if (ch === ':' && depth === 0) lastColon = i;
  }
  return cls.slice(lastColon + 1);
}

function isExcludedValue(family: string, value: string): boolean {
  if (family === 'text') return TEXT_KEYWORDS.test(value);
  if (family === 'bg') return BG_KEYWORDS.test(value);
  if (family.startsWith('border')) return BORDER_KEYWORDS.test(value);
  if (family === 'outline') return OUTLINE_KEYWORDS.test(value);
  if (family === 'shadow') return value === 'none';
  if (SIZE_FAMILIES.test(family)) return SIZE_KEYWORDS.test(value) || value.includes('/');
  if (SPACE_FAMILIES.test(family)) return value === 'auto';
  return false;
}

function normalizeClass(raw: string): string | null {
  const base = stripVariants(raw).replace(/^!/, '').replace(/!$/, '').replace(/^-/, '');
  if (base.length === 0 || /[[\]()]/.test(base)) return null;
  const m = UTILITY_RE.exec(base);
  if (!m) return null;
  const family = m[1];
  if (m[2] === undefined) return BARE_ALLOWED.test(family) ? base : null;
  const isColor = COLOR_FAMILIES.test(family);
  const value = isColor ? m[2].replace(/\/\d+$/, '') : m[2];
  if (isExcludedValue(family, value)) return null;
  return `${family}-${value}`;
}

/** Returns de-duplicated Tailwind utilities that reference theme tokens, in order of appearance. */
export function extractTokenClasses(strings: readonly string[]): string[] {
  const out: string[] = [];
  for (const s of strings) {
    for (const cls of s.split(/\s+/)) {
      const normalized = cls ? normalizeClass(cls) : null;
      if (normalized) out.push(normalized);
    }
  }
  return unique(out);
}

/** Returns `var(--x)` references, including Tailwind v4 `bg-(--x)` shorthand. */
export function extractCssVars(strings: readonly string[]): string[] {
  const out: string[] = [];
  for (const s of strings) {
    for (const m of s.matchAll(/var\(\s*(--[\w-]+)|-\((--[\w-]+)\)/g)) out.push(`var(${m[1] ?? m[2]})`);
  }
  return unique(out);
}
