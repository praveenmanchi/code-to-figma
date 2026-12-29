// Pure search for existing variables that could stand in for a code value or token.
import { findCollection, resolveVariable } from '../variables/resolve';
import { codeSyntaxPlatform, expectedType, scopeAllows, valuesEqual } from './fields';
import type { CompareTarget, OverrideScope, SpecField, VariableCatalog, VariableInfo, VariableRef, VariableValue } from '../../shared/spec';
import type { Platform } from '../../shared/types';

export type CandidateReason = 'code-syntax' | 'name' | 'value';

export interface Candidate {
  readonly variable: VariableInfo;
  readonly reason: CandidateReason;
}

/** Words that only say what kind of token it is, not which one. */
const GENERIC_WORDS: ReadonlySet<string> = new Set(['color', 'colors', 'colour', 'colours', 'dimen', 'dimens', 'attr', 'uicolor', 'theme', 'tokens', 'token']);

/** Tailwind utility prefixes that wrap a theme token name. */
const UTILITY_PREFIX = /^(bg|text|border|rounded|ring|fill|stroke|outline|p[xytrbl]?|m[xytrbl]?|gap|h|w|min-h|min-w|font|leading|opacity)-/;

const NAME_THRESHOLD = 0.75;

function splitWords(input: string): string[] {
  return input
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^A-Za-z0-9]+/)
    .map((w) => w.toLowerCase())
    .filter((w) => w !== '');
}

/** Meaningful lowercase words of a token reference: "Color.brandPrimary" → [brand, primary], "@dimen/radius_md" → [radius, md]. */
export function tokenWords(tokenRef: string): string[] {
  const stripped = tokenRef
    .trim()
    .replace(/^var\((.*)\)$/, '$1')
    .replace(/^[@?][a-z]+\//, '')
    .replace(/^--/, '')
    .replace(/^\$/, '')
    .replace(UTILITY_PREFIX, '');
  const words = splitWords(stripped);
  const meaningful = words.filter((w) => !GENERIC_WORDS.has(w));
  return meaningful.length > 0 ? meaningful : words;
}

/** Comparable form of a code-syntax string or token ref. */
export function normalizeSyntax(input: string): string {
  return input.trim().replace(/^var\((.*)\)$/, '$1').replace(/\s+/g, '').toLowerCase();
}

/** 1 = same words, 0.9 = one is a suffix of the other, otherwise Jaccard similarity of the word sets. */
export function nameSimilarity(tokenRef: string, variableName: string): number {
  const a = tokenWords(tokenRef);
  const b = tokenWords(variableName);
  if (a.length === 0 || b.length === 0) return 0;
  if (a.join('/') === b.join('/')) return 1;
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  if (long.slice(long.length - short.length).join('/') === short.join('/')) return 0.9;
  const setA = new Set(a);
  const setB = new Set(b);
  const shared = [...setA].filter((w) => setB.has(w)).length;
  return shared / new Set([...a, ...b]).size;
}

/**
 * Opacity values live on 0–100 in Figma, the same range as spacing/radius primitives, so a value match for opacity
 * only counts for variables scoped to OPACITY, or unscoped ones named for opacity ("radius/12" must never match 12 %).
 */
function valueMatchAllowed(field: SpecField | undefined, variable: VariableInfo): boolean {
  if (field !== 'opacity' || variable.scopes.includes('OPACITY')) return true;
  const unscoped = variable.scopes.length === 0 || variable.scopes.includes('ALL_SCOPES');
  return unscoped && OPACITY_NAME.test(variable.name);
}

const OPACITY_NAME = /opacity|alpha/i;

export function toRef(variable: VariableInfo): VariableRef {
  return { id: variable.id, name: variable.name, collectionId: variable.collectionId };
}

export function resolveIn(catalog: VariableCatalog, target: CompareTarget, id: string): VariableValue | undefined {
  return resolveVariable(catalog, id, { modeId: target.brandModeId, extensionCollectionId: target.extensionCollectionId })?.value;
}

function usable(catalog: VariableCatalog, field: SpecField): VariableInfo[] {
  const type = expectedType(field);
  return catalog.variables.filter((v) => v.resolvedType === type && scopeAllows(v, field) && !findCollection(catalog, v.collectionId)?.isExtension);
}

const byName = (a: VariableInfo, b: VariableInfo): number => a.name.length - b.name.length || a.name.localeCompare(b.name);

function bestByName(pool: readonly VariableInfo[], tokenRef: string): VariableInfo | undefined {
  const scored = pool
    .map((variable) => ({ variable, score: nameSimilarity(tokenRef, variable.name) }))
    .filter((s) => s.score >= NAME_THRESHOLD)
    .sort((x, y) => y.score - x.score || byName(x.variable, y.variable));
  return scored[0]?.variable;
}

/** How well a token points at a variable: 2 = its code syntax, 1 = its name, 0 = nothing but (perhaps) an equal value. */
export function bindEvidence(variable: VariableInfo, tokenRef: string | undefined, platform: Platform): 0 | 1 | 2 {
  if (tokenRef === undefined || tokenRef.trim() === '') return 0;
  if (normalizeSyntax(variable.codeSyntax[codeSyntaxPlatform(platform)] ?? '') === normalizeSyntax(tokenRef)) return 2;
  return nameSimilarity(tokenRef, variable.name) >= NAME_THRESHOLD ? 1 : 0;
}

export interface BindQuery {
  readonly catalog: VariableCatalog;
  readonly target: CompareTarget;
  readonly field: SpecField;
  readonly tokenRef?: string;
  readonly value?: VariableValue;
  /** Only consider variables owned by this collection (e.g. Brand when rebinding away from a primitive). */
  readonly collectionId?: string;
  /** Never return this variable (the one currently bound). */
  readonly excludeId?: string;
}

/** Best existing variable to bind: code syntax for the platform, then name similarity, then exact value in the target. */
export function findBindCandidate(query: BindQuery): Candidate | undefined {
  const { catalog, target, field, tokenRef, value, collectionId, excludeId } = query;
  const pool = usable(catalog, field).filter((v) => v.id !== excludeId && (collectionId === undefined || v.collectionId === collectionId));
  if (tokenRef !== undefined && tokenRef.trim() !== '') {
    const platform = codeSyntaxPlatform(target.platform);
    const wanted = normalizeSyntax(tokenRef);
    const bySyntax = pool.filter((v) => normalizeSyntax(v.codeSyntax[platform] ?? '') === wanted).sort(byName)[0];
    if (bySyntax) return { variable: bySyntax, reason: 'code-syntax' };
    const named = bestByName(pool, tokenRef);
    if (named) return { variable: named, reason: 'name' };
  }
  if (value === undefined) return undefined;
  const byValue = pool.filter((v) => {
    if (!valueMatchAllowed(field, v)) return false;
    const resolved = resolveIn(catalog, target, v.id);
    return resolved !== undefined && valuesEqual(resolved, value);
  });
  const sorted = [...byValue].sort(byName);
  return sorted[0] ? { variable: sorted[0], reason: 'value' } : undefined;
}

/**
 * Another variable of the same type that resolves exactly to the value in the target.
 * Variables in a different collection (primitives) are preferred over siblings in the bound variable's collection.
 */
export function findAliasCandidate(
  catalog: VariableCatalog,
  target: CompareTarget,
  bound: VariableInfo,
  value: VariableValue,
  scope: OverrideScope = 'this-brand',
  field?: SpecField,
): VariableInfo | undefined {
  const modes = writeModes(catalog, target, scope);
  const matches = catalog.variables.filter((v) => {
    if (v.id === bound.id || v.resolvedType !== bound.resolvedType) return false;
    if (!valueMatchAllowed(field, v)) return false;
    if (findCollection(catalog, v.collectionId)?.isExtension) return false;
    const resolved = resolveIn(catalog, target, v.id);
    if (resolved === undefined || !valuesEqual(resolved, value)) return false;
    return !modes.some((modeId) => resolveChainIncludes(catalog, target, modeId, v.id, bound.id));
  });
  const foreign = matches.filter((v) => v.collectionId !== bound.collectionId).sort(byName);
  const local = matches.filter((v) => v.collectionId === bound.collectionId).sort(byName);
  return foreign[0] ?? local[0];
}

/** Brand modes an alias write will touch: every brand for all-brands scope, else the target brand only (same rule as the change-set builder). */
function writeModes(catalog: VariableCatalog, target: CompareTarget, scope: OverrideScope): readonly string[] {
  const all = findCollection(catalog, target.brandCollectionId)?.modes.map((m) => m.id) ?? [];
  return scope === 'all-brands' && all.length > 0 ? all : [target.brandModeId];
}

/**
 * True when, in this brand mode, resolving `id` walks through `through` (aliasing `through` → `id` would form a cycle).
 * An unresolvable chain (already a cycle or a dangling alias) counts as unsafe.
 */
function resolveChainIncludes(catalog: VariableCatalog, target: CompareTarget, modeId: string, id: string, through: string): boolean {
  const resolved = resolveVariable(catalog, id, { modeId, extensionCollectionId: target.extensionCollectionId });
  return resolved === undefined || resolved.chain.includes(through);
}
