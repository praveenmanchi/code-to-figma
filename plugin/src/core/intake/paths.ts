// Path helpers shared by folder and zip intake. All paths use "/" and are relative.

/**
 * Normalises a user-supplied path: "\" → "/", strips drive letters, leading "/" and "./",
 * collapses empty segments. Returns null for empty paths or any path containing "..".
 */
export function normalisePath(input: string): string | null {
  const unified = input.replace(/\\/g, '/').replace(/^[A-Za-z]:\//, '');
  const segments = unified.split('/').filter((s) => s !== '' && s !== '.');
  if (segments.length === 0 || segments.includes('..')) return null;
  return segments.join('/');
}

/** The first path segment shared by every path, when every path lives below it. */
export function commonRoot(paths: readonly string[]): string | null {
  if (paths.length === 0) return null;
  const first = paths[0].split('/')[0];
  const shared = paths.every((p) => p.startsWith(`${first}/`));
  return shared ? first : null;
}

export function stripRoot(path: string, root: string | null): string {
  if (root === null) return path;
  const prefix = `${root}/`;
  return path.startsWith(prefix) ? path.slice(prefix.length) : path;
}
