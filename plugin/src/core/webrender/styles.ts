// Which style sheets of a code folder apply to a component (pure).
import type { SourceFile } from '../../shared/types';
import { dirOf, isScript, resolveImport } from './resolve';

const TAILWIND = /@tailwind\s+\w+|@import\s+["']tailwindcss|@theme\b/;
const CONFIG = /(^|\/)tailwind\.config\.[cm]?[jt]s$/;
/** Files an app usually starts from: the styles they import apply everywhere. */
const APP_ENTRY = /(^|\/)(main|index|app|_app|layout|root|preview)\.[jt]sx?$/i;
const CSS_IMPORT = /import\s+["']([^"']+\.css)["']/g;

const isPlainCss = (path: string): boolean => /\.css$/.test(path) && !/\.module\.css$/.test(path);

const sharedDirs = (a: string, b: string): number => {
  const [x, y] = [dirOf(a).split('/'), dirOf(b).split('/')];
  const end = x.findIndex((d, i) => d !== y[i]);
  return end === -1 ? x.length : end;
};

/** The file closest to the component; the first one by path when several are. */
function nearest(files: readonly SourceFile[], entry: string): SourceFile | undefined {
  return [...files].sort((a, b) => sharedDirs(b.path, entry) - sharedDirs(a.path, entry) || a.path.localeCompare(b.path))[0];
}

export interface GlobalStyles {
  readonly styles: readonly string[];
  readonly tailwind: boolean;
  readonly config?: string;
}

export function globalStyles(files: readonly SourceFile[], entry: string): GlobalStyles {
  const paths = new Set(files.map((f) => f.path));
  const css = files.filter((f) => isPlainCss(f.path));
  const main = nearest(css.filter((f) => /@tailwind\s|@import\s+["']tailwindcss/.test(f.content)), entry) ?? nearest(css.filter((f) => TAILWIND.test(f.content)), entry);
  const config = nearest(files.filter((f) => CONFIG.test(f.path)), entry)?.path;
  const fromApp = files.filter((f) => isScript(f.path) && APP_ENTRY.test(f.path)).flatMap((f) =>
    [...f.content.matchAll(CSS_IMPORT)].flatMap((m) => resolveImport(m[1], f.path, paths) ?? []));
  const chosen = [...(main ? [main.path] : []), ...fromApp.filter(isPlainCss)];
  return {
    // Nothing says which ones the app loads, so all of them are taken.
    styles: [...new Set(chosen.length > 0 ? chosen : css.map((f) => f.path))],
    tailwind: main !== undefined || config !== undefined,
    ...(config ? { config } : {}),
  };
}
