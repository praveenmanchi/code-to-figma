import { describe, expect, it } from 'vitest';
import type { SourceFile } from '../../shared/types';
import { bundleComponent } from './bundle';
import { scopeCss } from './cssModule';
import { joinPath, resolveImport } from './resolve';
import { globalStyles } from './styles';

const files = (list: Readonly<Record<string, string>>): SourceFile[] => Object.entries(list).map(([path, content]) => ({ path, content }));
const why = (list: Readonly<Record<string, string>>, entry = 'X.tsx') => () => bundleComponent(files(list), entry);

describe('resolveImport', () => {
  const paths = new Set(['src/lib/cn.ts', 'src/ui/index.tsx', 'apps/a/src/lib/cn.ts', 'x.ts']);
  it('finds files without an ending, folders and TypeScript behind .js', () => {
    expect(resolveImport('../lib/cn', 'src/ui/Button.tsx', paths)).toBe('src/lib/cn.ts');
    expect(resolveImport('../ui', 'src/lib/a.ts', paths)).toBe('src/ui/index.tsx');
    expect(resolveImport('./cn.js', 'src/lib/a.ts', paths)).toBe('src/lib/cn.ts');
  });
  it('takes the closest file for an alias', () => {
    expect(resolveImport('@/lib/cn', 'apps/a/src/ui/B.tsx', paths)).toBe('apps/a/src/lib/cn.ts');
    expect(resolveImport('@/lib/cn', 'src/ui/B.tsx', paths)).toBe('src/lib/cn.ts');
  });
  it('does not leave the folder', () => {
    expect(joinPath('a', '../../x')).toBeUndefined();
    expect(resolveImport('../../x', 'a/b.ts', paths)).toBeUndefined();
  });
});

describe('bundleComponent', () => {
  it('compiles the component and what it imports, without types', () => {
    const b = bundleComponent(files({
      'ui/X.tsx': "import type { A } from 'some-types';\nimport { cn } from '@/lib/cn';\nexport const X = (p: A) => <b className={cn('a')} {...p} />;",
      'lib/cn.ts': 'export const id = <T>(x: T): T => x;\nexport const cn = (s: string) => s + import.meta.env.MODE;',
      'other.tsx': 'not used',
    }), 'ui/X.tsx');
    expect(b.modules.map((m) => m.path)).toEqual(['ui/X.tsx', 'lib/cn.ts']);
    expect(b.modules[0].links).toEqual({ '@/lib/cn': 'lib/cn.ts' });
    expect(b.modules[0].code).not.toContain('some-types');
    expect(b.modules[1].code).toContain('__importMeta.env');
  });
  it('copes with files that import each other', () => {
    expect(bundleComponent(files({ 'a.ts': "import './b'; export const a = 1;", 'b.ts': "import './a'; export const b = 1;" }), 'a.ts').modules).toHaveLength(2);
  });
  it('says why a component cannot be run', () => {
    expect(why({ 'X.tsx': "import { motion } from '@scope/motion/react'; export const X = motion;" })).toThrow('It uses the package @scope/motion, which is not part of the preview.');
    expect(why({ 'X.tsx': "import logo from './logo.svg'; export const X = logo;" })).toThrow('images are not read');
    expect(why({ 'X.tsx': "import { a } from './a'; export const X = a;" })).toThrow('./a, imported by X.tsx, was not found');
    expect(why({ 'X.tsx': "import './x.scss'; export const X = 1;", 'x.scss': '' })).toThrow('Only plain CSS and Tailwind');
    expect(why({ 'X.tsx': 'export const X = () => <div' })).toThrow('X.tsx could not be compiled');
    expect(why({}, 'gone.tsx')).toThrow('gone.tsx was not found');
  });
  it('gives CSS modules their own names, in the code and in the style sheet', () => {
    const b = bundleComponent(files({ 'X.jsx': "import s from './x.module.css'; export default () => <b className={s.card} />;", 'x.module.css': '.card{color:red}' }), 'X.jsx');
    expect(b.cssFiles[0].content).toContain('.x_module_css__card{');
    expect(b.modules[1].code).toContain('"card":"x_module_css__card"');
    expect(b.styles).toEqual(['x.module.css']);
  });
  it('takes the Tailwind config with its own files', () => {
    const b = bundleComponent(files({
      'X.tsx': 'export const X = 1;', 'app.css': '@tailwind base;', 'tailwind.config.js': "const c = require('./colors'); module.exports = { plugins: [require('daisyui')], c };", 'colors.js': 'module.exports = {};',
    }), 'X.tsx');
    expect(b).toMatchObject({ tailwind: true, config: 'tailwind.config.js', styles: ['app.css'] });
    expect(b.modules.map((m) => m.path)).toEqual(['X.tsx', 'tailwind.config.js', 'colors.js']);
  });
});

describe('scopeCss', () => {
  it('keeps global names and keyframes', () => {
    const { css, names } = scopeCss({ path: 'a.module.css', content: '.a:hover .b, :global(.c){top:.5px}@keyframes k{50.5%{top:0}}' });
    expect(css).toBe('.a_module_css__a:hover .a_module_css__b, .c{top:.5px}@keyframes k{50.5%{top:0}}');
    expect(Object.keys(names)).toEqual(['a', 'b']);
  });
  it('refuses composes', () => {
    expect(() => scopeCss({ path: 'a.module.css', content: '.a{composes:b}' })).toThrow('composes');
  });
});

describe('globalStyles', () => {
  it('takes the Tailwind file next to the component and what the app imports', () => {
    const list = files({ 'a/theme.css': '@import "tailwindcss";', 'b/theme.css': '@import "tailwindcss";', 'b/src/main.tsx': "import './reset.css';", 'b/src/reset.css': '', 'b/unused.css': '' });
    expect(globalStyles(list, 'b/ui/X.tsx').styles).toEqual(['b/theme.css', 'b/src/reset.css']);
  });
  it('does not mistake the index file of a component for the app', () => {
    const list = files({ 'styles/globals.css': ':root{--brand:red}', 'components/Card/index.tsx': "import './Card.css';", 'components/Card/Card.css': 'button{font-size:30px}', 'components/Btn/index.tsx': "import './Btn.css';", 'components/Btn/Btn.css': '.b{color:var(--brand)}' });
    expect(globalStyles(list, 'components/Btn/index.tsx').styles).toEqual(['styles/globals.css']);
  });
  it('adds the file that sets a missing custom property', () => {
    const list = files({ 'src/index.tsx': "import './app.css';", 'src/app.css': '', 'tokens.css': ':root{--brand:red}', 'print.css': 'b{color:red}' });
    expect(globalStyles(list, 'src/Btn.tsx', ['.b{color:var(--brand)}']).styles).toEqual(['tokens.css', 'src/app.css']);
  });
  it('follows tokens through files, but leaves other components out', () => {
    const list = files({ 'src/main.tsx': "import './app.css';", 'src/app.css': '', 't/a.css': ':root{--primary:var(--blue)}', 't/b.css': ':root{--blue:#00f}', 'c/Card.tsx': "import './Card.css';", 'c/Card.css': '.card{--primary:red} button{font-size:30px}' });
    expect(globalStyles(list, 'c/Btn.tsx', ['.b{color:var(--primary)}']).styles).toEqual(['t/b.css', 't/a.css', 'src/app.css']);
  });
  it('keeps the tokens a theme provider or an app file imports', () => {
    expect(globalStyles(files({ 'theme/Provider.tsx': "import './t.css';", 'theme/t.css': ':root{--p:red}' }), 'c/Btn.tsx').styles).toEqual(['theme/t.css']);
    expect(globalStyles(files({ 'ui/App.tsx': "import './t.css';", 'ui/t.css': 'b{color:red}' }), 'c/Btn.tsx').styles).toEqual(['ui/t.css']);
  });
  it('takes every plain style sheet when nothing says which ones are used', () => {
    expect(globalStyles(files({ 'a.css': '', 'b.css': '', 'c.module.css': '' }), 'X.tsx')).toEqual({ styles: ['a.css', 'b.css'], tailwind: false });
  });
});
