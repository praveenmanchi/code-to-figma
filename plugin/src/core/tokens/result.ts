// Shared result shape and error helpers for token parsers that can report issues.
import type { CodeToken, ParseIssue } from '../../shared/types';

export interface TokenParseResult {
  readonly tokens: CodeToken[];
  readonly issues: ParseIssue[];
}

function numberProp(err: unknown, key: string): number | undefined {
  if (typeof err !== 'object' || err === null) return undefined;
  const v: unknown = (err as Record<string, unknown>)[key];
  return typeof v === 'number' ? v : undefined;
}

/** Line from a PostCSS `CssSyntaxError` (`line`) or Babel error (`loc.line`). */
export function errorLine(err: unknown): number | undefined {
  const direct = numberProp(err, 'line');
  if (direct !== undefined) return direct;
  if (typeof err !== 'object' || err === null) return undefined;
  return numberProp((err as Record<string, unknown>).loc, 'line');
}

/** Human-readable reason from a parser error. */
export function errorMessage(err: unknown): string {
  if (typeof err === 'object' && err !== null) {
    const reason: unknown = (err as Record<string, unknown>).reason;
    if (typeof reason === 'string') return reason;
  }
  return err instanceof Error ? err.message : String(err);
}
