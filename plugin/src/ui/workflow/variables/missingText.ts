// How a variant that has no counterpart in the code is described: really absent, or there under another name (pure).
import type { OtherNames } from './types';

const either = (names: readonly string[]): string => names.join(' or ');

/** Splits the missing values in those the code does not have and those that may have another name in it. */
function split(missing: readonly string[], others: readonly OtherNames[]): { readonly absent: readonly string[]; readonly renamed: readonly OtherNames[] } {
  const renamed = others.filter((o) => missing.includes(o.value));
  return { absent: missing.filter((m) => !renamed.some((o) => o.value === m)), renamed };
}

/** "No Secondary in Android code", or "Small has no matching name in Web code". */
export function missingShort(missing: readonly string[], others: readonly OtherNames[] = [], where = 'code'): string {
  const { absent, renamed } = split(missing, others);
  if (renamed.length === 0) return `No ${either(absent)} in ${where}`;
  return `${either(missing)} ${missing.length === 1 ? 'has' : 'have'} no matching name in ${where}`;
}

/** The reason in full sentences. `codes`: "Web", or "iOS and Android". */
export function missingReason(codes: string, missing: readonly string[], others: readonly OtherNames[] = []): string {
  const { absent, renamed } = split(missing, others);
  return [
    ...(absent.length > 0 ? [`The ${codes} code has no ${either(absent)} variant.`] : []),
    ...renamed.map((o) => `The ${codes} code has ${either(o.names)}, which does not match ${o.value} by name.`),
  ].join(' ');
}

/** With what is drawn in its place. */
export const missingVariantText = (codes: string, missing: readonly string[], others: readonly OtherNames[] = []): string => `${missingReason(codes, missing, others)} Its default is shown.`;
