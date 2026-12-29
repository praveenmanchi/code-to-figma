// Scores Figma components as the master of code components, and assigns masters so none is suggested twice.
import type { DiscoveredComponent, FigmaComponentSummary } from '../../shared/types';
import type { FigmaComponentSpec, PairCandidate, VariantMapping, VariantProp } from '../../shared/spec';
import { nameSimilarity } from './similarity';
import { codeVariantProps, mapVariants } from './variants';

/** Below this score a candidate is never proposed as the master. */
export const MIN_PAIR_CONFIDENCE = 0.35;
const NAME_WEIGHT = 0.8;

export interface CandidateOptions {
  /** Figma component key → its variant props, when known. */
  readonly figmaVariantProps?: Readonly<Record<string, readonly VariantProp[]>>;
}

/** What is needed of a code component to score it: its name, normalised key and variant props. */
export interface MatchSubject {
  readonly key: string;
  readonly name: string;
  readonly variantProps: readonly VariantProp[];
}

function round3(v: number): number {
  return Math.round(v * 1000) / 1000;
}

function nameReason(score: number): string {
  if (score >= 1) return 'Name match';
  return score >= 0.6 ? 'Similar name' : 'Weak name similarity';
}

function scoreCandidate(subject: MatchSubject, figma: FigmaComponentSummary, figmaProps: readonly VariantProp[] | undefined): PairCandidate {
  const name = nameSimilarity(subject.key, subject.name, figma);
  const codeProps = subject.variantProps;
  if (figmaProps === undefined || codeProps.length === 0) {
    return { figma, confidence: round3(name), reasons: [nameReason(name)] };
  }
  const mapped = mapVariants(codeProps, figmaProps, []).filter((m) => m.status !== 'missing').length;
  const ratio = mapped / codeProps.length;
  const confidence = round3(Math.min(1, NAME_WEIGHT * name + (1 - NAME_WEIGHT) * ratio));
  return { figma, confidence, reasons: [nameReason(name), `${mapped} of ${codeProps.length} variant props`] };
}

function byConfidence(a: PairCandidate, b: PairCandidate): number {
  return b.confidence - a.confidence || a.figma.name.localeCompare(b.figma.name);
}

/** Every Figma component with some similarity to any of the subjects, best first (its best score over the subjects). */
export function figmaCandidates(
  subjects: readonly MatchSubject[],
  figma: readonly FigmaComponentSummary[],
  opts?: CandidateOptions,
): PairCandidate[] {
  return figma
    .flatMap((f) => subjects.map((s) => scoreCandidate(s, f, opts?.figmaVariantProps?.[f.key])).sort(byConfidence).slice(0, 1))
    .filter((c) => c.confidence > 0)
    .sort(byConfidence);
}

/** Candidates of one mapping. */
export interface MasterRequest {
  readonly id: string;
  readonly candidates: readonly PairCandidate[];
  /** It has its candidate already: on an equal score it keeps it. */
  readonly holds?: boolean;
}

/**
 * Assigns the best candidate per request, greedily by descending score, so that no Figma component is given to
 * two requests and none in `taken` (Figma keys) is given at all. Requests without a good enough candidate are absent.
 */
export function assignMasters(requests: readonly MasterRequest[], taken: ReadonlySet<string> = new Set()): ReadonlyMap<string, PairCandidate> {
  const sorted = requests
    .flatMap(({ id, candidates, holds }) => candidates.map((candidate) => ({ id, candidate, holds: holds === true })))
    .filter((s) => s.candidate.confidence >= MIN_PAIR_CONFIDENCE)
    .sort((a, b) => byConfidence(a.candidate, b.candidate) || Number(b.holds) - Number(a.holds) || a.id.localeCompare(b.id));
  const best = new Map<string, PairCandidate>();
  const used = new Set(taken);
  for (const { id, candidate } of sorted) {
    if (best.has(id) || used.has(candidate.figma.key)) continue;
    best.set(id, candidate);
    used.add(candidate.figma.key);
  }
  return best;
}

/** Variant mapping of a code component against the master's spec; empty until both are known. */
export function variantMapOf(component: DiscoveredComponent | undefined, figmaSpec: FigmaComponentSpec | undefined): VariantMapping[] {
  if (component === undefined || figmaSpec === undefined) return [];
  return mapVariants(codeVariantProps(component), figmaSpec.variantProps, figmaSpec.otherProps);
}
