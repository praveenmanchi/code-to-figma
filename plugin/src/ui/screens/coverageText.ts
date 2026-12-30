// The sentences about all variants, for the footer and the result screens (pure).
import { plural } from '../lib/diffFormat';
import type { ClashCase, LastStep, NameGap, UnmatchedValue, VariableCounts, VariantCoverage, VariantOption, VariantRest } from '../workflow/types';
import { keptCells } from '../workflow/variables/coverage';
import { variantName } from '../workflow/variables/variants';
import { listed } from './PictureNotes';

const differ = (n: number): string => (n === 1 ? 'differs' : 'differ');

export type FooterCoverage = Pick<VariantCoverage, 'others'> & Partial<Pick<VariantCoverage, 'absent' | 'unmatched' | 'clashCases' | 'nothing'>>;

export interface FooterText {
  readonly text: string;
  /** Nothing differs in any variant. */
  readonly done: boolean;
}

/** Names that hold a comma are kept apart: "Primary, large; Secondary, small". */
const together = (names: readonly string[]): string => (names.length > 1 && names.some((n) => n.includes(',')) ? names.join('; ') : listed(names));

/** "Secondary is not in any code folder." */
export const absentText = (absent: readonly string[]): string => `${together(absent)} ${absent.length === 1 ? 'is' : 'are'} not in any code folder.`;

/** "Small was not compared: Web code has compact, which does not match by name." */
export const unmatchedText = (unmatched: readonly UnmatchedValue[]): string => [...new Set(unmatched.map((u) => u.value))].map((value) => {
  const where = unmatched.filter((u) => u.value === value).map((u) => `${u.sourceLabel} code has ${u.names.join(' or ')}`);
  return `${value} was not compared: ${listed(where)}, which ${where.length === 1 ? 'does' : 'do'} not match by name.`;
}).join(' ');

/** What no folder was compared for, and why. */
const leftOut = (absent: readonly string[], unmatched: readonly UnmatchedValue[]): string[] => [...(unmatched.length > 0 ? [unmatchedText(unmatched)] : []), ...(absent.length > 0 ? [absentText(absent)] : [])];

const MAX_NAMED = 2;
const subject = (cases: readonly ClashCase[]): string => (cases.every((c) => c.kind === 'property') ? 'property' : 'variant');

/** "button/radius cannot fit every variant" */
export function clashText(cases: readonly ClashCase[]): string {
  const names = [...new Set(cases.map((c) => c.name))];
  const named = names.length > MAX_NAMED ? `${names[0]} and ${names.length - 1} more` : listed(names);
  return `${named} cannot fit every ${subject(cases)}`;
}

/** "button/radius: Small needs 4, Medium needs 8.", with what to do about it. */
export function clashAdvice({ name, modeName, kind, needs }: ClashCase): string {
  const who = needs.map((n) => `${n.who} needs ${n.text}`).join(', ');
  return `${name}${modeName ? ` in ${modeName}` : ''}: ${who}. Give those ${kind === 'property' ? 'properties' : 'variants'} their own variables in Figma.`;
}

/** Nothing was compared: both sides, by property. "Style is Primary in Figma and brand in Web code." */
export function nothingText(gaps: readonly NameGap[]): string {
  if (gaps.length === 0) return 'Nothing could be compared. No values were found in the code.';
  const props = [...new Set(gaps.map((g) => g.prop))].map((prop) => {
    const own = gaps.filter((g) => g.prop === prop);
    return `${prop} is ${listed([`${own[0].figma.join(' or ')} in Figma`, ...own.map((g) => `${g.code.join(' or ')} in ${g.sourceLabel} code`)])}.`;
  });
  return `Nothing could be compared, because the names do not match. ${props.join(' ')}`;
}

/** What the result screens add to the numbers. */
export function leftNotes({ clashCases, absent, unmatched, nothing }: Pick<VariantCoverage, 'clashCases' | 'absent' | 'unmatched' | 'nothing'>): string[] {
  return [...clashCases.map(clashAdvice), ...(nothing ? [nothingText(nothing)] : leftOut(absent, unmatched))];
}

const discardedText = (lastStep: LastStep | undefined): string | undefined => (lastStep?.kind === 'discarded' ? `${plural(lastStep.count, 'change')} discarded.` : undefined);

/** `variant`: the one on screen, empty when the component has only one. */
export function footerText({ changed, differs }: VariableCounts, { others, absent = [], unmatched = [], clashCases = [], nothing }: FooterCoverage, variant: string, lastStep?: LastStep): FooterText {
  const discarded = discardedText(lastStep);
  const lead = discarded ?? `${plural(changed, 'value')} changed.`;
  const clash = clashCases.length > 0 ? ` ${clashText(clashCases)}.` : '';
  if (nothing) return { done: false, text: [discarded, ...(changed > 0 ? [`${plural(changed, 'value')} changed.`] : []), nothingText(nothing)].filter(Boolean).join(' ') };
  if (differs + others === 0) {
    if (clash) return { done: false, text: `${lead} Everything else matches the code.${clash}` };
    const missing = leftOut(absent, unmatched);
    const all = missing.length > 0 ? `Everything that can be compared matches. ${missing.join(' ')}` : 'Everything matches the code.';
    return { done: unmatched.length === 0, text: [discarded, all, ...(changed > 0 ? [`${plural(changed, 'change')} ready.`] : [])].filter(Boolean).join(' ') };
  }
  if (variant === '') return { done: false, text: `${lead} ${differs} still ${differ(differs)} from code.${clash}` };
  const rest = others === 0 ? 'No more in other variants.' : `Other variants: ${others} ${differs > 0 ? 'more' : differ(others)}.`;
  return { done: false, text: `${lead} ${variant}: ${differs} ${differ(differs)} from code. ${rest}${clash}` };
}

export interface ShortText {
  readonly text: string;
  /** Ends the line, as a link. */
  readonly next?: VariantOption;
}

/** One line for a small window. */
export function shortText({ changed, differs }: VariableCounts, { next, rest, absent, unmatched, clashCases, needs, nothing }: VariantCoverage, variant: string): ShortText {
  if (nothing) return { text: nothing.length > 0 ? 'Nothing compared, names differ' : 'Nothing to compare' };
  const here = variant === '' ? `${differs} still ${differ(differs)}` : `${differs} ${differ(differs)} here`;
  const inNext = rest.find((r) => r.variant.id === next?.id);
  if (inNext) return { text: `${here}, ${inNext.differs} in`, next: inNext.variant };
  // Those that can be matched come first; the others stay different for the reason given.
  if (differs > keptCells({ needs }).size) return { text: here };
  if (clashCases.length > 0) return { text: clashText(clashCases) };
  if (unmatched.length > 0) return { text: `Matches. ${together([...new Set(unmatched.map((u) => u.value))])} not compared` };
  return { text: absent.length > 0 ? `Matches. ${together(absent)} not in code` : `Everything matches.${changed > 0 ? ` ${plural(changed, 'change')} ready.` : ''}` };
}

/** "Primary, small: 1 value still differs" */
export const restText = ({ variant, differs }: VariantRest): string => `${variantName(variant) || variant.label}: ${plural(differs, 'value')} still ${differ(differs)}`;

/** "Primary, small, default (6 differ, 5 shared with the one shown)": what is left of it is what the footer adds up. */
export function menuText({ id, label }: VariantOption, { differs, shared }: Pick<VariantCoverage, 'differs' | 'shared'>): string {
  const [all, common] = [differs[id] ?? 0, shared[id] ?? 0];
  if (all === 0) return label;
  const part = common === 0 ? '' : `, ${common === all ? 'all' : common} shared with the one shown`;
  return `${label} (${all} ${differ(all)}${part})`;
}
