import { describe, expect, it } from 'vitest';
import type { CodeToken, SourceFile } from '../../shared/types';
import { parseTailwindV3Config, parseTailwindV3ConfigWithIssues } from './tailwindV3';

const TS_CONFIG: SourceFile = {
  path: 'tailwind.config.ts',
  content: `import type { Config } from 'tailwindcss';
import defaultTheme from 'tailwindcss/defaultTheme';

const brand = { primary: '#1F5EFF' };

const config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    colors: {
      transparent: 'transparent',
      white: '#fff',
      brand: {
        DEFAULT: '#1F5EFF',
        primary: '#1F5EFF',
        'primary-dark': \`#0B3FCC\`,
        50: 'rgb(239 246 255)',
      },
      dynamic: brand.primary,
      themed: 'rgb(var(--color-primary) / <alpha-value>)',
      accent: 'var(--accent)',
    },
    spacing: {
      0: '0',
      1: '0.25rem',
      gutter: '24px',
    },
    extend: {
      colors: {
        white: '#fafafa',
      },
      borderRadius: {
        DEFAULT: '0.25rem',
        card: '12px',
      },
      fontSize: {
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: '1rem',
      },
      fontFamily: {
        sans: ['Inter', ...defaultTheme.fontFamily.sans],
        mono: 'JetBrains Mono',
      },
      opacity: {
        15: '0.15',
        disabled: 0.4,
      },
      boxShadow: { card: '0 1px 2px black' },
    },
  },
  plugins: [],
} satisfies Config;

export default config;
`,
};

function get(tokens: readonly CodeToken[], name: string): CodeToken | undefined {
  return tokens.find((t) => t.name === name);
}

describe('parseTailwindV3Config', () => {
  const tokens = parseTailwindV3Config(TS_CONFIG);

  it('flattens nested colors', () => {
    expect(get(tokens, 'brand')).toMatchObject({
      platform: 'web',
      kind: 'color',
      source: 'tailwind-v3-config',
      rawValue: '#1F5EFF',
      line: 14,
      qualifiers: [],
      value: { type: 'color', r: 0.1216, g: 0.3686, b: 1, a: 1 },
    });
    expect(get(tokens, 'brand-primary')?.value).toMatchObject({ type: 'color' });
    expect(get(tokens, 'brand-primary-dark')?.rawValue).toBe('#0B3FCC');
    expect(get(tokens, 'brand-50')?.value).toMatchObject({ type: 'color' });
    expect(get(tokens, 'transparent')?.value).toMatchObject({ a: 0 });
    expect(get(tokens, 'accent')?.value).toEqual({ type: 'alias', ref: '--accent' });
    expect(get(tokens, 'themed')).toMatchObject({ kind: 'color', value: undefined });
    expect(get(tokens, 'dynamic')).toMatchObject({ rawValue: 'brand.primary', value: undefined });
  });

  it('lets extend override base values', () => {
    const whites = tokens.filter((t) => t.name === 'white');
    expect(whites).toHaveLength(1);
    expect(whites[0].rawValue).toBe('#fafafa');
  });

  it('reads spacing, radius, font sizes, families and opacity', () => {
    expect(get(tokens, 'spacing-0')?.value).toEqual({ type: 'number', value: 0, unit: 'px' });
    expect(get(tokens, 'spacing-1')).toMatchObject({ kind: 'dimension', value: { value: 0.25, unit: 'rem' } });
    expect(get(tokens, 'spacing-gutter')?.value).toEqual({ type: 'number', value: 24, unit: 'px' });
    expect(get(tokens, 'rounded')?.value).toEqual({ type: 'number', value: 0.25, unit: 'rem' });
    expect(get(tokens, 'rounded-card')?.kind).toBe('dimension');
    expect(get(tokens, 'text-sm')).toMatchObject({ kind: 'typography', rawValue: '0.875rem', value: { value: 0.875 } });
    expect(get(tokens, 'text-base')?.value).toMatchObject({ value: 1, unit: 'rem' });
    expect(get(tokens, 'font-sans')).toMatchObject({ kind: 'typography', value: { type: 'string', value: 'Inter' } });
    expect(get(tokens, 'font-mono')?.value).toEqual({ type: 'string', value: 'JetBrains Mono' });
    expect(get(tokens, 'opacity-15')).toMatchObject({ kind: 'opacity', value: { type: 'number', value: 0.15, unit: 'none' } });
    expect(get(tokens, 'opacity-disabled')?.value).toMatchObject({ value: 0.4 });
    expect(get(tokens, 'shadow-card')).toBeUndefined();
  });
});

describe('config shapes', () => {
  const shapes: ReadonlyArray<[string, string]> = [
    ['tailwind.config.js', `module.exports = { theme: { colors: { red: '#f00' } } }`],
    ['tailwind.config.cjs', `const c = { theme: { extend: { colors: { red: '#f00' } } } }; module.exports = c;`],
    ['tailwind.config.mjs', `export default defineConfig({ theme: { colors: { red: '#f00' } } })`],
    ['tailwind.config.ts', `export default { theme: { colors: ({ theme }) => ({ red: '#f00' }) } } as Config`],
    ['tailwind.config.js', `/** @type {import('tailwindcss').Config} */\nmodule.exports = { theme: { 'colors': { red: '#f00', [k]: '#000' } } }`],
  ];

  it.each(shapes)('%s variant reads the red color', (path, content) => {
    const tokens = parseTailwindV3Config({ path, content });
    expect(tokens.map((t) => t.name)).toEqual(['red']);
  });

  it('returns [] when no config object is found', () => {
    expect(parseTailwindV3Config({ path: 'tailwind.config.js', content: 'module.exports = require("./base")' })).toEqual([]);
    expect(parseTailwindV3Config({ path: 'tailwind.config.js', content: 'export default config' })).toEqual([]);
    expect(parseTailwindV3Config({ path: 'tailwind.config.js', content: 'module.exports = { content: [] }' })).toEqual([]);
    expect(parseTailwindV3Config({ path: 'tailwind.config.js', content: 'module.exports = { theme: themeFn }' })).toEqual([]);
  });

  it('reports syntax errors as issues', () => {
    const res = parseTailwindV3ConfigWithIssues({ path: 'tailwind.config.js', content: 'module.exports = { theme: {' });
    expect(res.tokens).toEqual([]);
    expect(res.issues).toHaveLength(1);
    expect(res.issues[0]).toMatchObject({ file: 'tailwind.config.js', severity: 'warning' });
  });

  it('never executes code', () => {
    const content = `module.exports = { theme: { colors: { red: (() => { throw new Error('boom') })() } } }`;
    expect(parseTailwindV3Config({ path: 'tailwind.config.js', content })[0]).toMatchObject({ name: 'red', value: undefined });
  });
});
