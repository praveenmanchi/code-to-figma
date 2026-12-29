// Swift design-token constants: `static let x: CGFloat = 16`, `static let brand = Color(...)`, etc.
import type { CodeToken, SourceFile } from '../../shared/types';
import { lineOf } from './common';
import { blankComments, matchBraces, readExpression } from './swiftSource';
import { evaluateSwiftExpression } from './swiftValue';

interface Scope {
  readonly name: string;
  readonly open: number;
  readonly close: number;
}

const TYPE_DECL_RE = /\b(?:enum|struct|class|extension|actor)\s+([A-Za-z_][\w.]*)[^{};=]*\{/g;
const STATIC_RE = /\bstatic\s+(?:let|var)\s+([A-Za-z_]\w*)\s*(?::\s*([\w.]+)\s*)?=/g;

function findScopes(src: string): Scope[] {
  const braces = matchBraces(src);
  const scopes: Scope[] = [];
  for (const m of src.matchAll(TYPE_DECL_RE)) {
    const open = (m.index ?? 0) + m[0].length - 1;
    const close = braces.get(open) ?? src.length;
    scopes.push({ name: m[1], open, close });
  }
  return scopes;
}

function enclosingName(scopes: readonly Scope[], offset: number): string {
  return scopes
    .filter((s) => s.open < offset && offset < s.close)
    .map((s) => s.name)
    .join('.');
}

function lastSegment(type: string | undefined): string | undefined {
  return type?.split('.').pop();
}

/** Parse static token constants from a Swift file. Never throws. */
export function parseSwiftTokens(file: SourceFile): CodeToken[] {
  const src = blankComments(file.content);
  const scopes = findScopes(src);
  const tokens: CodeToken[] = [];
  for (const m of src.matchAll(STATIC_RE)) {
    const offset = m.index ?? 0;
    const rawValue = readExpression(src, offset + m[0].length);
    const type = lastSegment(m[2]);
    const scope = enclosingName(scopes, offset);
    const name = scope ? `${scope}.${m[1]}` : m[1];
    const evaluated = rawValue ? evaluateSwiftExpression(rawValue, name, type) : null;
    if (!evaluated) continue;
    tokens.push({
      name,
      platform: 'ios',
      kind: evaluated.kind,
      rawValue,
      value: evaluated.value,
      file: file.path,
      line: lineOf(file.content, offset),
      qualifiers: [],
      source: 'swift',
    });
  }
  return tokens;
}
