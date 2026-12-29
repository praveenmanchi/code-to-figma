import { describe, expect, it } from 'vitest';
import type { CodeToken, SourceFile } from '../../shared/types';
import { cssKindForName, parseCssTokens, parseCssTokensWithIssues, selectorQualifiers } from './web';

const GLOBALS: SourceFile = {
  path: 'src/styles/globals.css',
  content: `@import "tailwindcss";

:root {
  --brand-primary: #1f5eff;
  --surface: rgb(255 255 255 / 0.9);
  --spacing-md: 1rem;
  --radius-card: 12px;
  --font-sans: "Inter", system-ui, sans-serif;
  --button-bg: var(--brand-primary);
  --shadow-card: 0 1px 2px rgba(0,0,0,.1);
  --opacity-disabled: 0.4;
  --z-modal: 50;
  color: red;
}

.dark {
  --surface: #0b0b0f;
}

[data-theme="light"] { --surface: white; }

@media (prefers-color-scheme: dark) {
  :root:not(.light) { --brand-primary: oklch(0.7 0.15 260); }
}

@media (min-width: 768px) {
  :root { --spacing-md: 1.25rem; }
}

.card { --card-gap: 8px; }

@theme inline {
  --color-brand-500: #3b82f6;
  --color-*: initial;
  --font-display: "Satoshi", sans-serif;
  --text-sm: 0.875rem;
  --text-sm--line-height: 1.25rem;
  --radius-lg: 0.5rem;
  --breakpoint-3xl: 120rem;
}

@theme static {
  --color-accent: hsl(280 80% 60%);
}
`,
};

function get(tokens: readonly CodeToken[], name: string, q: string[] = []): CodeToken | undefined {
  return tokens.find((t) => t.name === name && t.qualifiers.join(',') === q.join(','));
}

describe('selectorQualifiers', () => {
  it('maps theme selectors', () => {
    expect(selectorQualifiers(':root')).toEqual([]);
    expect(selectorQualifiers('html, :host')).toEqual([]);
    expect(selectorQualifiers('.dark')).toEqual(['dark']);
    expect(selectorQualifiers("html[data-theme='dark']")).toEqual(['dark']);
    expect(selectorQualifiers('.theme-light')).toEqual(['light']);
    expect(selectorQualifiers('.card')).toEqual(['.card']);
  });
});

describe('cssKindForName', () => {
  it('infers kinds from names', () => {
    expect(cssKindForName('--color-x')).toBe('color');
    expect(cssKindForName('--font-weight-bold')).toBe('typography');
    expect(cssKindForName('--leading-tight')).toBe('typography');
    expect(cssKindForName('--opacity-50')).toBe('opacity');
    expect(cssKindForName('--spacing-4')).toBe('dimension');
    expect(cssKindForName('--shadow-sm')).toBe('other');
  });
});

describe('parseCssTokens (CSS)', () => {
  const tokens = parseCssTokens(GLOBALS);

  it('reads custom properties in :root', () => {
    expect(get(tokens, '--brand-primary')).toMatchObject({
      platform: 'web',
      kind: 'color',
      source: 'css-vars',
      rawValue: '#1f5eff',
      line: 4,
      value: { type: 'color', r: 0.1216, g: 0.3686, b: 1, a: 1 },
    });
    expect(get(tokens, '--surface')?.value).toMatchObject({ type: 'color', a: 0.9 });
    expect(get(tokens, '--spacing-md')).toMatchObject({ kind: 'dimension', value: { type: 'number', value: 1, unit: 'rem' } });
    expect(get(tokens, '--radius-card')?.value).toEqual({ type: 'number', value: 12, unit: 'px' });
    expect(get(tokens, '--font-sans')).toMatchObject({ kind: 'typography', value: { type: 'string', value: '"Inter", system-ui, sans-serif' } });
    expect(get(tokens, '--button-bg')).toMatchObject({ kind: 'color', value: { type: 'alias', ref: '--brand-primary' } });
    expect(get(tokens, '--shadow-card')).toMatchObject({ kind: 'other', value: undefined });
    expect(get(tokens, '--opacity-disabled')).toMatchObject({ kind: 'opacity', value: { type: 'number', value: 0.4, unit: 'none' } });
    expect(get(tokens, '--z-modal')).toMatchObject({ kind: 'dimension', value: { value: 50, unit: 'none' } });
    expect(tokens.find((t) => t.name === 'color')).toBeUndefined();
  });

  it('assigns qualifiers from selectors and media queries', () => {
    expect(get(tokens, '--surface', ['dark'])?.value).toMatchObject({ type: 'color' });
    expect(get(tokens, '--surface', ['light'])?.value).toMatchObject({ r: 1, g: 1, b: 1 });
    expect(get(tokens, '--brand-primary', ['dark'])?.value).toMatchObject({ type: 'color' });
    expect(get(tokens, '--spacing-md', ['(min-width: 768px)'])?.value).toMatchObject({ value: 1.25 });
    expect(get(tokens, '--card-gap', ['.card'])).toBeDefined();
  });

  it('reads Tailwind v4 @theme blocks', () => {
    expect(get(tokens, '--color-brand-500')).toMatchObject({ source: 'tailwind-v4-theme', kind: 'color', line: 33 });
    expect(tokens.find((t) => t.name === '--color-*')).toBeUndefined();
    expect(get(tokens, '--font-display')).toMatchObject({ kind: 'typography', source: 'tailwind-v4-theme' });
    expect(get(tokens, '--text-sm')).toMatchObject({ kind: 'typography', value: { value: 0.875, unit: 'rem' } });
    expect(get(tokens, '--text-sm--line-height')?.kind).toBe('typography');
    expect(get(tokens, '--radius-lg')?.kind).toBe('dimension');
    expect(get(tokens, '--color-accent')).toMatchObject({ source: 'tailwind-v4-theme', value: { type: 'color' } });
  });
});

describe('parseCssTokens (SCSS)', () => {
  const scss: SourceFile = {
    path: 'src/styles/_tokens.scss',
    content: `// Design tokens
$brand-primary: #1F5EFF !default;
$spacing-unit: 8px;
$link-color: $brand-primary;
$font-stack: 'Inter', sans-serif;
$hover: darken($brand-primary, 10%);
$breakpoints: (
  sm: 576px,
  md: 768px,
);
$palette: (primary: #ff0000, 'secondary': rgba(0, 0, 255, 0.5));
.button {
  $local: 4px;
  padding: $spacing-unit;
  @include mq(md) { --button-pad: 12px; }
}
`,
  };
  const tokens = parseCssTokens(scss);

  it('reads $variables and flattens maps', () => {
    expect(get(tokens, '$brand-primary')).toMatchObject({ source: 'scss-vars', kind: 'color', rawValue: '#1F5EFF', line: 2 });
    expect(get(tokens, '$spacing-unit')?.value).toEqual({ type: 'number', value: 8, unit: 'px' });
    expect(get(tokens, '$link-color')).toMatchObject({ kind: 'color', value: { type: 'alias', ref: '$brand-primary' } });
    expect(get(tokens, '$font-stack')?.kind).toBe('typography');
    expect(get(tokens, '$hover')).toMatchObject({ value: undefined });
    expect(get(tokens, '$breakpoints-sm')?.value).toEqual({ type: 'number', value: 576, unit: 'px' });
    expect(get(tokens, '$breakpoints-md')?.line).toBe(9);
    expect(get(tokens, '$palette-primary')?.value).toMatchObject({ type: 'color', r: 1 });
    expect(get(tokens, '$palette-secondary')?.value).toMatchObject({ type: 'color', a: 0.5 });
    expect(tokens.find((t) => t.name === '$breakpoints')).toBeUndefined();
    expect(get(tokens, '$local', ['.button'])).toBeDefined();
    expect(get(tokens, '--button-pad', ['.button', 'mq(md)'])).toBeDefined();
  });
});

describe('parseCssTokens (sass + errors)', () => {
  it('reads indented sass variables with a line scanner', () => {
    const tokens = parseCssTokens({ path: 'a/_vars.sass', content: '// c\n$primary: #00f\n$gap: 4px !default\n.btn\n  color: $primary\n' });
    expect(tokens.map((t) => t.name)).toEqual(['$primary', '$gap']);
    expect(tokens[1]).toMatchObject({ line: 3, value: { value: 4, unit: 'px' }, source: 'scss-vars' });
  });

  it('reports syntax errors as issues and never throws', () => {
    const bad = { path: 'broken.css', content: ':root { --a: 1px; ' };
    const res = parseCssTokensWithIssues({ path: 'broken.css', content: ':root { --a: "unclosed }' });
    expect(res.tokens).toEqual([]);
    expect(res.issues[0]).toMatchObject({ file: 'broken.css', severity: 'warning' });
    expect(res.issues[0].line).toBeGreaterThan(0);
    expect(parseCssTokens(bad)).toEqual([]);
    expect(parseCssTokens({ path: 'empty.module.css', content: '' })).toEqual([]);
  });
});
