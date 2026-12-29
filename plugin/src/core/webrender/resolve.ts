// Finds the file an import means, among the files of one code folder (pure).
const SCRIPT = /\.(tsx|ts|jsx|js)$/;
const TRIES = ['', '.tsx', '.ts', '.jsx', '.js', '/index.tsx', '/index.ts', '/index.jsx', '/index.js'];

export const isScript = (path: string): boolean => SCRIPT.test(path);
export const dirOf = (path: string): string => path.split('/').slice(0, -1).join('/');

/** "a/b" + "../c" → "a/c"; undefined when it leaves the folder. */
export function joinPath(dir: string, relative: string): string | undefined {
  const parts = dir === '' ? [] : dir.split('/');
  const joined = relative.split('/').reduce<readonly string[] | undefined>((at, part) => {
    if (!at || part === '' || part === '.') return at;
    if (part !== '..') return [...at, part];
    return at.length > 0 ? at.slice(0, -1) : undefined;
  }, parts);
  return joined?.join('/');
}

function existing(base: string, paths: ReadonlySet<string>): string | undefined {
  // TypeScript code may import "./x.js" and mean x.ts.
  const bases = /\.jsx?$/.test(base) ? [base, base.replace(/\.jsx?$/, '')] : [base];
  return bases.flatMap((b) => TRIES.map((t) => b + t)).find((p) => paths.has(p));
}

const ALIAS = /^(?:@|~|#|src)\/(.+)$/;

/** Aliases such as "@/lib/cn": the settings that define them are not read, so the nearest folder that has the file wins. */
function aliased(rest: string, from: string, paths: ReadonlySet<string>): string | undefined {
  const dirs = dirOf(from).split('/').filter(Boolean);
  const roots = dirs.map((_, i) => dirs.slice(0, dirs.length - i).join('/')).concat('');
  return roots.flatMap((r) => [r, r ? `${r}/src` : 'src']).map((r) => existing(r ? `${r}/${rest}` : rest, paths)).find((p) => p !== undefined);
}

export function resolveImport(spec: string, from: string, paths: ReadonlySet<string>): string | undefined {
  if (spec.startsWith('.')) {
    const base = joinPath(dirOf(from), spec);
    return base === undefined ? undefined : existing(base, paths);
  }
  const rest = ALIAS.exec(spec)?.[1];
  return rest === undefined ? undefined : aliased(rest, from, paths);
}

/** Whether an import that was not found is a package rather than a file of the project. */
export const isPackage = (spec: string): boolean => !spec.startsWith('.') && !ALIAS.test(spec);
