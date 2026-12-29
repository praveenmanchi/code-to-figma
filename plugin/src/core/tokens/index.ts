// Token extraction entry point: dispatches each file to its parser by path and platform.
import type { CodeToken, ParseIssue, Platform, SourceFile, TokenFileSummary } from '../../shared/types';
import { parseAndroidValues, resolveAndroidAliases } from './android';
import { parseColorset, parseSwiftTokens } from './ios';
import type { TokenParseResult } from './result';
import { parseCssTokensWithIssues, parseTailwindV3ConfigWithIssues } from './web';

export { parseAndroidValues, resolveAndroidAliases } from './android';
export { parseColorset, parseSwiftTokens } from './ios';
export { parseCssTokens, parseTailwindV3Config } from './web';

export interface ExtractTokensResult {
  readonly tokens: CodeToken[];
  readonly tokenFiles: TokenFileSummary[];
  readonly issues: ParseIssue[];
}

type Parser = (file: SourceFile) => TokenParseResult;

const COLORSET_RE = /(^|\/)[^/]+\.colorset\/Contents\.json$/i;
const ANDROID_VALUES_RE = /(^|\/)res\/values[^/]*\/[^/]+\.xml$/i;
const STYLESHEET_RE = /\.(css|scss|sass)$/i;
const TAILWIND_RE = /(^|\/)tailwind\.config\.(js|ts|cjs|mjs)$/i;

function tokensOnly(fn: (file: SourceFile) => CodeToken[]): Parser {
  return (file) => ({ tokens: fn(file), issues: [] });
}

function colorsetParser(file: SourceFile): TokenParseResult {
  const tokens = parseColorset(file);
  if (tokens.length > 0 || isJson(file.content)) return { tokens, issues: [] };
  return { tokens, issues: [{ file: file.path, message: 'Colorset Contents.json is not valid JSON', severity: 'warning' }] };
}

function isJson(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

/** Parser for a file on the given platform, or null when the file is not a token source. */
export function tokenParserFor(platform: Platform, path: string): Parser | null {
  if (platform === 'ios') {
    if (COLORSET_RE.test(path)) return colorsetParser;
    if (/\.swift$/i.test(path)) return tokensOnly(parseSwiftTokens);
  } else if (platform === 'android') {
    if (ANDROID_VALUES_RE.test(path)) return tokensOnly(parseAndroidValues);
  } else {
    if (TAILWIND_RE.test(path)) return parseTailwindV3ConfigWithIssues;
    if (STYLESHEET_RE.test(path)) return parseCssTokensWithIssues;
  }
  return null;
}

function summarize(tokens: readonly CodeToken[]): TokenFileSummary[] {
  const counts = new Map<string, TokenFileSummary>();
  for (const t of tokens) {
    const key = `${t.file}\u0000${t.source}`;
    const prev = counts.get(key);
    counts.set(key, { path: t.file, format: t.source, count: (prev?.count ?? 0) + 1 });
  }
  return Array.from(counts.values());
}

function runParser(parser: Parser, file: SourceFile): TokenParseResult {
  try {
    return parser(file);
  } catch (err: unknown) {
    const reason = err instanceof Error ? err.message : String(err);
    return { tokens: [], issues: [{ file: file.path, message: `Token parsing failed: ${reason}`, severity: 'error' }] };
  }
}

/** Extract design tokens from every recognised file of a platform. Per-file failures become issues. */
export function extractTokens(platform: Platform, files: readonly SourceFile[]): ExtractTokensResult {
  const tokens: CodeToken[] = [];
  const issues: ParseIssue[] = [];
  for (const file of files) {
    const parser = tokenParserFor(platform, file.path);
    if (!parser) continue;
    const res = runParser(parser, file);
    tokens.push(...res.tokens);
    issues.push(...res.issues);
  }
  const resolved = platform === 'android' ? resolveAndroidAliases(tokens) : tokens;
  return { tokens: resolved, tokenFiles: summarize(resolved), issues };
}
