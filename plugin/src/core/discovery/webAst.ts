// Generic Babel AST helpers for the web discoverer. Type-only import of @babel/types (a dependency of @babel/parser).
import type * as t from '@babel/types';

const SKIP_KEYS: ReadonlySet<string> = new Set([
  'type',
  'loc',
  'start',
  'end',
  'extra',
  'range',
  'leadingComments',
  'trailingComments',
  'innerComments',
  'comments',
  'tokens',
  'errors',
]);
const CLASS_ATTRS: ReadonlySet<string> = new Set(['className', 'class']);
const CLASS_FNS: ReadonlySet<string> = new Set(['clsx', 'cn', 'classnames', 'classNames', 'twMerge', 'cx', 'cva', 'tv']);

export interface PositionedString {
  readonly start: number;
  readonly value: string;
}

export function isNode(value: unknown): value is t.Node {
  return typeof value === 'object' && value !== null && typeof (value as { type?: unknown }).type === 'string';
}

function children(node: t.Node): t.Node[] {
  const out: t.Node[] = [];
  for (const [key, value] of Object.entries(node)) {
    if (SKIP_KEYS.has(key)) continue;
    if (Array.isArray(value)) out.push(...value.filter(isNode));
    else if (isNode(value)) out.push(value);
  }
  return out;
}

/** Depth-first walk (pre-order). Iterative so deeply nested files cannot overflow the stack. */
export function walk(root: t.Node, visit: (node: t.Node) => void): void {
  const stack: t.Node[] = [root];
  while (stack.length > 0) {
    const node = stack.pop() as t.Node;
    visit(node);
    const kids = children(node);
    for (let i = kids.length - 1; i >= 0; i -= 1) stack.push(kids[i]);
  }
}

export function startOf(node: t.Node): number {
  return node.start ?? 0;
}

export function endOf(node: t.Node): number {
  return node.end ?? 0;
}

export function containsJsx(node: t.Node): boolean {
  let found = false;
  walk(node, (n) => {
    if (n.type === 'JSXElement' || n.type === 'JSXFragment') found = true;
  });
  return found;
}

/** Every string literal value and template-literal chunk inside `node`, in source order. */
export function collectStrings(node: t.Node): PositionedString[] {
  const out: PositionedString[] = [];
  walk(node, (n) => {
    if (n.type === 'StringLiteral') out.push({ start: startOf(n), value: n.value });
    else if (n.type === 'TemplateElement') out.push({ start: startOf(n), value: n.value.cooked ?? n.value.raw });
  });
  return [...out].sort((a, b) => a.start - b.start);
}

export function calleeName(call: t.CallExpression): string | null {
  const callee = call.callee;
  if (callee.type === 'Identifier') return callee.name;
  if (callee.type === 'MemberExpression' && callee.property.type === 'Identifier') return callee.property.name;
  return null;
}

function attrClassStrings(attr: t.JSXAttribute): PositionedString[] {
  if (attr.name.type !== 'JSXIdentifier' || !CLASS_ATTRS.has(attr.name.name) || !attr.value) return [];
  if (attr.value.type === 'StringLiteral') return [{ start: startOf(attr.value), value: attr.value.value }];
  if (attr.value.type === 'JSXExpressionContainer') return collectStrings(attr.value);
  return [];
}

/** Strings used as class names: className/class attributes and args of clsx/cn/classnames/twMerge/cva/tv. */
export function collectClassStrings(node: t.Node): PositionedString[] {
  const out: PositionedString[] = [];
  walk(node, (n) => {
    if (n.type === 'JSXAttribute') out.push(...attrClassStrings(n));
    else if (n.type === 'CallExpression' && CLASS_FNS.has(calleeName(n) ?? '')) out.push(...collectStrings(n));
  });
  return [...out].sort((a, b) => a.start - b.start);
}

export function propertyKeyName(key: t.Node): string | null {
  if (key.type === 'Identifier') return key.name;
  if (key.type === 'StringLiteral') return key.value;
  if (key.type === 'NumericLiteral') return String(key.value);
  return null;
}

export function identifierNames(node: t.Node): Set<string> {
  const names = new Set<string>();
  walk(node, (n) => {
    if (n.type === 'Identifier') names.add(n.name);
  });
  return names;
}
