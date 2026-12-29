// Web token sources: CSS custom properties, Tailwind v4 `@theme` blocks and SCSS `$variables` (see tailwindV3.ts for v3 configs).
import postcss, { type AtRule, type Container, type Declaration, type Root, type Rule } from 'postcss';
import { parse as parseScss } from 'postcss-scss';
import type { CodeToken, ParseIssue, SourceFile, TokenSourceFormat } from '../../shared/types';
import { lineOf, uniq } from './common';
import { classifyCssValue } from './cssValue';
import { splitTopLevel } from './scssMap';
import { errorLine, errorMessage, type TokenParseResult } from './result';

export { cssKindForName } from './cssValue';
export { parseTailwindV3Config, parseTailwindV3ConfigWithIssues } from './tailwindV3';
export type { TokenParseResult } from './result';

const ROOT_SELECTORS = new Set([':root', 'html', ':host', 'body', '*']);
const IGNORED_AT_RULES = new Set(['layer', 'supports', 'theme', 'container']);

/** Qualifiers implied by a rule selector: `:root` → [], `.dark` / `[data-theme=dark]` → ["dark"], others → [selector]. */
export function selectorQualifiers(selector: string): string[] {
  const parts = selector.split(',').map((s) => s.replace(/:not\([^)]*\)/g, '').trim());
  if (parts.some((p) => ROOT_SELECTORS.has(p))) return [];
  const themes = parts.flatMap((p) => (/dark/i.test(p) ? ['dark'] : /light/i.test(p) ? ['light'] : []));
  return themes.length > 0 ? uniq(themes) : [selector.trim()];
}

function atRuleQualifiers(rule: AtRule): string[] {
  if (IGNORED_AT_RULES.has(rule.name)) return [];
  const params = rule.params.trim();
  if (/prefers-color-scheme\s*:\s*dark/i.test(params)) return ['dark'];
  if (/prefers-color-scheme\s*:\s*light/i.test(params)) return ['light'];
  if (/prefers-contrast\s*:\s*more/i.test(params)) return ['high-contrast'];
  return params ? [params] : [];
}

interface Context {
  readonly qualifiers: string[];
  readonly inTheme: boolean;
}

function ancestors(node: Declaration): Container[] {
  const chain: Container[] = [];
  for (let p = node.parent; p && p.type !== 'root'; p = p.parent) {
    chain.unshift(p as Container);
  }
  return chain;
}

function contextOf(node: Declaration): Context {
  let inTheme = false;
  const qualifiers: string[] = [];
  for (const c of ancestors(node)) {
    if (c.type === 'rule') qualifiers.push(...selectorQualifiers((c as Rule).selector));
    else if (c.type === 'atrule') {
      const at = c as AtRule;
      if (at.name === 'theme') inTheme = true;
      qualifiers.push(...atRuleQualifiers(at));
    }
  }
  return { qualifiers: uniq(qualifiers), inTheme };
}

function cleanValue(raw: string): string {
  return raw.replace(/\s*!(default|global|important)\b/gi, '').trim();
}

interface TokenSpec {
  readonly name: string;
  readonly raw: string;
  readonly line: number;
  readonly source: TokenSourceFormat;
}

function makeToken(file: SourceFile, spec: TokenSpec, ctx: Context): CodeToken {
  const { kind, value } = classifyCssValue(spec.name, spec.raw);
  return {
    name: spec.name,
    platform: 'web',
    kind,
    rawValue: spec.raw,
    value,
    file: file.path,
    line: spec.line,
    qualifiers: ctx.qualifiers,
    source: spec.source,
  };
}

/** Flatten a one-level SCSS map `$x: (a: 1, b: 2)` into `$x-a`, `$x-b`. */
function scssMapTokens(file: SourceFile, decl: Declaration, raw: string, ctx: Context): CodeToken[] {
  const startLine = decl.source?.start?.line ?? 1;
  const declText = decl.toString();
  const innerOffset = declText.indexOf('(') + 1;
  return splitTopLevel(raw.slice(1, -1)).flatMap((entry) => {
    const m = /^\s*['"]?([\w-]+)['"]?\s*:\s*([\s\S]+?)\s*$/.exec(entry.text);
    if (!m) return [];
    const lead = entry.text.length - entry.text.trimStart().length;
    const line = startLine + lineOf(declText, innerOffset + entry.offset + lead) - 1;
    return [makeToken(file, { name: `${decl.prop}-${m[1]}`, raw: m[2], line, source: 'scss-vars' }, ctx)];
  });
}

function declTokens(file: SourceFile, decl: Declaration): CodeToken[] {
  const prop = decl.prop;
  const isVar = prop.startsWith('--');
  const isScss = prop.startsWith('$');
  if ((!isVar && !isScss) || prop.includes('*')) return [];
  const raw = cleanValue(decl.value);
  const ctx = contextOf(decl);
  if (isScss && raw.startsWith('(') && raw.endsWith(')')) return scssMapTokens(file, decl, raw, ctx);
  const source: TokenSourceFormat = isScss ? 'scss-vars' : ctx.inTheme ? 'tailwind-v4-theme' : 'css-vars';
  return [makeToken(file, { name: prop, raw, line: decl.source?.start?.line ?? 1, source }, ctx)];
}

/** Indented Sass has no PostCSS parser here: read top-level `$x: value` lines. */
function sassTokens(file: SourceFile): CodeToken[] {
  const ctx: Context = { qualifiers: [], inTheme: false };
  return file.content.split('\n').flatMap((text, i) => {
    const m = /^\$([\w-]+)\s*:\s*(.+?)\s*;?\s*$/.exec(text);
    if (!m) return [];
    return [makeToken(file, { name: `$${m[1]}`, raw: cleanValue(m[2]), line: i + 1, source: 'scss-vars' }, ctx)];
  });
}

function parseRoot(file: SourceFile): Root {
  if (/\.scss$/i.test(file.path)) return parseScss(file.content, { from: file.path });
  return postcss.parse(file.content, { from: file.path });
}

/** Parse CSS / SCSS / Sass tokens and report syntax errors as issues. Never throws. */
export function parseCssTokensWithIssues(file: SourceFile): TokenParseResult {
  if (/\.sass$/i.test(file.path)) return { tokens: sassTokens(file), issues: [] };
  try {
    const root = parseRoot(file);
    const tokens: CodeToken[] = [];
    root.walkDecls((decl: Declaration) => {
      tokens.push(...declTokens(file, decl));
    });
    return { tokens, issues: [] };
  } catch (err: unknown) {
    const issue: ParseIssue = {
      file: file.path,
      line: errorLine(err),
      message: `Could not parse stylesheet: ${errorMessage(err)}`,
      severity: 'warning',
    };
    return { tokens: [], issues: [issue] };
  }
}

/** Parse custom properties, Tailwind v4 `@theme` variables and SCSS variables. Never throws. */
export function parseCssTokens(file: SourceFile): CodeToken[] {
  return parseCssTokensWithIssues(file).tokens;
}
