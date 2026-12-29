// Compiles the style sheets of the component. Tailwind runs here, because its config and plugins are the user's code.
import { compile } from 'tailwindcss';
import indexCss from 'tailwindcss/index.css?raw';
import preflightCss from 'tailwindcss/preflight.css?raw';
import themeCss from 'tailwindcss/theme.css?raw';
import utilitiesCss from 'tailwindcss/utilities.css?raw';
import type { Bundle } from '../core/webrender/types';

const OWN: Readonly<Record<string, string>> = {
  tailwindcss: indexCss, 'tailwindcss/index.css': indexCss, 'tailwindcss/preflight': preflightCss, 'tailwindcss/preflight.css': preflightCss,
  'tailwindcss/theme': themeCss, 'tailwindcss/theme.css': themeCss, 'tailwindcss/utilities': utilitiesCss, 'tailwindcss/utilities.css': utilitiesCss,
};

/** What Tailwind 3 has different names or sizes for. */
const V3 = `@theme default {
  --radius-sm: 0.125rem; --radius: 0.25rem;
  --shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05); --shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1);
  --default-ring-width: 3px; --default-ring-color: rgb(59 130 246 / 0.5);
}
@layer base { *, ::before, ::after { border-color: #e5e7eb; } }
`;

const V3_LINE = /@tailwind\s+(base|components|utilities|variants|screens)\s*;/g;

/** "@tailwind base;" and so on, as the current version writes them. */
export function modernise(css: string, config: string | undefined): string {
  if (!/@tailwind\s+(base|components)\b/.test(css)) return css;
  const rest = css.replace(V3_LINE, '');
  return `@import "tailwindcss";\n${config ? `@config "/${config}";\n` : ''}${V3}${rest}`;
}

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
  const hasTailwind = bundle.styles.some((s) => /@tailwind\s|tailwindcss/.test(bundle.cssFiles.find((c) => c.path === s)?.content ?? ''));
  // Only a config was found: the style sheet that loads Tailwind is not in the folder.
  return bundle.tailwind && !hasTailwind ? `@import "tailwindcss";\n${bundle.config ? `@config "/${bundle.config}";\n` : ''}${V3}${entries}` : entries;
};

export async function compileCss(bundle: Bundle, classes: readonly string[], load: (path: string) => unknown): Promise<CompiledCss> {
  const files = new Map(bundle.cssFiles.map((c) => [c.path, c.content]));
  const notes = new Set<string>();
  const loadStylesheet = async (id: string, base: string) => {
    const own = OWN[id];
    if (own !== undefined) return { path: id, base, content: own };
    const wanted = join(base, id);
    const path = [wanted, `${wanted}.css`].find((p) => files.has(p));
    if (path === undefined) {
      notes.add(`The styles of ${id} are not in the code folder, so they are left out.`);
      return { path: id, base, content: '' };
    }
    return { path, base: dirOf(path), content: modernise(files.get(path) ?? '', bundle.config) };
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
