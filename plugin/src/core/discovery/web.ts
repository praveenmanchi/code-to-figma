import { parse } from '@babel/parser';
import type * as t from '@babel/types';
import type { DiscoveredComponent, ParseIssue, SourceFile } from '../../shared/types';
import { normalizeComponentName } from './group';
import { extractCssVars, extractTokenClasses } from './tailwind';
import { unique } from './text';
import { collectClassStrings, collectStrings, containsJsx, endOf, identifierNames, isNode, startOf } from './webAst';
import { findVariantCalls, type VariantCall } from './webVariants';

const WRAPPERS: ReadonlySet<string> = new Set(['forwardRef', 'memo', 'observer']);
const PASCAL_RE = /^[A-Z](?=[A-Za-z0-9]*[a-z])[A-Za-z0-9]*$/;

export interface WebDiscoveryResult {
  readonly components: DiscoveredComponent[];
  readonly issue?: ParseIssue;
}

interface Candidate {
  readonly name: string;
  readonly line: number;
  readonly range: t.Node;
  readonly exported: boolean;
}

function unwrapExpr(node: t.Node): t.Node {
  if (node.type === 'TSAsExpression' || node.type === 'TSSatisfiesExpression' || node.type === 'TSNonNullExpression') {
    return unwrapExpr(node.expression);
  }
  return node;
}

function isFunctionLike(raw: t.Node | null | undefined): boolean {
  if (!raw) return false;
  const node = unwrapExpr(raw);
  if (node.type === 'ArrowFunctionExpression' || node.type === 'FunctionExpression') return true;
  if (node.type !== 'CallExpression') return false;
  const callee = node.callee;
  const name =
    callee.type === 'Identifier' ? callee.name : callee.type === 'MemberExpression' && callee.property.type === 'Identifier' ? callee.property.name : '';
  return WRAPPERS.has(name) && isFunctionLike(node.arguments[0] as t.Node | undefined);
}

function lineOf(node: t.Node): number {
  return node.loc?.start.line ?? 1;
}

function fromDeclaration(decl: t.Node, stmt: t.Node, exported: boolean): Candidate[] {
  if (decl.type === 'FunctionDeclaration' && decl.id && PASCAL_RE.test(decl.id.name)) {
    return [{ name: decl.id.name, line: lineOf(stmt), range: stmt, exported }];
  }
  if (decl.type !== 'VariableDeclaration') return [];
  return decl.declarations
    .filter((d) => d.id.type === 'Identifier' && PASCAL_RE.test(d.id.name) && isFunctionLike(d.init))
    .map((d) => ({ name: (d.id as t.Identifier).name, line: lineOf(stmt), range: d, exported }));
}

function identifiersIn(node: t.Node, out: Set<string>): void {
  if (node.type === 'Identifier') out.add(node.name);
  else if (node.type === 'CallExpression') node.arguments.forEach((a) => isNode(a) && identifiersIn(a, out));
}

function fromDefaultExport(stmt: t.ExportDefaultDeclaration, stem: string, exportedNames: Set<string>): Candidate[] {
  const decl = stmt.declaration;
  if (decl.type === 'FunctionDeclaration' && decl.id) return fromDeclaration(decl, stmt, true);
  if (decl.type === 'FunctionDeclaration' || isFunctionLike(decl)) {
    return PASCAL_RE.test(stem) ? [{ name: stem, line: lineOf(stmt), range: stmt, exported: true }] : [];
  }
  identifiersIn(decl, exportedNames);
  return [];
}

function collectCandidates(program: t.Program, stem: string): Candidate[] {
  const exportedNames = new Set<string>();
  const found: Candidate[] = [];
  for (const stmt of program.body) {
    if (stmt.type === 'ExportNamedDeclaration') {
      if (stmt.declaration) found.push(...fromDeclaration(stmt.declaration, stmt, true));
      if (!stmt.source) {
        stmt.specifiers.forEach((s) => s.type === 'ExportSpecifier' && exportedNames.add(s.local.name));
      }
    } else if (stmt.type === 'ExportDefaultDeclaration') {
      found.push(...fromDefaultExport(stmt, stem, exportedNames));
    } else {
      found.push(...fromDeclaration(stmt, stmt, false));
    }
  }
  return found
    .filter((c) => c.exported || exportedNames.has(c.name))
    .sort((a, b) => startOf(a.range) - startOf(b.range));
}

function relevantVariantCalls(c: Candidate, calls: readonly VariantCall[]): VariantCall[] {
  const start = startOf(c.range);
  const end = endOf(c.range);
  const referenced = identifierNames(c.range);
  const lowerName = c.name.toLowerCase();
  return calls.filter(
    (call) =>
      (call.start >= start && call.end <= end) ||
      (call.varName !== null && (referenced.has(call.varName) || call.varName.toLowerCase().startsWith(lowerName))),
  );
}

function toComponent(file: SourceFile, c: Candidate, calls: readonly VariantCall[]): DiscoveredComponent {
  const variantCalls = relevantVariantCalls(c, calls);
  const classStrings = [...collectClassStrings(c.range), ...variantCalls.flatMap((v) => v.strings)].map((s) => s.value);
  const allStrings = [...collectStrings(c.range), ...variantCalls.flatMap((v) => v.strings)].map((s) => s.value);
  return {
    name: c.name,
    key: normalizeComponentName(c.name),
    platform: 'web',
    stack: 'react',
    file: file.path,
    line: c.line,
    variantHints: unique(variantCalls.flatMap((v) => v.hints)),
    tokenRefs: unique([...extractTokenClasses(classStrings), ...extractCssVars(allStrings)]),
  };
}

function errorLine(err: unknown): number | undefined {
  if (typeof err !== 'object' || err === null) return undefined;
  const loc = (err as { loc?: { line?: unknown } }).loc;
  return typeof loc?.line === 'number' ? loc.line : undefined;
}

function toIssue(file: SourceFile, err: unknown): ParseIssue {
  const message = err instanceof Error ? err.message : 'Could not parse file';
  return { file: file.path, line: errorLine(err), message: `Parse error: ${message}`, severity: 'warning' };
}

function parseProgram(file: SourceFile): { program: t.Program | null; issue?: ParseIssue } {
  try {
    const ast = parse(file.content, { sourceType: 'module', plugins: ['typescript', 'jsx'], errorRecovery: true });
    const first = ast.errors && ast.errors.length > 0 ? ast.errors[0] : undefined;
    return { program: ast.program, issue: first ? toIssue(file, first) : undefined };
  } catch (err: unknown) {
    return { program: null, issue: toIssue(file, err) };
  }
}

function fileStem(path: string): string {
  const base = path.split('/').pop() ?? path;
  return base.replace(/\..*$/, '');
}

/** Like discoverWebComponents, but also reports a parse issue when the file had syntax errors. */
export function discoverWebComponentsDetailed(file: SourceFile): WebDiscoveryResult {
  const { program, issue } = parseProgram(file);
  if (!program) return { components: [], issue };
  const requireJsx = !/\.(tsx|jsx)$/i.test(file.path);
  const calls = findVariantCalls(program);
  const components = collectCandidates(program, fileStem(file.path))
    .filter((c) => !requireJsx || containsJsx(c.range))
    .map((c) => toComponent(file, c, calls));
  return issue ? { components, issue } : { components };
}

/** Finds exported PascalCase React components in a TSX/JSX (or JSX-containing TS/JS) file. Never throws. */
export function discoverWebComponents(file: SourceFile): DiscoveredComponent[] {
  return discoverWebComponentsDetailed(file).components;
}
