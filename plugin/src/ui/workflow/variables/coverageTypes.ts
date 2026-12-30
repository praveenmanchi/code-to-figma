// What the comparison of all variants at once says (types only).
import type { OtherNames, VariantOption } from './types';

/** The differences of every variant, with the edits. States belong to their variant. */
export interface VariantCoverage {
  /** Values that differ, by id of the variant option. */
  readonly differs: Readonly<Record<string, number>>;
  /** How many of these need no work of their own: the shown variant has them too, or another variant needs the value as it is. */
  readonly shared: Readonly<Record<string, number>>;
  /** Values that differ in the variants that are not shown, without those that are shown already because they share a variable. */
  readonly others: number;
  /** The variants with such values, in list order. */
  readonly rest: readonly VariantRest[];
  /** The one that has the most of them. */
  readonly next?: VariantOption;
  /** By row and cell of the shown variant (needKey): what else needs the same variable to be another value. */
  readonly needs: Readonly<Record<string, SharedNeed>>;
  /** Shared values that are right for one variant and so cannot be right for another. */
  readonly clashes: number;
  /** The same by variable, with who needs what. */
  readonly clashCases: readonly ClashCase[];
  /** Everything that still differs, each value counted once. */
  readonly total: number;
  /** Only when no value at all could be compared: the properties whose names do not match. */
  readonly nothing?: readonly NameGap[];
  /** Variant values that no code folder has, e.g. "Secondary"; "Secondary, small" when only the combination is in none. */
  readonly absent: readonly string[];
  /** Variant values that were compared in no folder, although one may have them under another name. */
  readonly unmatched: readonly UnmatchedValue[];
  /** The shown variant is one that no folder could be compared with. */
  readonly shownAbsent: boolean;
}

export interface UnmatchedValue extends OtherNames {
  readonly sourceLabel: string;
}

export interface VariantRest {
  readonly variant: VariantOption;
  /** Values that differ and are not counted for the shown variant. */
  readonly differs: number;
}

/** A shared variable that cannot be right for everything that uses it. */
export interface ClashCase {
  /** Name of the variable. */
  readonly name: string;
  /** Only when the needs are not the same in every mode. */
  readonly modeName?: string;
  /** What needs a value of its own: a variant, or a property of the same variant. */
  readonly kind: 'variant' | 'property';
  /** "Small" needs "4". */
  readonly needs: readonly { readonly who: string; readonly text: string }[];
}

/** A variant property that Figma and a folder both have, with values that could not be matched by name. */
export interface NameGap {
  readonly prop: string;
  readonly figma: readonly string[];
  readonly sourceLabel: string;
  readonly code: readonly string[];
}

/** Another variant or property uses the same variable, but its code needs another value. */
export interface SharedNeed {
  /** The variable in its mode (cellId). */
  readonly cell: string;
  /** "Also used by Primary, which needs 8". */
  readonly text: string;
  /** "Match all" leaves the value alone, because it is right for the other variant. */
  readonly kept: boolean;
}
