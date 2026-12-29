// Which style sheets of a code folder apply to a component (pure).
import type { SourceFile } from '../../shared/types';
import { dirOf, isScript, resolveImport } from './resolve';

const TAILWIND = /@tailwind\s+\w+|@import\s+["']tailwindcss|@theme\b/;
const CONFIG = /(^|\/)tailwind\.config\.[cm]?[jt]s$/;
/** Files an app usually starts from: the styles they import apply everywhere. */
const APP_ENTRY = /(^|\/)(main|app|_app)\.[jt]sx?$/i;
/** Also names of ordinary components. */
const MAYBE_ENTRY = /(^|\/)(layout|root|preview)\.[jt]sx?$/i;
/** Every component folder can have an "index" file too, so only those at the top count. */
const TOP_INDEX = /^([^/]+\/)?(src\/)?index\.[jt]sx?$|\/src\/index\.[jt]sx?$/;
const IN_COMPONENTS = /(^|\/)(components?|ui|atoms|molecules|organisms)\//i;
const isAppEntry = (path: string): boolean => isScript(path) && (APP_ENTRY.test(path) || TOP_INDEX.test(path) || (MAYBE_ENTRY.test(path) && !IN_COMPONENTS.test(path)));
/** Sets custom properties for the whole page, whoever imports it. */
const PAGE_TOKENS = /@theme\b|(:root|:host|\bhtml|\[data-[\w-]+[^\]]*\]|\.(dark|light))[^{}]*\{[^{}]*--[\w-]+\s*:/;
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

const cssImports = (file: SourceFile, paths: ReadonlySet<string>): string[] => [...file.content.matchAll(CSS_IMPORT)].flatMap((m) => resolveImport(m[1], file.path, paths) ?? []);

const namesIn = (css: readonly string[], pattern: RegExp): Set<string> => new Set(css.flatMap((c) => [...c.matchAll(pattern)].map((m) => m[1])));
const USED = /var\(\s*(--[\w-]+)/g;
const DEFINED = /(--[\w-]+)\s*:/g;

/** Style sheets with custom properties that are used and not set by the chosen ones, e.g. a token file that nothing in the folder imports. */
function tokenFiles(css: readonly SourceFile[], chosen: ReadonlySet<string>, own: readonly string[]): string[] {
  const taken = [...css.filter((f) => chosen.has(f.path)).map((f) => f.content), ...own];
  const defined = namesIn(taken, DEFINED);
  const open = [...namesIn(taken, USED)].filter((n) => !defined.has(n));
  if (open.length === 0) return [];
  const found = css.filter((f) => !chosen.has(f.path)).filter((f) => { const has = namesIn([f.content], DEFINED); return open.some((n) => has.has(n)); }).map((f) => f.path);
  // A token can point at another one in a further file.
  return found.length === 0 ? [] : [...tokenFiles(css, new Set([...chosen, ...found]), own), ...found];
}

export interface GlobalStyles {
  readonly styles: readonly string[];
  readonly tailwind: boolean;
  readonly config?: string;
}

/** `own` is the CSS the component imports itself. */
export function globalStyles(files: readonly SourceFile[], entry: string, own: readonly string[] = []): GlobalStyles {
  const paths = new Set(files.map((f) => f.path));
  const css = files.filter((f) => isPlainCss(f.path));
  const main = nearest(css.filter((f) => /@tailwind\s|@import\s+["']tailwindcss/.test(f.content)), entry) ?? nearest(css.filter((f) => TAILWIND.test(f.content)), entry);
  const config = nearest(files.filter((f) => CONFIG.test(f.path)), entry)?.path;
  const fromApp = files.filter((f) => isAppEntry(f.path)).flatMap((f) => cssImports(f, paths));
  const chosen = [...(main ? [main.path] : []), ...fromApp.filter(isPlainCss)];
  // Style sheets of other components, which only those load.
  const others = new Set(files.filter((f) => isScript(f.path) && !isAppEntry(f.path)).flatMap((f) => cssImports(f, paths)).filter((p) => !fromApp.includes(p)));
  const shared = css.filter((f) => !others.has(f.path) || PAGE_TOKENS.test(f.content));
  return {
    // When nothing says which ones the app loads, all that belong to no other component are taken.
    styles: chosen.length > 0 ? [...new Set([...tokenFiles([...shared, ...css.filter((f) => chosen.includes(f.path) && !shared.includes(f))], new Set(chosen), own), ...chosen])] : shared.map((f) => f.path),
    tailwind: main !== undefined || config !== undefined,
    ...(config ? { config } : {}),
  };
}
