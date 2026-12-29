// Name similarity between a code component and a Figma component.
import type { FigmaComponentSummary } from '../../shared/types';
import { normalizeComponentName } from '../discovery/group';

const WORD_SYNONYMS: Readonly<Record<string, string>> = { btn: 'button' };

/** Lowercase words of a name: "PrimaryButton" / "primary-button" / "Primary Button" → ["primary", "button"]. */
export function nameTokens(name: string): string[] {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^A-Za-z0-9]+/)
    .filter((w) => w.length > 0)
    .map((w) => WORD_SYNONYMS[w.toLowerCase()] ?? w.toLowerCase());
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row.push(Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost));
    }
    prev = row;
  }
  return prev[b.length];
}

/** 1 − distance / longer length; 1 for two empty strings. */
export function levenshteinRatio(a: string, b: string): number {
  const longer = Math.max(a.length, b.length);
  return longer === 0 ? 1 : 1 - levenshtein(a, b) / longer;
}

/** Dice coefficient of two token lists. */
export function tokenOverlap(a: readonly string[], b: readonly string[]): number {
  if (a.length === 0 || b.length === 0) return 0;
  const setB = new Set(b);
  const shared = new Set(a.filter((t) => setB.has(t))).size;
  return (2 * shared) / (new Set(a).size + setB.size);
}

/** Names to try for a Figma component: set name, own name (unless it is a "Prop=Value" variant name), last path segment. */
export function figmaNameCandidates(figma: FigmaComponentSummary): string[] {
  const names = [figma.setName, figma.name.includes('=') ? undefined : figma.name];
  const withSegments = names.flatMap((n) => {
    if (n === undefined || n.trim() === '') return [];
    const last = n.split('/').pop()?.trim() ?? '';
    return last !== '' && last !== n ? [n, last] : [n];
  });
  return [...new Set(withSegments)];
}

function scoreOne(codeKey: string, codeName: string, candidate: string): number {
  const norm = normalizeComponentName(candidate);
  if (norm !== '' && norm === codeKey) return 1;
  const overlap = tokenOverlap(nameTokens(codeName), nameTokens(candidate));
  return 0.5 * overlap + 0.5 * levenshteinRatio(codeKey, norm);
}

/** Best name similarity (0–1) between a code component and any name of a Figma component. */
export function nameSimilarity(codeKey: string, codeName: string, figma: FigmaComponentSummary): number {
  return figmaNameCandidates(figma).reduce((best, c) => Math.max(best, scoreOne(codeKey, codeName, c)), 0);
}
