// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { BACKGROUND_TOKENS, BORDER_TOKENS, RADIUS_TOKENS, TEXT_TOKENS, TYPE_SCALE } from './tokens';
import { TOKEN_UTILITY_SAFELIST } from './safelist';

// Read the real stylesheet with node fs. The project ships no @types/node, so the module is loaded through an
// untyped specifier and narrowed to the one function used.
type ReadFileSync = (path: URL, encoding: 'utf8') => string;
const NODE_FS: string = 'node:fs';
const { readFileSync } = (await import(/* @vite-ignore */ NODE_FS)) as { readFileSync: ReadFileSync };
const css = readFileSync(new URL('../styles/tokens.css', import.meta.url), 'utf8');

const COLOR_TOKENS = [...BACKGROUND_TOKENS, ...TEXT_TOKENS, ...BORDER_TOKENS];
const isDefined = (cssVar: string): boolean => new RegExp(`${cssVar}\\s*:`).test(css);

describe('design tokens', () => {
  it.each(COLOR_TOKENS.map((t) => [t.cssVar]))('%s is defined in tokens.css', (cssVar) => {
    expect(isDefined(cssVar)).toBe(true);
  });

  it.each(TYPE_SCALE.map((t) => [`--${t.utility}`, t.size]))('%s is defined as %ipx', (cssVar, size) => {
    expect(css).toMatch(new RegExp(`${cssVar}:\\s*${size}px;`));
  });

  it.each(RADIUS_TOKENS.map((t) => [`--radius-${t.utility.replace('rounded-', '')}`, t.px]))('%s is defined as %ipx', (cssVar, px) => {
    expect(css).toMatch(new RegExp(`${cssVar}:\\s*${px}px;`));
  });

  it('every utility name matches its CSS variable', () => {
    const prefix = { bg: '--background-color-', text: '--text-color-', border: '--border-color-' } as const;
    for (const t of COLOR_TOKENS) {
      const [kind, ...rest] = t.utility.split('-') as [keyof typeof prefix, ...string[]];
      expect(t.cssVar).toBe(`${prefix[kind]}${rest.join('-')}`);
    }
  });

  it('has no duplicate utilities', () => {
    const names = COLOR_TOKENS.map((t) => t.utility);
    expect(new Set(names).size).toBe(names.length);
  });

  it('lists every colour utility literally in the Tailwind safelist', () => {
    const listed = new Set(TOKEN_UTILITY_SAFELIST.split(/\s+/).filter(Boolean));
    expect([...listed].sort()).toEqual(COLOR_TOKENS.map((t) => t.utility).sort());
  });
});
