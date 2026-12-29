// Collects class strings of one React component with their state / variant context:
// className attributes, cn()/clsx() calls, simple conditionals, cva()/tv() definitions and CSS-module refs.
import type * as t from '@babel/types';
import type { SpecState, VariantProp, VariantSelection } from '../../../shared/spec';
import { calleeName, endOf, identifierNames, propertyKeyName, startOf, walk } from '../../discovery/webAst';
import { cvaClasses } from './webCva';

export interface ClassUse {
  readonly value: string;
  readonly line: number;
  readonly state: SpecState;
  readonly variant?: VariantSelection;
  readonly confidence?: number;
}

export interface CssModuleRef {
  readonly binding: string;
  readonly className: string;
  readonly line: number;
  readonly state: SpecState;
  readonly variant?: VariantSelection;
}

export interface WebClassInfo {
  readonly uses: readonly ClassUse[];
  readonly variantProps: readonly VariantProp[];
  readonly moduleRefs: readonly CssModuleRef[];
}

interface Ctx {
  readonly state: SpecState;
  readonly variant?: VariantSelection;
  readonly confidence?: number;
}

interface Acc {
  readonly uses: ClassUse[];
  readonly moduleRefs: CssModuleRef[];
  readonly bools: Map<string, Set<string>>;
  readonly moduleBindings: ReadonlySet<string>;
}

const CLASS_FNS: ReadonlySet<string> = new Set(['clsx', 'cn', 'classnames', 'classNames', 'twMerge', 'cx', 'twJoin']);
const STATE_NAMES: Readonly<Record<string, SpecState>> = {
  selected: 'selected', isselected: 'selected', active: 'selected', isactive: 'selected', checked: 'selected', ischecked: 'selected',
  pressed: 'pressed', ispressed: 'pressed', disabled: 'disabled', isdisabled: 'disabled', hover: 'hover', ishovered: 'hover',
  hovered: 'hover', focused: 'focused', isfocused: 'focused',
};
const UNCERTAIN = 0.6;

function lineOf(node: t.Node): number {
  return node.loc?.start.line ?? 1;
}

function testName(node: t.Node): string | undefined {
  if (node.type === 'Identifier') return node.name;
  if (node.type === 'MemberExpression' && node.property.type === 'Identifier') return node.property.name;
  return undefined;
}

function withVariant(ctx: Ctx, key: string, value: string): Ctx {
  return { ...ctx, variant: { ...(ctx.variant ?? {}), [key]: value } };
}

/** Contexts for the true / false branches of a condition. */
function branches(test: t.Node, ctx: Ctx, acc: Acc): readonly [Ctx, Ctx] {
  if (test.type === 'UnaryExpression' && test.operator === '!') {
    const [a, b] = branches(test.argument, ctx, acc);
    return [b, a];
  }
  const name = testName(test);
  if (name) {
    const state = STATE_NAMES[name.toLowerCase()];
    if (state) return [{ ...ctx, state }, ctx];
    acc.bools.set(name, new Set(['true', 'false']));
    return [withVariant(ctx, name, 'true'), withVariant(ctx, name, 'false')];
  }
  if (test.type === 'BinaryExpression' && (test.operator === '===' || test.operator === '==')) {
    const id = testName(test.left);
    if (id && test.right.type === 'StringLiteral') {
      acc.bools.set(id, new Set([...(acc.bools.get(id) ?? []), test.right.value]));
      return [withVariant(ctx, id, test.right.value), ctx];
    }
  }
  return [{ ...ctx, confidence: UNCERTAIN }, { ...ctx, confidence: UNCERTAIN }];
}

function push(acc: Acc, value: string, node: t.Node, ctx: Ctx): void {
  acc.uses.push({ value, line: lineOf(node), state: ctx.state, ...(ctx.variant ? { variant: ctx.variant } : {}), ...(ctx.confidence ? { confidence: ctx.confidence } : {}) });
}

function moduleRef(node: t.MemberExpression, ctx: Ctx, acc: Acc): void {
  if (node.object.type !== 'Identifier' || !acc.moduleBindings.has(node.object.name)) return;
  const key = node.computed ? (node.property.type === 'StringLiteral' ? node.property.value : null) : propertyKeyName(node.property);
  if (key) acc.moduleRefs.push({ binding: node.object.name, className: key, line: lineOf(node), state: ctx.state, ...(ctx.variant ? { variant: ctx.variant } : {}) });
}

function collect(node: t.Node | null | undefined, ctx: Ctx, acc: Acc): void {
  if (!node) return;
  switch (node.type) {
    case 'StringLiteral': return push(acc, node.value, node, ctx);
    case 'TemplateLiteral':
      node.quasis.forEach((q) => push(acc, q.value.cooked ?? q.value.raw, q, ctx));
      return node.expressions.forEach((e) => collect(e, ctx, acc));
    case 'JSXExpressionContainer': return node.expression.type === 'JSXEmptyExpression' ? undefined : collect(node.expression, ctx, acc);
    case 'ConditionalExpression': {
      const [yes, no] = branches(node.test, ctx, acc);
      collect(node.consequent, yes, acc);
      return collect(node.alternate, no, acc);
    }
    case 'LogicalExpression':
      if (node.operator === '&&') return collect(node.right, branches(node.left, ctx, acc)[0], acc);
      collect(node.left, ctx, acc);
      return collect(node.right, ctx, acc);
    case 'ArrayExpression': return node.elements.forEach((e) => collect(e, ctx, acc));
    case 'ObjectExpression': return objectClasses(node, ctx, acc);
    case 'CallExpression':
      if (!CLASS_FNS.has(calleeName(node) ?? '')) return;
      return node.arguments.forEach((a) => collect(a, ctx, acc));
    case 'MemberExpression': return moduleRef(node, ctx, acc);
    default: return;
  }
}

/** clsx object syntax: `{ 'bg-x': selected }`. */
function objectClasses(node: t.ObjectExpression, ctx: Ctx, acc: Acc): void {
  for (const p of node.properties) {
    if (p.type !== 'ObjectProperty' || p.shorthand) continue;
    const key = propertyKeyName(p.key);
    if (key) push(acc, key, p.key, branches(p.value, ctx, acc)[0]);
  }
}

function findComponent(program: t.Program, name: string): t.Node {
  let found: t.Node | undefined;
  walk(program, (n) => {
    if (found) return;
    if (n.type === 'FunctionDeclaration' && n.id?.name === name) found = n;
    else if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.id.name === name) found = n;
  });
  return found ?? program;
}

function moduleBindings(program: t.Program): Set<string> {
  const out = new Set<string>();
  for (const stmt of program.body) {
    if (stmt.type !== 'ImportDeclaration' || !/\.module\.(?:css|scss|sass)$/.test(stmt.source.value)) continue;
    stmt.specifiers.forEach((s) => (s.type === 'ImportDefaultSpecifier' || s.type === 'ImportNamespaceSpecifier') && out.add(s.local.name));
  }
  return out;
}

function classSites(component: t.Node): t.Node[] {
  const sites: t.Node[] = [];
  let attrEnd = -1;
  walk(component, (n) => {
    if (n.type === 'JSXAttribute' && n.name.type === 'JSXIdentifier' && (n.name.name === 'className' || n.name.name === 'class') && n.value) {
      sites.push(n.value);
      attrEnd = Math.max(attrEnd, endOf(n));
    } else if (n.type === 'CallExpression' && CLASS_FNS.has(calleeName(n) ?? '') && startOf(n) > attrEnd) {
      sites.push(n);
      attrEnd = endOf(n);
    }
  });
  return sites;
}

function boolProps(bools: ReadonlyMap<string, ReadonlySet<string>>): VariantProp[] {
  return [...bools.entries()].map(([name, values]) => {
    const isBool = values.has('true') && values.has('false') && values.size === 2;
    return { name, values: [...values], ...(isBool ? { defaultValue: 'false' } : {}) };
  });
}

export function collectWebClasses(program: t.Program, componentName: string): WebClassInfo {
  const component = findComponent(program, componentName);
  const acc: Acc = { uses: [], moduleRefs: [], bools: new Map(), moduleBindings: moduleBindings(program) };
  const referenced = identifierNames(component);
  const cva = cvaClasses(program, component, referenced);
  classSites(component).forEach((site) => collect(site, { state: 'default' }, acc));
  const cvaNames = new Set(cva.variantProps.map((v) => v.name));
  const extra = boolProps(acc.bools).filter((v) => !cvaNames.has(v.name));
  return { uses: [...cva.uses, ...acc.uses], variantProps: [...cva.variantProps, ...extra], moduleRefs: acc.moduleRefs };
}
