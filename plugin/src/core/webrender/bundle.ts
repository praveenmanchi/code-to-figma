// Collects a component with everything it imports from its code folder, compiled for the sandbox. Nothing is run here (pure).
import { transform } from 'sucrase';
import type { SourceFile } from '../../shared/types';
import { scopeCss } from './cssModule';
import { isPackage, isScript, resolveImport } from './resolve';
import { globalStyles } from './styles';
import { RenderProblem, SANDBOX_PACKAGES } from './types';
import type { Bundle, CompiledModule, CssFile } from './types';

const REQUIRE = /\brequire\(\s*(['"])([^'"]+)\1\s*\)/g;
const MAX_MODULES = 200;
const PACKAGES = new Set(SANDBOX_PACKAGES);
const packageName = (spec: string): string => spec.split('/').slice(0, spec.startsWith('@') ? 2 : 1).join('/');

function compile({ path, content }: SourceFile): string {
  try {
    const { code } = transform(content, {
      // In a .ts file "<T>(x)" is a type, not an element.
      transforms: ['imports', ...(/\.ts$/.test(path) ? [] : (['jsx'] as const)), ...(/\.tsx?$/.test(path) ? (['typescript'] as const) : [])],
      jsxRuntime: 'automatic', production: true, filePath: path,
    });
    // "import.meta" is only allowed in ES modules.
    return code.replace(/\bimport\.meta\b/g, '__importMeta');
  } catch (e: unknown) {
    throw new RenderProblem(`${path} could not be compiled: ${e instanceof Error ? e.message.split('\n')[0].replace(/^Error transforming [^:]*: /, '') : 'unknown error'}`);
  }
}

const importsOf = (code: string): string[] => [...new Set([...code.matchAll(REQUIRE)].map((m) => m[2]))];

function link(spec: string, from: string, paths: ReadonlySet<string>): string | undefined {
  if (PACKAGES.has(spec)) return undefined;
  const found = resolveImport(spec, from, paths);
  if (found) return found;
  if (isPackage(spec)) throw new RenderProblem(`It uses the package ${packageName(spec)}, which is not part of the preview.`);
  if (/\.(svg|png|jpe?g|gif|webp|avif)$/i.test(spec)) throw new RenderProblem(`It imports the image ${spec}, and images are not read from the code folder.`);
  throw new RenderProblem(`${spec}, imported by ${from}, was not found in the code folder.`);
}

interface Graph {
  readonly modules: readonly CompiledModule[];
  /** Style sheets imported by the code, in import order. */
  readonly css: readonly CssFile[];
}

function styleModule(file: SourceFile): { readonly module: CompiledModule; readonly css: CssFile } {
  if (!/\.css$/.test(file.path)) throw new RenderProblem(`It uses the style sheet ${file.path}. Only plain CSS and Tailwind can be shown.`);
  const { css, names } = /\.module\.css$/.test(file.path) ? scopeCss(file) : { css: file.content, names: {} };
  const code = `module.exports = Object.assign({ __esModule: true, default: ${JSON.stringify(names)} }, ${JSON.stringify(names)});`;
  return { module: { path: file.path, code, links: {} }, css: { path: file.path, content: css } };
}

function collect(entries: readonly string[], byPath: ReadonlyMap<string, SourceFile>): Graph {
  const paths = new Set(byPath.keys());
  const modules = new Map<string, CompiledModule>();
  const css = new Map<string, CssFile>();
  const visit = (path: string): void => {
    if (modules.has(path)) return;
    if (modules.size >= MAX_MODULES) throw new RenderProblem(`It is made of more than ${MAX_MODULES} files.`);
    const file = byPath.get(path);
    if (!file) throw new RenderProblem(`${path} was not found in the code folder.`);
    if (!isScript(path)) {
      const style = styleModule(file);
      modules.set(path, style.module);
      css.set(path, style.css);
      return;
    }
    const code = compile(file);
    const links = Object.fromEntries(importsOf(code).flatMap((spec) => {
      const to = link(spec, path, paths);
      return to ? [[spec, to] as const] : [];
    }));
    modules.set(path, { path, code, links });
    Object.values(links).forEach(visit);
  };
  entries.forEach(visit);
  return { modules: [...modules.values()], css: [...css.values()] };
}

/** The Tailwind config and its own files; packages it asks for are answered in the sandbox. */
function configModules(config: string, byPath: ReadonlyMap<string, SourceFile>, known: ReadonlySet<string>): CompiledModule[] {
  const paths = new Set(byPath.keys());
  const seen = new Map<string, CompiledModule>();
  const visit = (path: string): void => {
    const file = byPath.get(path);
    if (!file || seen.has(path)) return;
    const code = compile(file);
    const links = Object.fromEntries(importsOf(code).flatMap((spec) => {
      const to = resolveImport(spec, path, paths);
      return to && isScript(to) ? [[spec, to] as const] : [];
    }));
    seen.set(path, { path, code, links });
    Object.values(links).forEach(visit);
  };
  visit(config);
  return [...seen.values()].filter((m) => !known.has(m.path));
}

/** Throws a RenderProblem when the component cannot be run on its own. */
export function bundleComponent(files: readonly SourceFile[], entry: string): Bundle {
  const byPath = new Map(files.map((f) => [f.path, f]));
  const { modules, css } = collect([entry], byPath);
  const global = globalStyles(files, entry, css.map((c) => c.content));
  const scoped = new Map(css.map((c) => [c.path, c]));
  const config = global.config ? configModules(global.config, byPath, new Set(modules.map((m) => m.path))) : [];
  return {
    entry,
    modules: [...modules, ...config],
    styles: [...new Set([...global.styles, ...css.map((c) => c.path)])],
    cssFiles: files.filter((f) => /\.css$/.test(f.path)).map((f) => scoped.get(f.path) ?? { path: f.path, content: f.content }),
    tailwind: global.tailwind,
    ...(global.config ? { config: global.config } : {}),
  };
}
