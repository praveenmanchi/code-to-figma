// Light Swift lexer: blanks comments and string contents with spaces while keeping offsets and
// newlines identical to the source, so regexes can run on code and offsets map back 1:1.
import { blankRange } from './text';

interface StringSpan {
  readonly contentStart: number;
  readonly contentEnd: number;
  readonly end: number;
}

function scanLineComment(src: string, i: number): number {
  const nl = src.indexOf('\n', i);
  return nl === -1 ? src.length : nl;
}

function scanBlockComment(src: string, i: number): number {
  let depth = 0;
  let j = i;
  while (j < src.length) {
    if (src.startsWith('/*', j)) {
      depth += 1;
      j += 2;
    } else if (src.startsWith('*/', j)) {
      depth -= 1;
      j += 2;
      if (depth === 0) return j;
    } else j += 1;
  }
  return src.length;
}

function skipInterpolation(src: string, i: number): number {
  let depth = 1;
  let j = i + 2;
  while (j < src.length) {
    const ch = src[j];
    if (ch === '"' || ch === '#') {
      const span = rawOrPlainString(src, j);
      if (span) {
        j = span.end;
        continue;
      }
    }
    if (ch === '(') depth += 1;
    else if (ch === ')') {
      depth -= 1;
      if (depth === 0) return j + 1;
    }
    j += 1;
  }
  return src.length;
}

function closesAt(src: string, j: number, quote: string, hashes: number): boolean {
  return src.startsWith(quote, j) && src.startsWith('#'.repeat(hashes), j + quote.length);
}

function scanStringBody(src: string, start: number, quote: string, hashes: number): StringSpan {
  const multiline = quote.length === 3;
  let j = start;
  while (j < src.length) {
    const ch = src[j];
    if (ch === '\n' && !multiline) return { contentStart: start, contentEnd: j, end: j };
    if (ch === '\\' && hashes === 0) {
      j = src[j + 1] === '(' ? skipInterpolation(src, j) : j + 2;
      continue;
    }
    if (closesAt(src, j, quote, hashes)) {
      return { contentStart: start, contentEnd: j, end: j + quote.length + hashes };
    }
    j += 1;
  }
  return { contentStart: start, contentEnd: src.length, end: src.length };
}

/** Returns the span of a string literal starting at `i` (`"`, `"""`, or `#"…"#`), or null. */
function rawOrPlainString(src: string, i: number): StringSpan | null {
  let hashes = 0;
  while (src[i + hashes] === '#') hashes += 1;
  const q = i + hashes;
  if (src[q] !== '"') return null;
  const quote = src.startsWith('"""', q) ? '"""' : '"';
  return scanStringBody(src, q + quote.length, quote, hashes);
}

/** Blanks comments and string-literal contents (quotes are kept). Output has the same length as input. */
export function blankSwiftNoise(src: string): string {
  const buf = src.split('');
  let i = 0;
  while (i < src.length) {
    if (src.startsWith('//', i)) {
      const end = scanLineComment(src, i);
      blankRange(buf, i, end);
      i = end;
      continue;
    }
    if (src.startsWith('/*', i)) {
      const end = scanBlockComment(src, i);
      blankRange(buf, i, end);
      i = end;
      continue;
    }
    const span = src[i] === '"' || src[i] === '#' ? rawOrPlainString(src, i) : null;
    if (span) {
      blankRange(buf, span.contentStart, span.contentEnd);
      i = Math.max(span.end, i + 1);
      continue;
    }
    i += 1;
  }
  return buf.join('');
}
