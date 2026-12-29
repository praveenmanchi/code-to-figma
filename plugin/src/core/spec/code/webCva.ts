// Structural read of cva() / tv() definitions: base classes, variants, compound variants, defaultVariants.
import type * as t from '@babel/types';
import type { SpecState, VariantProp, VariantSelection } from '../../../shared/spec';
import { calleeName, endOf, propertyKeyName, startOf, walk } from '../../discovery/webAst';

export interface CvaUse {
  readonly value: string;
  readonly line: number;
  readonly state: SpecState;
  readonly variant?: VariantSelection;
}

export interface CvaInfo {
  readonly uses: readonly CvaUse[];
  readonly variantProps: readonly VariantProp[];
}

const VARIANT_FNS: ReadonlySet<string> = new Set(['cva', 'tv']);

function props(obj: t.ObjectExpression): t.ObjectProperty[] {
  return obj.properties.filter((p): p is t.ObjectProperty => p.type === 'ObjectProperty' && !p.computed);
}

function prop(obj: t.ObjectExpression, name: string): t.Node | undefined {
  return props(obj).find((p) => propertyKeyName(p.key) === name)?.value;
}

/** Class strings of a value: string, template chunks, or arrays of them. */
function strings(node: t.Node | null | undefined): Array<{ value: string; line: number }> {
  if (!node) return [];
  if (node.type === 'StringLiteral') return [{ value: node.value, line: node.loc?.start.line ?? 1 }];
  if (node.type === 'TemplateLiteral') return node.quasis.map((q) => ({ value: q.value.cooked ?? q.value.raw, line: q.loc?.start.line ?? 1 }));
  if (node.type === 'ArrayExpression') return node.elements.flatMap((e) => strings(e));
  return [];
}

function uses(node: t.Node | null | undefined, variant?: VariantSelection): CvaUse[] {
  return strings(node).map((s) => ({ ...s, state: 'default' as const, ...(variant ? { variant } : {}) }));
}

function literalKey(node: t.Node): string | undefined {
  if (node.type === 'StringLiteral') return node.value;
  if (node.type === 'BooleanLiteral') return String(node.value);
  if (node.type === 'NumericLiteral') return String(node.value);
  return undefined;
}

function variantGroups(config: t.ObjectExpression): { uses: CvaUse[]; groups: Array<{ name: string; values: string[] }> } {
  const variants = prop(config, 'variants');
  const out: CvaUse[] = [];
  const groups: Array<{ name: string; values: string[] }> = [];
  if (variants?.type !== 'ObjectExpression') return { uses: out, groups };
  for (const g of props(variants)) {
    const name = propertyKeyName(g.key);
    if (!name || g.value.type !== 'ObjectExpression') continue;
    const values: string[] = [];
    for (const option of props(g.value)) {
      const value = propertyKeyName(option.key);
      if (!value) continue;
      values.push(value);
      out.push(...uses(option.value, { [name]: value }));
    }
    groups.push({ name, values });
  }
  return { uses: out, groups };
}

function compoundUses(config: t.ObjectExpression): CvaUse[] {
  const compound = prop(config, 'compoundVariants');
  if (compound?.type !== 'ArrayExpression') return [];
  return compound.elements.flatMap((el) => {
    if (el?.type !== 'ObjectExpression') return [];
    const selection: Record<string, string> = {};
    for (const p of props(el)) {
      const key = propertyKeyName(p.key);
      const value = literalKey(p.value);
      if (key && key !== 'class' && key !== 'className' && value !== undefined) selection[key] = value;
    }
    return uses(prop(el, 'class') ?? prop(el, 'className'), selection);
  });
}

function defaults(config: t.ObjectExpression): Record<string, string> {
  const dv = prop(config, 'defaultVariants');
  const out: Record<string, string> = {};
  if (dv?.type !== 'ObjectExpression') return out;
  for (const p of props(dv)) {
    const key = propertyKeyName(p.key);
    const value = literalKey(p.value);
    if (key && value !== undefined) out[key] = value;
  }
  return out;
}

function readCall(call: t.CallExpression): CvaInfo {
  const [first, second] = call.arguments;
  const config = [first, second].find((a): a is t.ObjectExpression => a?.type === 'ObjectExpression');
  const base = first && first.type !== 'ObjectExpression' ? uses(first) : config ? uses(prop(config, 'base')) : [];
  if (!config) return { uses: base, variantProps: [] };
  const { uses: variantUses, groups } = variantGroups(config);
  const dv = defaults(config);
  const variantProps = groups.map((g) => ({
    name: g.name,
    values: g.values,
    ...(dv[g.name] !== undefined && g.values.includes(dv[g.name]) ? { defaultValue: dv[g.name] } : {}),
  }));
  return { uses: [...base, ...variantUses, ...compoundUses(config)], variantProps };
}

function ownerName(program: t.Program, call: t.CallExpression): string | undefined {
  let name: string | undefined;
  walk(program, (n) => {
    if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.init && startOf(n.init) <= startOf(call) && endOf(call) <= endOf(n.init)) {
      name = n.id.name;
    }
  });
  return name;
}

/** cva()/tv() calls inside the component, or assigned to a variable the component references. */
export function cvaClasses(program: t.Program, component: t.Node, referenced: ReadonlySet<string>): CvaInfo {
  const calls: t.CallExpression[] = [];
  walk(program, (n) => {
    if (n.type === 'CallExpression' && VARIANT_FNS.has(calleeName(n) ?? '')) calls.push(n);
  });
  const relevant = calls.filter((c) => {
    const inside = component.type !== 'Program' && startOf(c) >= startOf(component) && endOf(c) <= endOf(component);
    const owner = ownerName(program, c);
    return inside || (owner !== undefined && referenced.has(owner)) || (component.type === 'Program' && calls.length === 1);
  });
  const infos = relevant.map(readCall);
  return { uses: infos.flatMap((i) => i.uses), variantProps: infos.flatMap((i) => i.variantProps) };
}
