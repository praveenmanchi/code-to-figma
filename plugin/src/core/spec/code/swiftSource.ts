// Swift source navigation for spec extraction. Works on two same-length views of the file:
// `code` (comments and string contents blanked) for structure, `text` (original) for values.
import { blankSwiftNoise } from '../../discovery/swiftLexer';
import { createLineLookup, findMatchingBrace } from '../../discovery/text';

export interface SwiftSource {
  readonly text: string;
  readonly code: string;
  /** Range of the component's type body (inside the braces), or the whole file. */
  readonly start: number;
  readonly end: number;
  readonly lineAt: (offset: number) => number;
}

export interface SwiftCall {
  readonly name: string;
  readonly start: number;
  /** Text between the parentheses (original source). */
  readonly args: string;
  readonly end: number;
}

export interface SwiftArg {
  readonly label?: string;
  readonly value: string;
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Builds the source view scoped to `struct|class|enum|actor Name { … }`; falls back to the whole file. */
export function createSwiftSource(text: string, typeName: string): SwiftSource {
  const code = blankSwiftNoise(text);
  const lineAt = createLineLookup(text);
  const re = new RegExp(`\\b(?:struct|class|enum|actor|extension)\\s+${escapeRe(typeName)}\\b[^{]*\\{`);
  const m = re.exec(code);
  if (!m) return { text, code, start: 0, end: text.length, lineAt };
  const open = m.index + m[0].length - 1;
  return { text, code, start: open + 1, end: findMatchingBrace(code, open), lineAt };
}

/** Index of the `)` matching the `(` at `openIdx` in blanked code; -1 when unbalanced. */
export function matchParen(code: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < code.length; i += 1) {
    const ch = code[i];
    if (ch === '(') depth += 1;
    else if (ch === ')') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Finds `.name(…)` calls inside the body for the given names. Calls nested inside the arguments of an
 * already-matched call are skipped (e.g. a `.font` inside an `.overlay`).
 */
export function findCalls(src: SwiftSource, names: ReadonlySet<string>): SwiftCall[] {
  const re = /\.\s*([A-Za-z_]\w*)\s*\(/g;
  re.lastIndex = src.start;
  const out: SwiftCall[] = [];
  let skipUntil = -1;
  for (let m = re.exec(src.code); m && m.index < src.end; m = re.exec(src.code)) {
    if (m.index < skipUntil || !names.has(m[1])) continue;
    const open = m.index + m[0].length - 1;
    const close = matchParen(src.code, open);
    if (close < 0) continue;
    out.push({ name: m[1], start: m.index, args: src.text.slice(open + 1, close), end: close + 1 });
    skipUntil = close;
  }
  return out;
}

/** Splits on top-level commas, respecting brackets and string literals. */
export function splitTopLevel(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let inString = false;
  let current = '';
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (inString) {
      if (ch === '\\') {
        current += ch + (input[i + 1] ?? '');
        i += 1;
        continue;
      }
      if (ch === '"') inString = false;
    } else if (ch === '"') inString = true;
    else if ('([{'.includes(ch)) depth += 1;
    else if (')]}'.includes(ch)) depth -= 1;
    else if (ch === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

/** Splits call arguments into optional labels and values (`height: 48` → { label: 'height', value: '48' }). */
export function parseArgs(args: string): SwiftArg[] {
  return splitTopLevel(args).map((part) => {
    const m = /^([A-Za-z_]\w*)\s*:(?!:)\s*([\s\S]*)$/.exec(part);
    return m ? { label: m[1], value: m[2].trim() } : { value: part };
  });
}

export function argValue(args: readonly SwiftArg[], label: string): string | undefined {
  return args.find((a) => a.label === label)?.value;
}

/** Extracts the argument text of the first `name(…)` call in an expression, e.g. `.stroke(…)`. */
export function innerCall(expr: string, name: string): string | undefined {
  const re = new RegExp(`\\b${escapeRe(name)}\\s*\\(`);
  const m = re.exec(expr);
  if (!m) return undefined;
  const open = m.index + m[0].length - 1;
  const close = matchParen(blankSwiftNoise(expr), open);
  return close < 0 ? undefined : expr.slice(open + 1, close);
}
