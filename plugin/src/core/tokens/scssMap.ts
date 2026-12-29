// Splits a comma-separated list at top level (outside parentheses and quotes).

export interface ListEntry {
  readonly text: string;
  /** Offset of the entry within the input. */
  readonly offset: number;
}

/** Split `a: 1, b: rgba(0, 0, 0, .5)` into top-level entries; empty entries (trailing commas) are dropped. */
export function splitTopLevel(input: string): ListEntry[] {
  const entries: ListEntry[] = [];
  let depth = 0;
  let quote = '';
  let start = 0;
  const push = (end: number): void => {
    const text = input.slice(start, end);
    if (text.trim() !== '') entries.push({ text, offset: start });
  };
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (ch === ',' && depth === 0) {
      push(i);
      start = i + 1;
    }
  }
  push(input.length);
  return entries;
}
