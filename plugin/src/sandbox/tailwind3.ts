// Makes Tailwind 4 behave like version 3 for code folders that still use it.
import colorsPlugin from 'tailwindcss/colors';
import defaultTheme from 'tailwindcss/defaultTheme';
import flattenColorPalette from 'tailwindcss/lib/util/flattenColorPalette';
import plugin from 'tailwindcss/plugin';
import type { Bundle } from '../core/webrender/types';
import { TAILWIND3_COLORS, TAILWIND3_VARIABLES } from './tailwind3Colors';

/** What version 3 has different names, sizes or colours for. */
export const V3 = `@theme default {
  ${TAILWIND3_VARIABLES}
  --radius-sm: 0.125rem; --radius: 0.25rem;
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05); --shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
  --blur-sm: 4px; --blur: 8px;
  --default-ring-width: 3px; --default-ring-color: rgb(59 130 246 / 0.5);
}
@layer base { *, ::before, ::after { border-color: #e5e7eb; } ::placeholder { opacity: 1; color: #9ca3af; } }
`;

const DIRECTIVE = /@tailwind\s+(base|components|utilities|variants|screens)\s*;/g;
/** "tailwindcss/utilities" also exists in version 4; "base" and "components" do not. */
const OLD_IMPORT = /@import\s+(["'])tailwindcss\/(base|components|utilities|variants|screens)(\.css)?\1\s*;/g;
const IS_OLD = /@tailwind\s+(base|components)\b|@import\s+["']tailwindcss\/(base|components)(\.css)?["']/;

export const isOldCss = (css: string): boolean => IS_OLD.test(css);

const APPLY = /@apply\s+([^;{}]+?)(\s*!important)?\s*(;|(?=\}))/g;
const COMMENT = /\/\*[\s\S]*?\*\//g;
const MAX_DEPTH = 5;

/** Version 4 cannot "@apply" a class that is only written in the style sheet, so its declarations are put there instead. */
function inlineClasses(css: string, depth = 0): string {
  const own = new Map([...css.matchAll(/([^{};]*)\{([^{}]*)\}/g)].flatMap((m) =>
    m[1].split(',').map((s) => /^\.([\w-]+)$/.exec(s.trim())?.[1]).filter((n): n is string => n !== undefined).map((n) => [n, m[2].trim()] as const)));
  let changed = false;
  const out = css.replace(APPLY, (all, list: string, important: string | undefined) => {
    const names = list.split(/\s+/);
    const known = names.filter((n) => own.has(n));
    if (known.length === 0) return all;
    changed = true;
    const rest = names.filter((n) => !own.has(n));
    return `${known.map((n) => `${(own.get(n) ?? '').replace(/;?$/, ';')}`).join(' ')}${rest.length > 0 ? ` @apply ${rest.join(' ')}${important ?? ''};` : ''}`;
  });
  return changed && depth < MAX_DEPTH ? inlineClasses(out, depth + 1) : out;
}

/** Leaves classes out of "@apply" that Tailwind does not know; one of them would stop all styles. */
export function withoutClasses(css: string, unknown: ReadonlySet<string>): string {
  if (unknown.size === 0) return css;
  return css.replace(APPLY, (_all, list: string, important: string | undefined) => {
    const names = list.split(/\s+/).filter((n) => !unknown.has(n));
    return names.length > 0 ? `@apply ${names.join(' ')}${important ?? ''};` : '';
  });
}

/** "@tailwind base;" and so on, as the current version writes them. */
export function modernise(css: string, config: string | undefined): string {
  if (!isOldCss(css)) return css;
  const rest = inlineClasses(css.replace(COMMENT, '').replace(DIRECTIVE, '').replace(OLD_IMPORT, ''))
    .replace(APPLY, (_all, list: string, important: string | undefined) => `@apply ${withOpacity(list.split(/\s+/)).join(' ')}${important ?? ''};`);
  return `@import "tailwindcss";\n${config ? `@config "/${config}";\n` : ''}${V3}${rest}`;
}

/** Only a config was found: the style sheet that loads Tailwind is not in the folder. */
export function hasTailwindCss(bundle: Bundle): boolean {
  return bundle.styles.some((s) => /@tailwind\s|tailwindcss/.test(bundle.cssFiles.find((c) => c.path === s)?.content ?? ''));
}

export function usesTailwind3(bundle: Bundle): boolean {
  if (!bundle.tailwind) return false;
  return !hasTailwindCss(bundle) || bundle.styles.some((s) => isOldCss(bundle.cssFiles.find((c) => c.path === s)?.content ?? ''));
}

/** Tailwind's own files that a config may ask for. */
export function tailwindPackage(id: string, old: boolean): unknown {
  const name = id.replace(/\.js$/, '');
  const colors = old ? TAILWIND3_COLORS : colorsPlugin;
  const known: Readonly<Record<string, unknown>> = {
    'tailwindcss/colors': colors,
    'tailwindcss/defaultTheme': old ? { ...defaultTheme, colors } : defaultTheme,
    'tailwindcss/plugin': plugin,
    'tailwindcss/lib/util/flattenColorPalette': flattenColorPalette,
  };
  return known[name];
}

const OPACITY = /^((?:[^:[\]]+:|\[[^\]]*\]:)*)(bg|text|border|ring|divide|placeholder)-opacity-(\d+|\[[^\]]+\])$/;
const COLOR = /^((?:[^:[\]]+:|\[[^\]]*\]:)*)(bg|text|border|ring|divide|placeholder)-([^/]+)$/;
/** Names that look like a colour and are not. */
const NOT_A_COLOR: Readonly<Record<string, RegExp>> = {
  bg: /^(opacity|auto|cover|contain|fixed|local|scroll|center|top|bottom|left|right|repeat|no-repeat|origin|clip|gradient|blend|none)(-|$)/,
  text: /^(opacity|xs|sm|base|lg|xl|\dxl|left|center|right|justify|start|end|ellipsis|clip|wrap|nowrap|balance|pretty|\[[\d.]+(px|rem|em)\])(-|$)/,
  border: /^(opacity|\d+|[xytrblse]|solid|dashed|dotted|double|hidden|none|collapse|separate|spacing|\[[\d.]+(px|rem|em)\])(-|$)/,
  ring: /^(opacity|\d+|inset|offset|\[[\d.]+(px|rem|em)\])(-|$)/,
  divide: /^(opacity|x|y|solid|dashed|dotted|double|none)(-|$)/,
  placeholder: /^(opacity)(-|$)/,
};

interface Part { readonly variants: string; readonly kind: string; readonly value: string }

const partsOf = (classes: readonly string[], pattern: RegExp): Part[] => classes.flatMap((c) => {
  const m = pattern.exec(c);
  return m ? [{ variants: m[1], kind: m[2], value: m[3] }] : [];
});

/** "bg-black bg-opacity-50" is "bg-black/50" in version 4. */
export function withOpacity(classes: readonly string[]): string[] {
  const opacities = partsOf(classes, OPACITY);
  if (opacities.length === 0) return [...classes];
  const colors = partsOf(classes, COLOR).filter((c) => !NOT_A_COLOR[c.kind].test(c.value));
  // "hover:bg-red-500" starts again at full opacity, so only the same variants count.
  const opacityFor = (c: Part): string | undefined => opacities.find((o) => o.kind === c.kind && o.variants === c.variants)?.value;
  const isColor = (name: string): Part | undefined => colors.find((c) => `${c.variants}${c.kind}-${c.value}` === name);
  const changed = classes.filter((c) => !OPACITY.test(c)).map((name) => {
    const color = isColor(name);
    const opacity = color && opacityFor(color);
    return opacity ? `${name}/${opacity}` : name;
  });
  // "hover:bg-opacity-75" without a hover colour changes the normal one.
  const extra = opacities.filter((o) => o.variants !== '' && !colors.some((c) => c.kind === o.kind && c.variants === o.variants))
    .flatMap((o) => colors.filter((c) => c.kind === o.kind && c.variants === '').map((c) => `${o.variants}${c.kind}-${c.value}/${o.value}`));
  return [...changed, ...extra];
}
