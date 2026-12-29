// Keeps finished pictures up to a size, so that browsing many of them does not fill the memory.
type Kept = { readonly status: string };

/** Always enough for one screen. */
const MIN_KEPT = 16;

/** Stores the newest one last, and drops the ones asked for longest ago. Unfinished ones stay. */
export function keep<S extends Kept>(known: Map<string, S>, key: string, state: S, sizeOf: (s: S) => number, maxSize: number): void {
  known.delete(key);
  known.set(key, state);
  let total = [...known.values()].reduce((n, s) => n + sizeOf(s), 0);
  for (const [k, s] of [...known].slice(0, Math.max(0, known.size - MIN_KEPT))) {
    if (total <= maxSize) return;
    if (s.status === 'ready') { known.delete(k); total -= sizeOf(s); }
  }
}

/** The one that was asked for just now is dropped last. */
export function used<S>(known: Map<string, S>, key: string): S | undefined {
  const found = known.get(key);
  if (found !== undefined) { known.delete(key); known.set(key, found); }
  return found;
}
