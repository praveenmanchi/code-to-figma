// Web entry point: Tailwind classes (incl. cva/tv variants and conditionals), CSS Modules and plain CSS classes.
import { parse } from '@babel/parser';
import type * as t from '@babel/types';
import type { DiscoveredComponent, SourceFile } from '../../../shared/types';
import { cssClassDrafts } from './cssDeclarations';
import { EMPTY_RESULT, type ExtractResult, type PropDraft } from './props';
import { classToDrafts, isKnownUtility } from './tailwindClasses';
import type { TokenLookup } from './tokenLookup';
import { collectWebClasses, type ClassUse, type CssModuleRef } from './webClasses';

const STYLESHEET_RE = /\.(?:css|scss|sass)$/i;
const PLAIN_CLASS_RE = /^[A-Za-z_][\w-]*$/;
/** Tailwind `rounded-full` with no known height. */
const PILL_FALLBACK = 9999;

function parseProgram(content: string): t.Program | null {
  try {
    return parse(content, { sourceType: 'module', plugins: ['typescript', 'jsx'], errorRecovery: true }).program;
  } catch {
    return null;
  }
}

function dirOf(path: string): string {
  const i = path.lastIndexOf('/');
  return i < 0 ? '' : path.slice(0, i);
}

/** Resolves `./x.css` / `../styles/x.module.css` against the importing file. */
export function resolveImport(from: string, spec: string): string | undefined {
  if (!spec.startsWith('.')) return undefined;
  const parts = [...dirOf(from).split('/').filter(Boolean)];
  for (const seg of spec.split('/')) {
    if (seg === '..') parts.pop();
    else if (seg !== '.' && seg !== '') parts.push(seg);
  }
  return parts.join('/');
}

function stylesheetImports(program: t.Program, from: string): Map<string, string> {
  const out = new Map<string, string>();
  for (const stmt of program.body) {
    if (stmt.type !== 'ImportDeclaration' || !STYLESHEET_RE.test(stmt.source.value)) continue;
    const path = resolveImport(from, stmt.source.value);
    if (!path) continue;
    const binding = stmt.specifiers[0]?.local.name ?? '';
    out.set(binding || path, path);
  }
  return out;
}

function sheetFor(files: readonly SourceFile[], path: string | undefined): SourceFile | undefined {
  return path === undefined ? undefined : files.find((f) => f.path === path || f.path.endsWith(`/${path}`));
}

function plainSheets(files: readonly SourceFile[], imports: ReadonlyMap<string, string>): SourceFile[] {
  const imported = [...imports.values()].map((p) => sheetFor(files, p)).filter((f): f is SourceFile => f !== undefined);
  return imported.length > 0 ? imported : files.filter((f) => STYLESHEET_RE.test(f.path));
}

function useDrafts(use: ClassUse, sheets: readonly SourceFile[], lookup: TokenLookup): PropDraft[] {
  const ctx = { line: use.line, state: use.state, ...(use.variant ? { variant: use.variant } : {}), ...(use.confidence ? { confidence: use.confidence } : {}) };
  return use.value.split(/\s+/).filter(Boolean).flatMap((cls) => {
    const tw = classToDrafts(cls, ctx, lookup);
    if (tw.length > 0 || isKnownUtility(cls) || !PLAIN_CLASS_RE.test(cls)) return tw;
    return sheets.filter((s) => s.content.includes(`.${cls}`)).flatMap((s) => cssClassDrafts(s, cls, use, lookup));
  });
}

function moduleDrafts(ref: CssModuleRef, files: readonly SourceFile[], imports: ReadonlyMap<string, string>, lookup: TokenLookup): PropDraft[] {
  const sheet = sheetFor(files, imports.get(ref.binding));
  return sheet ? cssClassDrafts(sheet, ref.className, ref, lookup) : [];
}

export function extractWebSpec(
  component: DiscoveredComponent,
  file: SourceFile,
  lookup: TokenLookup,
  allFiles: readonly SourceFile[],
): ExtractResult {
  const program = parseProgram(file.content);
  if (!program) return EMPTY_RESULT;
  const info = collectWebClasses(program, component.name);
  const imports = stylesheetImports(program, file.path);
  const sheets = plainSheets(allFiles, imports);
  const drafts = [
    ...info.uses.flatMap((u) => useDrafts(u, sheets, lookup)),
    ...info.moduleRefs.flatMap((r) => moduleDrafts(r, allFiles, imports, lookup)),
  ];
  return { variantProps: info.variantProps, drafts, pillFallback: PILL_FALLBACK };
}
