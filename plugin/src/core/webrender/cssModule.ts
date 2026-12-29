// CSS modules: gives the classes of a file their own names (pure).
import postcss from 'postcss';
import { RenderProblem } from './types';
import type { CssFile } from './types';

const CLASS = /\.(-?[A-Za-z_][\w-]*)/g;

export interface ScopedCss {
  readonly css: string;
  readonly names: Readonly<Record<string, string>>;
}

export function scopeCss({ path, content }: CssFile): ScopedCss {
  const prefix = path.replace(/[^\w]+/g, '_');
  const found = new Set<string>();
  const scoped = (selector: string): string =>
    // ":global(.x)" keeps its name.
    selector.split(/(:global\([^)]*\))/).map((part) => (part.startsWith(':global(') ? part.slice(8, -1) : part.replace(CLASS, (_, name: string) => {
      found.add(name);
      return `.${prefix}__${name}`;
    }))).join('');
  const root = postcss.parse(content);
  if (/\bcomposes\s*:/.test(content)) throw new RenderProblem(`${path} uses "composes", which the preview does not support.`);
  root.walkRules((rule) => {
    const inKeyframes = rule.parent?.type === 'atrule' && /keyframes$/.test((rule.parent as postcss.AtRule).name);
    if (!inKeyframes) rule.selector = scoped(rule.selector);
  });
  return { css: root.toString(), names: Object.fromEntries([...found].map((n) => [n, `${prefix}__${n}`])) };
}
