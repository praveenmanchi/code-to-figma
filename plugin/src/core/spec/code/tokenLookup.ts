// Token lookup for spec extraction: default qualifiers only (light / day), aliases followed.
import type { CodeToken, ResolvedValue } from '../../../shared/types';

const MAX_ALIAS_DEPTH = 8;
const THEMED_QUALIFIERS: ReadonlySet<string> = new Set(['dark', 'night']);

export interface ResolvedToken {
  readonly token: CodeToken;
  /** Final, non-alias value; undefined when it cannot be resolved statically. */
  readonly value?: ResolvedValue;
}

export interface TokenLookup {
  readonly get: (name: string) => ResolvedToken | undefined;
}

function isThemed(t: CodeToken): boolean {
  return t.qualifiers.some((q) => THEMED_QUALIFIERS.has(q.toLowerCase()));
}

/** Prefers tokens without qualifiers; falls back to non-dark/night qualified ones. */
function indexTokens(tokens: readonly CodeToken[]): ReadonlyMap<string, CodeToken> {
  const byName = new Map<string, CodeToken>();
  for (const t of tokens) {
    if (t.qualifiers.length === 0) {
      if (!byName.has(t.name) || byName.get(t.name)?.qualifiers.length !== 0) byName.set(t.name, t);
    }
  }
  for (const t of tokens) {
    if (!byName.has(t.name) && !isThemed(t)) byName.set(t.name, t);
  }
  return byName;
}

/** Normalises an alias reference to a token name: var(--x) → --x, @color/x → x. */
export function aliasTarget(ref: string): string {
  const trimmed = ref.trim();
  const v = /^var\(\s*(--[\w-]+)/.exec(trimmed);
  if (v) return v[1];
  const res = /^@(?:\+?[\w]+:)?(?:color|dimen|style|font)\/([\w.]+)$/.exec(trimmed);
  return res ? res[1] : trimmed;
}

function follow(byName: ReadonlyMap<string, CodeToken>, start: CodeToken): ResolvedValue | undefined {
  let current: CodeToken | undefined = start;
  const seen = new Set<string>();
  for (let depth = 0; current && depth <= MAX_ALIAS_DEPTH; depth += 1) {
    const value: ResolvedValue | undefined = current.value;
    if (!value || value.type !== 'alias') return value;
    if (seen.has(current.name)) return undefined;
    seen.add(current.name);
    current = byName.get(aliasTarget(value.ref));
  }
  return undefined;
}

export function createTokenLookup(tokens: readonly CodeToken[]): TokenLookup {
  const byName = indexTokens(tokens);
  return {
    get: (name: string): ResolvedToken | undefined => {
      const token = byName.get(name);
      if (!token) return undefined;
      const value = follow(byName, token);
      return value ? { token, value } : { token };
    },
  };
}
