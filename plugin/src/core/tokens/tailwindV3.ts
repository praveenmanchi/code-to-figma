// Tailwind v3 `tailwind.config.{js,ts,cjs,mjs}`: static Babel AST read of `theme` / `theme.extend`. Never evaluates code.
import { parse } from '@babel/parser';
import type { Expression, File, Node, ObjectExpression, ObjectProperty, Statement } from '@babel/types';
import type { CodeToken, ResolvedValue, SourceFile, TokenKind } from '../../shared/types';
import { parseCssColor } from '../units/color';
import { parseDimension } from '../units/dimension';
import { aliasValue, colorValue, numberValue, stringValue } from './common';
import { errorLine, errorMessage, type TokenParseResult } from './result';

interface Category {
  readonly key: string;
  readonly prefix: string;
  readonly kind: TokenKind;
}

/** Theme sections we read, named like the utility classes they produce (`rounded-lg`, `text-sm`, …). */
const CATEGORIES: readonly Category[] = [
  { key: 'colors', prefix: '', kind: 'color' },
  { key: 'spacing', prefix: 'spacing', kind: 'dimension' },
  { key: 'borderRadius', prefix: 'rounded', kind: 'dimension' },
  { key: 'fontSize', prefix: 'text', kind: 'typography' },
  { key: 'fontFamily', prefix: 'font', kind: 'typography' },
  { key: 'opacity', prefix: 'opacity', kind: 'opacity' },
];

const VAR_RE = /^var\(\s*(--[\w-]+)\s*(?:,[\s\S]*)?\)$/;

function unwrap(node: Node | null | undefined, file: File, depth = 0): Node | null {
  if (!node || depth > 8) return null;
  switch (node.type) {
    case 'TSSatisfiesExpression':
    case 'TSAsExpression':
    case 'TSNonNullExpression':
    case 'ParenthesizedExpression':
      return unwrap(node.expression, file, depth + 1);
    case 'CallExpression':
      return unwrap(node.arguments[0], file, depth + 1);
    case 'ArrowFunctionExpression':
      return unwrap(node.body, file, depth + 1);
    case 'Identifier':
      return unwrap(findVariable(file, node.name), file, depth + 1);
    default:
      return node;
  }
}

function findVariable(file: File, name: string): Node | null {
  for (const stmt of file.program.body) {
    const decl = stmt.type === 'ExportNamedDeclaration' ? stmt.declaration : stmt;
    if (decl?.type !== 'VariableDeclaration') continue;
    for (const d of decl.declarations) {
      if (d.id.type === 'Identifier' && d.id.name === name) return d.init ?? null;
    }
  }
  return null;
}

function isModuleExports(stmt: Statement): Expression | null {
  if (stmt.type !== 'ExpressionStatement' || stmt.expression.type !== 'AssignmentExpression') return null;
  const left = stmt.expression.left;
  if (left.type !== 'MemberExpression' || left.object.type !== 'Identifier' || left.object.name !== 'module') return null;
  return left.property.type === 'Identifier' && left.property.name === 'exports' ? stmt.expression.right : null;
}

function findConfigObject(file: File): ObjectExpression | null {
  for (const stmt of file.program.body) {
    const exported = stmt.type === 'ExportDefaultDeclaration' ? stmt.declaration : isModuleExports(stmt);
    if (!exported) continue;
    const node = unwrap(exported, file);
    if (node?.type === 'ObjectExpression') return node;
  }
  return null;
}

function keyName(prop: ObjectProperty): string | null {
  if (prop.computed) return null;
  const k = prop.key;
  if (k.type === 'Identifier') return k.name;
  if (k.type === 'StringLiteral') return k.value;
  if (k.type === 'NumericLiteral') return String(k.value);
  return null;
}

function properties(obj: ObjectExpression): Array<[string, Node]> {
  const out: Array<[string, Node]> = [];
  for (const p of obj.properties) {
    if (p.type !== 'ObjectProperty') continue;
    const name = keyName(p);
    if (name !== null) out.push([name, p.value]);
  }
  return out;
}

function objectProp(obj: ObjectExpression | null, key: string, file: File): ObjectExpression | null {
  if (!obj) return null;
  const hit = properties(obj).find(([k]) => k === key);
  const node = hit ? unwrap(hit[1], file) : null;
  return node?.type === 'ObjectExpression' ? node : null;
}

/** Static string for literals; for arrays (fontSize tuples, font stacks) the string elements. */
function literalText(node: Node, category: Category): string | null {
  if (node.type === 'StringLiteral') return node.value;
  if (node.type === 'NumericLiteral') return String(node.value);
  if (node.type === 'TemplateLiteral' && node.expressions.length === 0) return node.quasis[0]?.value.cooked ?? null;
  if (node.type !== 'ArrayExpression') return null;
  const strings = node.elements.flatMap((e) => (e?.type === 'StringLiteral' ? [e.value] : []));
  if (strings.length === 0) return null;
  return category.key === 'fontFamily' ? strings.join(', ') : strings[0];
}

function resolve(raw: string, category: Category): ResolvedValue | undefined {
  const ref = VAR_RE.exec(raw.trim());
  if (ref) return aliasValue(ref[1]);
  if (category.kind === 'color') {
    const c = parseCssColor(raw);
    return c ? colorValue(c) : undefined;
  }
  if (category.key === 'fontFamily') return stringValue(raw);
  const d = parseDimension(raw, category.kind === 'opacity' ? 'none' : 'px');
  return d ? numberValue(d.value, d.unit) : undefined;
}

function joinName(prefix: string, key: string): string {
  if (key === 'DEFAULT') return prefix;
  return prefix ? `${prefix}-${key}` : key;
}

interface Walk {
  readonly source: SourceFile;
  readonly file: File;
  readonly category: Category;
}

function walkObject(w: Walk, obj: ObjectExpression, prefix: string, out: Map<string, CodeToken>): void {
  for (const [key, value] of properties(obj)) {
    const name = joinName(prefix, key);
    const node = value.type === 'ObjectExpression' ? value : null;
    if (node && w.category.kind === 'color') {
      walkObject(w, node, name, out);
      continue;
    }
    const literal = literalText(value, w.category);
    const rawValue = literal ?? w.source.content.slice(value.start ?? 0, value.end ?? 0);
    out.set(`${w.category.key}:${name}`, {
      name,
      platform: 'web',
      kind: w.category.kind,
      rawValue,
      value: literal === null ? undefined : resolve(literal, w.category),
      file: w.source.path,
      line: value.loc?.start.line ?? 1,
      qualifiers: [],
      source: 'tailwind-v3-config',
    });
  }
}

function collect(source: SourceFile, file: File, theme: ObjectExpression): CodeToken[] {
  const out = new Map<string, CodeToken>();
  const extend = objectProp(theme, 'extend', file);
  for (const layer of [theme, extend]) {
    for (const category of CATEGORIES) {
      const obj = objectProp(layer, category.key, file);
      if (obj) walkObject({ source, file, category }, obj, category.prefix, out);
    }
  }
  return Array.from(out.values());
}

function parseFile(content: string): File {
  return parse(content, {
    sourceType: 'unambiguous',
    plugins: ['typescript'],
    allowReturnOutsideFunction: true,
  });
}

/** Read Tailwind v3 theme tokens and report syntax errors as issues. Never throws. */
export function parseTailwindV3ConfigWithIssues(source: SourceFile): TokenParseResult {
  let file: File;
  try {
    file = parseFile(source.content);
  } catch (err: unknown) {
    const message = `Could not parse Tailwind config: ${errorMessage(err)}`;
    return { tokens: [], issues: [{ file: source.path, line: errorLine(err), message, severity: 'warning' }] };
  }
  const theme = objectProp(findConfigObject(file), 'theme', file);
  return { tokens: theme ? collect(source, file, theme) : [], issues: [] };
}

/** Static read of `theme` / `theme.extend` colors, spacing, borderRadius, fontSize, fontFamily and opacity. */
export function parseTailwindV3Config(source: SourceFile): CodeToken[] {
  return parseTailwindV3ConfigWithIssues(source).tokens;
}
