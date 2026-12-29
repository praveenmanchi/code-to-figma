// Lexical helpers for Swift sources: comment blanking, brace matching and statement extraction.

/** Replace comments with spaces (newlines kept) so offsets and line numbers stay valid. String literals are preserved. */
export function blankComments(src: string): string {
  const out: string[] = [];
  let i = 0;
  while (i < src.length) {
    const two = src.slice(i, i + 2);
    if (two === '//') {
      const end = src.indexOf('\n', i);
      const stop = end < 0 ? src.length : end;
      out.push(' '.repeat(stop - i));
      i = stop;
    } else if (two === '/*') {
      const end = src.indexOf('*/', i + 2);
      const stop = end < 0 ? src.length : end + 2;
      out.push(src.slice(i, stop).replace(/[^\n]/g, ' '));
      i = stop;
    } else if (src[i] === '"') {
      const stop = stringEnd(src, i);
      out.push(src.slice(i, stop));
      i = stop;
    } else {
      out.push(src[i]);
      i++;
    }
  }
  return out.join('');
}

/** Index just past the closing quote of a single-line string literal starting at `start`. */
export function stringEnd(src: string, start: number): number {
  for (let i = start + 1; i < src.length; i++) {
    const ch = src[i];
    if (ch === '\\') i++;
    else if (ch === '"' || ch === '\n') return i + 1;
  }
  return src.length;
}

/** Map of `{` offset → matching `}` offset (unmatched braces close at end of input). */
export function matchBraces(src: string): Map<number, number> {
  const pairs = new Map<number, number>();
  const stack: number[] = [];
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (ch === '"') i = stringEnd(src, i) - 1;
    else if (ch === '{') stack.push(i);
    else if (ch === '}') {
      const open = stack.pop();
      if (open !== undefined) pairs.set(open, i);
    }
  }
  for (const open of stack) pairs.set(open, src.length);
  return pairs;
}

/** Expression text from `start` to the end of the statement (newline / `;` / `}` at depth 0, parens balanced). */
export function readExpression(src: string, start: number): string {
  let depth = 0;
  let i = start;
  for (; i < src.length; i++) {
    const ch = src[i];
    if (ch === '"') {
      i = stringEnd(src, i) - 1;
      continue;
    }
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    else if (depth <= 0 && (ch === '\n' || ch === ';' || ch === '}' || ch === '{')) break;
  }
  return src.slice(start, i).trim();
}
