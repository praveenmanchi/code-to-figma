// Small text helpers shared by the regex-based discoverers.

/** Returns a function mapping a character offset to a 1-based line number. */
export function createLineLookup(text: string): (offset: number) => number {
  const starts: number[] = [0];
  for (let i = 0; i < text.length; i += 1) {
    if (text.charCodeAt(i) === 10) starts.push(i + 1);
  }
  return (offset: number): number => {
    let lo = 0;
    let hi = starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= offset) lo = mid;
      else hi = mid - 1;
    }
    return lo + 1;
  };
}

/** Index of the `}` matching the `{` at `openIdx`; the last index if unbalanced. */
export function findMatchingBrace(code: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < code.length; i += 1) {
    const ch = code[i];
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return code.length - 1;
}

/** Replaces every non-newline char in [start, end) with a space. Mutates only the local buffer passed in. */
export function blankRange(buf: string[], start: number, end: number): void {
  for (let i = Math.max(0, start); i < Math.min(end, buf.length); i += 1) {
    if (buf[i] !== '\n') buf[i] = ' ';
  }
}

/** Order-preserving de-duplication. */
export function unique<T>(items: readonly T[]): T[] {
  return [...new Set(items)];
}
