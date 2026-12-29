// Tiny tolerant XML element reader (DOMParser is unavailable in the main thread and in vitest's node env).
// Handles elements, attributes, text, CDATA, comments, processing instructions and doctype. Never throws.

export interface XmlElement {
  readonly name: string;
  readonly attrs: Readonly<Record<string, string>>;
  readonly children: readonly XmlElement[];
  /** Concatenated, entity-decoded, trimmed direct text content. */
  readonly text: string;
  /** 1-based line of the opening tag. */
  readonly line: number;
}

interface Builder {
  name: string;
  attrs: Record<string, string>;
  children: Builder[];
  text: string;
  line: number;
}

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  lt: '<',
  gt: '>',
  amp: '&',
  quot: '"',
  apos: "'",
};

const ATTR_RE = /([A-Za-z_][\w:.-]*)\s*=\s*("([^"]*)"|'([^']*)')/g;
const TAG_NAME_RE = /^([A-Za-z_][\w:.-]*)/;

function codePoint(body: string): string | null {
  const isHex = body[1] === 'x' || body[1] === 'X';
  const digits = body.slice(isHex ? 2 : 1);
  if (!(isHex ? /^[0-9a-f]+$/i : /^\d+$/).test(digits)) return null;
  const cp = parseInt(digits, isHex ? 16 : 10);
  return cp <= 0x10ffff ? String.fromCodePoint(cp) : null;
}

/** Decode the five XML named entities and numeric character references; unknown entities are left as-is. */
export function decodeEntities(input: string): string {
  return input.replace(/&(#?[\w]+);/g, (whole, body: string) => {
    if (body.startsWith('#')) return codePoint(body) ?? whole;
    return NAMED_ENTITIES[body] ?? whole;
  });
}

function parseAttrs(src: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  for (const m of src.matchAll(ATTR_RE)) attrs[m[1]] = decodeEntities(m[3] ?? m[4] ?? '');
  return attrs;
}

function freeze(b: Builder): XmlElement {
  return {
    name: b.name,
    attrs: b.attrs,
    children: b.children.map(freeze),
    text: b.text.trim(),
    line: b.line,
  };
}

class LineCounter {
  private pos = 0;
  private line = 1;
  constructor(private readonly src: string) {}
  at(index: number): number {
    for (; this.pos < index; this.pos++) if (this.src.charCodeAt(this.pos) === 10) this.line++;
    return this.line;
  }
}

/** Index just past the end of a `<...>` tag, respecting quoted attribute values; -1 when unterminated. */
function tagEnd(src: string, start: number): number {
  let quote = '';
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    if (quote) {
      if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '>') return i + 1;
  }
  return -1;
}

function skipSpecial(src: string, i: number, top: Builder | undefined): number {
  if (src.startsWith('<!--', i)) {
    const end = src.indexOf('-->', i + 4);
    return end < 0 ? src.length : end + 3;
  }
  if (src.startsWith('<![CDATA[', i)) {
    const end = src.indexOf(']]>', i + 9);
    const stop = end < 0 ? src.length : end;
    if (top) top.text += src.slice(i + 9, stop);
    return end < 0 ? src.length : end + 3;
  }
  const end = tagEnd(src, i);
  return end < 0 ? src.length : end;
}

function closeTag(stack: Builder[], name: string): void {
  const idx = stack.map((b) => b.name).lastIndexOf(name);
  if (idx > 0) stack.splice(idx);
  else if (idx < 0 && stack.length > 1) stack.pop();
}

function openTag(stack: Builder[], raw: string, line: number): Builder | null {
  const selfClosing = raw.endsWith('/');
  const body = selfClosing ? raw.slice(0, -1) : raw;
  const m = TAG_NAME_RE.exec(body);
  if (!m) return null;
  const el: Builder = { name: m[1], attrs: parseAttrs(body.slice(m[1].length)), children: [], text: '', line };
  const parent = stack[stack.length - 1];
  if (parent) parent.children.push(el);
  if (!selfClosing) stack.push(el);
  return el;
}

/** Parse an XML document and return its root element, or null when there is none. */
export function parseXml(src: string): XmlElement | null {
  if (typeof src !== 'string') return null;
  const lines = new LineCounter(src);
  const stack: Builder[] = [];
  let root: Builder | null = null;
  let i = 0;
  while (i < src.length) {
    const lt = src.indexOf('<', i);
    const textEnd = lt < 0 ? src.length : lt;
    const top = stack[stack.length - 1];
    if (top && textEnd > i) top.text += decodeEntities(src.slice(i, textEnd));
    if (lt < 0) break;
    const next = src[lt + 1];
    if (next === '!' || next === '?') {
      i = skipSpecial(src, lt, top);
      continue;
    }
    const end = tagEnd(src, lt);
    if (end < 0) break;
    const raw = src.slice(lt + 1, end - 1).trim();
    if (raw.startsWith('/')) closeTag(stack, raw.slice(1).trim());
    else {
      const el = openTag(stack, raw, lines.at(lt));
      if (el && !root) root = el;
    }
    i = end;
  }
  return root ? freeze(root) : null;
}
