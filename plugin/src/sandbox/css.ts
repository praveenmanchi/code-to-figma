// Compiles the style sheets of the component. Tailwind runs here, because its config and plugins are the user's code.
import { compile } from 'tailwindcss';
import indexCss from 'tailwindcss/index.css?raw';
import preflightCss from 'tailwindcss/preflight.css?raw';
import themeCss from 'tailwindcss/theme.css?raw';
import utilitiesCss from 'tailwindcss/utilities.css?raw';
import type { Bundle } from '../core/webrender/types';
import { hasTailwindCss, modernise, V3, withoutClasses } from './tailwind3';

const OWN: Readonly<Record<string, string>> = {
  tailwindcss: indexCss, 'tailwindcss/index.css': indexCss, 'tailwindcss/preflight': preflightCss, 'tailwindcss/preflight.css': preflightCss,
  'tailwindcss/theme': themeCss, 'tailwindcss/theme.css': themeCss, 'tailwindcss/utilities': utilitiesCss, 'tailwindcss/utilities.css': utilitiesCss,
};

const join = (base: string, id: string): string => {
  const parts = id.startsWith('/') ? [] : base.split('/').filter(Boolean);
  return id.split('/').reduce<readonly string[]>((at, p) => (p === '' || p === '.' ? at : p === '..' ? at.slice(0, -1) : [...at, p]), parts).join('/');
};
const dirOf = (path: string): string => path.split('/').slice(0, -1).join('/');

export interface CompiledCss {
  readonly css: string;
  readonly notes: readonly string[];
}

const entryOf = (bundle: Bundle): string => {
  const entries = bundle.styles.map((path) => `@import "/${path}";`).join('\n');
  return bundle.tailwind && !hasTailwindCss(bundle) ? `@import "tailwindcss";\n${bundle.config ? `@config "/${bundle.config}";\n` : ''}${V3}${entries}` : entries;
};

const UNKNOWN = /Cannot apply unknown utility class [`'"]?([^`'"\s]+)/;

/** One class that Tailwind does not know in an "@apply" is left out, instead of losing all styles. */
export async function compileCss(bundle: Bundle, classes: readonly string[], load: (path: string) => unknown, unknown: ReadonlySet<string> = new Set()): Promise<CompiledCss> {
  try {
    return await compileOnce(bundle, classes, load, unknown);
  } catch (e: unknown) {
    const name = e instanceof Error ? UNKNOWN.exec(e.message)?.[1] : undefined;
    if (name === undefined || unknown.has(name)) throw e;
    return compileCss(bundle, classes, load, new Set([...unknown, name]));
  }
}

async function compileOnce(bundle: Bundle, classes: readonly string[], load: (path: string) => unknown, unknown: ReadonlySet<string>): Promise<CompiledCss> {
  const files = new Map(bundle.cssFiles.map((c) => [c.path, c.content]));
  const notes = new Set<string>(unknown.size > 0 ? [`Tailwind does not know ${[...unknown].join(', ')}, used with @apply, so it is left out.`] : []);
  const loadStylesheet = async (id: string, base: string) => {
    const own = OWN[id];
    if (own !== undefined) return { path: id, base, content: own };
    const wanted = join(base, id);
    const path = [wanted, `${wanted}.css`].find((p) => files.has(p));
    if (path === undefined) {
      notes.add(`The styles of ${id} are not in the code folder, so they are left out.`);
      return { path: id, base, content: '' };
    }
    return { path, base: dirOf(path), content: withoutClasses(modernise(files.get(path) ?? '', bundle.config), unknown) };
  };
  const loadModule = async (id: string, base: string, kind: 'plugin' | 'config') => {
    const path = join(base, id);
    if (id.startsWith('.') || id.startsWith('/')) {
      const loaded = load(path) as { default?: unknown } | undefined;
      return { path, base: dirOf(path), module: (loaded?.default ?? loaded) as never };
    }
    notes.add(`The Tailwind ${kind} ${id} is not in the code folder, so it is left out.`);
    return { path: id, base, module: (kind === 'plugin' ? () => undefined : {}) as never };
  };
  const compiler = await compile(entryOf(bundle), { base: '', loadStylesheet, loadModule });
  return { css: compiler.build([...classes]), notes: [...notes] };
}

export function classesIn(root: Element): string[] {
  return [...new Set([root, ...root.querySelectorAll('*')].flatMap((el) => [...el.classList]))];
}
