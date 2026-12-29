// How a list of variants is named in lists and in the report (pure).
const MAX_VARIANTS = 2;

/** Which variants it was compared for; a long list is only counted. */
export function variantsText(variants: readonly string[], total: number): string {
  if (variants.length === total && total > 1) return `In all ${total} variants`;
  return variants.length > MAX_VARIANTS ? `In ${variants.length} of ${total} variants` : variants.join('; ');
}
