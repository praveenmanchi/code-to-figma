// Extracts cva()/tv() variant definitions from a parsed module.
import type * as t from '@babel/types';
import { calleeName, collectStrings, endOf, propertyKeyName, startOf, walk, type PositionedString } from './webAst';

const VARIANT_FNS: ReadonlySet<string> = new Set(['cva', 'tv']);

export interface VariantCall {
  readonly start: number;
  readonly end: number;
  readonly varName: string | null;
  readonly hints: readonly string[];
  readonly strings: readonly PositionedString[];
}

interface DeclRange {
  readonly name: string;
  readonly start: number;
  readonly end: number;
}

function topLevelDeclarators(program: t.Program): DeclRange[] {
  const out: DeclRange[] = [];
  for (const stmt of program.body) {
    const decl = stmt.type === 'ExportNamedDeclaration' ? stmt.declaration : stmt;
    if (!decl || decl.type !== 'VariableDeclaration') continue;
    for (const d of decl.declarations) {
      if (d.id.type === 'Identifier' && d.init) out.push({ name: d.id.name, start: startOf(d.init), end: endOf(d.init) });
    }
  }
  return out;
}

function objectProps(obj: t.ObjectExpression): t.ObjectProperty[] {
  return obj.properties.filter((p): p is t.ObjectProperty => p.type === 'ObjectProperty');
}

function hintsFromVariantsObject(variants: t.ObjectExpression): string[] {
  const hints: string[] = [];
  for (const group of objectProps(variants)) {
    const groupName = propertyKeyName(group.key);
    if (!groupName || group.value.type !== 'ObjectExpression') continue;
    for (const option of objectProps(group.value)) {
      const optionName = propertyKeyName(option.key);
      if (optionName) hints.push(`${groupName}=${optionName}`);
    }
  }
  return hints;
}

function hintsFromCall(call: t.CallExpression): string[] {
  const hints: string[] = [];
  for (const arg of call.arguments) {
    if (arg.type !== 'ObjectExpression') continue;
    const variants = objectProps(arg).find((p) => propertyKeyName(p.key) === 'variants');
    if (variants && variants.value.type === 'ObjectExpression') hints.push(...hintsFromVariantsObject(variants.value));
  }
  return hints;
}

/** All cva()/tv() calls in the module with the top-level variable they are assigned to (if any). */
export function findVariantCalls(program: t.Program): VariantCall[] {
  const decls = topLevelDeclarators(program);
  const out: VariantCall[] = [];
  walk(program, (n) => {
    if (n.type !== 'CallExpression' || !VARIANT_FNS.has(calleeName(n) ?? '')) return;
    const start = startOf(n);
    const owner = decls.find((d) => d.start <= start && start < d.end);
    out.push({ start, end: endOf(n), varName: owner?.name ?? null, hints: hintsFromCall(n), strings: collectStrings(n) });
  });
  return out;
}
