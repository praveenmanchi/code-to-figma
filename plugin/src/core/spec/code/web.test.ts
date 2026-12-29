import { describe, expect, it } from 'vitest';
import type { SourceFile } from '../../../shared/types';
import { declarationValues, selectorState } from './cssDeclarations';
import { extractSpec } from './index';
import { createTokenLookup } from './tokenLookup';
import { color, comp, dim, find, hexOf, numOf, strOf, tok } from './testUtils';
import { resolveImport } from './web';

const tokens = [tok('--color-brand', 'web', color(0.1216, 0.3686, 1)), tok('--radius-lg', 'web', dim(12)), tok('--space', 'web', dim(1, 'rem'))];

function web(name: string, content: string, extra: readonly SourceFile[] = [], path = 'src/C.tsx'): ReturnType<typeof extractSpec> {
  const file = { path, content };
  return extractSpec(comp(name, 'web', 'react', path), file, tokens, [file, ...extra]);
}

describe('web extraction: Tailwind', () => {
  it('tv() with base, compound variants and boolean defaults', () => {
    const s = web(
      'Badge',
      `import { tv } from 'tailwind-variants';
const badge = tv({
  base: ['h-6', 'px-2'],
  variants: { tone: { info: 'bg-brand', muted: \`text-[#999]\` }, outline: { true: 'border' } },
  compoundVariants: [{ tone: 'info', outline: true, class: 'border-brand' }, 'skip', { tone: 'muted', className: 'opacity-50' }],
  defaultVariants: { tone: 'info', outline: false, size: x },
});
export function Badge() { return <span className={badge()} />; }`,
    );
    expect(numOf(find(s, 'height'))).toBe(24);
    expect(hexOf(find(s, 'background', 'default', { tone: 'info' }))).toBe('#1F5EFF');
    expect(find(s, 'border-color', 'default', { tone: 'info', outline: 'true' })?.tokenRef).toBe('--color-brand');
    expect(numOf(find(s, 'opacity', 'default', { tone: 'muted' }))).toBe(0.5);
    expect(s.variantProps).toEqual([
      { name: 'tone', values: ['info', 'muted'], defaultValue: 'info' },
      { name: 'outline', values: ['true'] },
    ]);
  });

  it('cva without config, inline cva, and unrelated cva calls are ignored', () => {
    const s = web('Tag', `const other = cva('h-99');\nconst tag = cva('h-5');\nexport const Tag = () => <i className={tag()} />;`);
    expect(numOf(find(s, 'height'))).toBe(20);
    const inline = web('Pill', `export function Pill() { const v = cva('h-7', { variants: { x: { a: 'h-8', [k]: 'h-9' }, y: 'h-1' } }); return <b className={v()} />; }`);
    expect(numOf(find(inline, 'height'))).toBe(28);
    expect(inline.variantProps).toEqual([{ name: 'x', values: ['a'] }]);
  });

  it('conditionals: state names, negation, boolean and equality variants, uncertain tests, clsx objects', () => {
    const s = web(
      'Toggle',
      `export function Toggle({ on, isDisabled, size, x }) {
  return <button className={cn('h-8', isDisabled && 'opacity-40', !on ? 'bg-white' : 'bg-brand', size === 'lg' && 'h-12', x > 1 ? 'px-1' : 'px-2', { 'border': props.pressed, shorthand }, \`gap-\${x} rounded-lg\`)}>
    <span className="text-sm" />
    <i className={'h-' + x} />
  </button>;
}`,
    );
    expect(numOf(find(s, 'opacity', 'disabled'))).toBe(0.4);
    expect(hexOf(find(s, 'background', 'default', { on: 'false' }))).toBe('#FFFFFF');
    expect(hexOf(find(s, 'background', 'default', { on: 'true' }))).toBe('#1F5EFF');
    expect(numOf(find(s, 'height', 'default', { size: 'lg' }))).toBe(48);
    expect(find(s, 'padding-x')).toMatchObject({ value: { value: 8 }, confidence: 0.6 });
    expect(numOf(find(s, 'border-width', 'pressed'))).toBe(1);
    expect(find(s, 'radius')?.tokenRef).toBe('--radius-lg');
    expect(numOf(find(s, 'font-size'))).toBe(14);
    expect(s.variantProps).toEqual([
      { name: 'on', values: ['true', 'false'], defaultValue: 'false' },
      { name: 'size', values: ['lg'] },
    ]);
  });

  it('falls back to the whole module when the component is not found; empty JSX expressions are skipped', () => {
    const s = web('Ghost', `const a = <div className={/* none */} />;\nconst b = <div className="h-3" />;`);
    expect(numOf(find(s, 'height'))).toBe(12);
  });

  it('rounded-full without a height becomes 9999', () => {
    expect(numOf(find(web('R', `export const R = () => <i className="rounded-full" />;`), 'radius'))).toBe(9999);
  });

  it('unparseable source yields an empty spec', () => {
    expect(web('Y', '<<<>>>').props).toEqual([]);
  });
});

describe('web extraction: CSS', () => {
  const moduleCss = {
    path: 'src/Button.module.css',
    content: `.button { background: var(--color-brand); height: 40px; padding: 8px 16px; border-radius: var(--radius-lg) 0; }
.button:hover { background-color: #000; }
.button:hover:focus { color: red; }
.button::before { color: red; }
.other { height: 1px; }`,
  };

  it('CSS Modules via default import, computed string keys', () => {
    const s = web(
      'Button',
      `import styles from './Button.module.css';\nexport function Button() { return <button className={cn(styles.button, styles['missing'], styles[dyn], other.x)} />; }`,
      [moduleCss],
      'src/Button.tsx',
    );
    expect(find(s, 'background')).toMatchObject({ tokenRef: '--color-brand', file: 'src/Button.module.css', line: 1 });
    expect([numOf(find(s, 'height')), numOf(find(s, 'padding-y')), numOf(find(s, 'padding-x')), numOf(find(s, 'radius'))]).toEqual([40, 8, 16, 12]);
    expect(hexOf(find(s, 'background', 'hover'))).toBe('#000000');
    expect(find(s, 'foreground', 'hover')).toBeUndefined();
  });

  it('missing module file yields nothing', () => {
    const s = web('B', `import s from './Gone.module.css';\nexport const B = () => <b className={s.x} />;`);
    expect(s.props).toEqual([]);
  });

  it('plain classes from imported stylesheets (SCSS), otherwise from any stylesheet', () => {
    const scss = { path: 'src/styles/card.scss', content: `$x: 1px;\n.card { border: 1px solid var(--color-brand); font-weight: bold; font-family: "Inter", sans-serif; opacity: .9; }\n.card[aria-selected='true'] { color: #fff; }` };
    const s = web('Card', `import '../src/styles/card.scss';\nexport const Card = () => <div className="card h-2 hover:md:card" />;`, [scss], 'src/Card.tsx');
    expect(find(s, 'border-color')?.tokenRef).toBe('--color-brand');
    expect(numOf(find(s, 'border-width'))).toBe(1);
    expect(numOf(find(s, 'font-weight'))).toBe(700);
    expect(strOf(find(s, 'font-family'))).toBe('Inter');
    expect(numOf(find(s, 'opacity'))).toBe(0.9);
    expect(hexOf(find(s, 'foreground', 'selected'))).toBe('#FFFFFF');
    const anywhere = web('Card', `export const Card = () => <div className="card" />;`, [scss, { path: 'src/broken.css', content: '.card { color: ' }]);
    expect(numOf(find(anywhere, 'font-weight'))).toBe(700);
  });
});

describe('css helpers', () => {
  const lookup = createTokenLookup(tokens);

  it('selectorState', () => {
    expect(selectorState('.btn', 'btn')).toBe('default');
    expect(selectorState('.btn:active', 'btn')).toBe('pressed');
    expect(selectorState('.btn[disabled]', 'btn')).toBe('disabled');
    expect(selectorState('.btn:nth-child(2)', 'btn')).toBeUndefined();
    expect(selectorState('.btn .icon', 'btn')).toBeUndefined();
    expect(selectorState('.btn-x', 'btn')).toBeUndefined();
  });

  it('declarationValues covers the shorthand and longhand properties', () => {
    expect(declarationValues('padding-inline', 'var(--space)', lookup)).toEqual([['padding-x', { tokenRef: '--space', value: { type: 'number', value: 16, unit: 'px' } }]]);
    expect(declarationValues('padding-top', '2px', lookup)[0][0]).toBe('padding-y');
    expect(declarationValues('min-height', '2rem', lookup)[0][1].value).toMatchObject({ value: 32 });
    expect(declarationValues('border-width', '2px', lookup)[0][0]).toBe('border-width');
    expect(declarationValues('border-color', 'black', lookup)[0][1].value).toMatchObject({ r: 0 });
    expect(declarationValues('font-weight', '500', lookup)[0][1].value).toMatchObject({ value: 500 });
    expect(declarationValues('font-weight', 'normal', lookup)[0][1].value).toMatchObject({ value: 400 });
    expect(declarationValues('font-weight', 'lighter', lookup)[0][1]).toEqual({});
    expect(declarationValues('opacity', 'calc(1)', lookup)).toEqual([]);
    expect(declarationValues('gap', '4px', lookup)[0][0]).toBe('gap');
    expect(declarationValues('display', 'flex', lookup)).toEqual([]);
    expect(declarationValues('border', 'none', lookup)).toEqual([]);
  });

  it('resolveImport', () => {
    expect(resolveImport('a/b/C.tsx', '../x/y.css')).toBe('a/x/y.css');
    expect(resolveImport('C.tsx', './y.css')).toBe('y.css');
    expect(resolveImport('C.tsx', 'pkg/y.css')).toBeUndefined();
  });
});
