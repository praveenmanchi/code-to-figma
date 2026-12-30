// The comparison of every variant at once, and what still differs in the ones that are not shown (pure).
import { clashCases, clashesOf, needKey, sharedNeed } from './clashes';
import type { Clash } from './clashes';
import { nameGaps } from './names';
import { cellId, withPending } from './pending';
import { columnName, compareVariant, differingCells } from './rows';
import type { Column, ViewInput } from './rows';
import type { SharedNeed, UnmatchedValue, VariableRow, VariantCoverage, VariantOption, VariantRest } from './types';
import { perVariant, variantKeyOf, variantName, variantOptions } from './variants';

export interface ComparedVariant {
  readonly variant: VariantOption;
  readonly columns: readonly Column[];
  readonly rows: readonly VariableRow[];
}

/** One entry per variant: its rows already cover its states. */
export function compareAll(input: ViewInput): ComparedVariant[] {
  if (input.columns.length === 0) return [];
  const variants = variantOptions(input.columns[0].spec);
  // The same for every variant, so worked out once.
  const ready: ViewInput = { ...input, columns: input.columns.map((c) => ({ ...c, pending: withPending(input.catalog, input.edits, c.pair.target) })) };
  return perVariant(variants, (v) => v).map((variant) => ({ variant, ...compareVariant(ready, variants, variant) }));
}

const differencesIn = ({ rows }: ComparedVariant): string[] => [...differingCells(rows.flatMap((r) => r.cells))];

/** What else needs the variables of the shown variant to be another value. */
function needsOf(shown: ComparedVariant | undefined, clashes: ReadonlyMap<string, Clash>, all: readonly VariantOption[]): Record<string, SharedNeed> {
  return Object.fromEntries((shown?.rows ?? []).flatMap((r) => r.cells.flatMap((cell): [string, SharedNeed][] => {
    const clash = cell.code && clashes.get(cellId(cell));
    const need = clash && shown && sharedNeed(clash, r, cell, shown.variant, all);
    return need ? [[needKey(r, cell), need]] : [];
  })));
}

const inNoFolder = ({ columns }: ComparedVariant): boolean => columns.length > 0 && columns.every((c) => c.missing.length > 0);

/** The variant values that no folder has, e.g. "Secondary". When each folder lacks another part, the combination is named. */
function absentValues(compared: readonly ComparedVariant[]): string[] {
  return [...new Set(compared.filter(inNoFolder).flatMap(({ variant, columns: [first, ...rest] }) => {
    const everywhere = first.missing.filter((m) => rest.every((c) => c.missing.includes(m)));
    return everywhere.length > 0 ? everywhere : [variantName(variant)];
  }))];
}

/** Of the values that no folder was compared for, those that one may have under another name. */
function unmatchedValues(compared: readonly ComparedVariant[]): UnmatchedValue[] {
  const all = compared.filter(inNoFolder).flatMap(({ columns }) => columns.flatMap((c) => c.otherNames.map((o) => ({ ...o, sourceLabel: c.pair.sourceLabel }))));
  return [...new Map(all.map((u) => [`${u.value}|${u.sourceLabel}`, u])).values()];
}

const hasCodeValues = ({ columns }: ComparedVariant): boolean => columns.some((c) => c.component?.spec?.props.some((p) => p.value !== undefined));

/** The names that do not match, when that is why no value at all was compared. */
function nothingCompared(compared: readonly ComparedVariant[]): Pick<VariantCoverage, 'nothing'> {
  const some = compared.some(({ rows }) => rows.some((r) => r.cells.some((c) => c.code)));
  return some || compared.length === 0 ? {} : { nothing: hasCodeValues(compared[0]) ? nameGaps(compared[0].columns) : [] };
}

/** Names of the modes, by column. */
const modeNames = ([first]: readonly ComparedVariant[]) => (id: string): string => {
  const column = first?.columns.find((c) => c.pair.id === id);
  return column ? columnName(column.pair) : '';
};

export function coverageOf(compared: readonly ComparedVariant[], shown: VariantOption, variants: readonly VariantOption[]): VariantCoverage {
  const here = compared.find((c) => variantKeyOf(c.variant) === variantKeyOf(shown));
  const clashes = clashesOf(compared);
  const settled = new Map([...clashes].filter(([, c]) => c.settled));
  const all = compared.map((c) => c.variant);
  const known = new Set(here ? differencesIn(here) : []);
  const found = compared.map((c) => {
    const differences = differencesIn(c);
    return { key: variantKeyOf(c.variant), all: differences.length, more: c === here ? [] : differences.filter((d) => !known.has(d) && !settled.has(d)) };
  });
  const others = new Set(found.flatMap((f) => f.more)).size;
  const optionFor = (key: string): VariantOption | undefined => variants.find((v) => variantKeyOf(v) === key && v.state === shown.state) ?? variants.find((v) => variantKeyOf(v) === key);
  const rest = found.flatMap((f): VariantRest[] => {
    const variant = f.more.length > 0 ? optionFor(f.key) : undefined;
    return variant ? [{ variant, differs: f.more.length }] : [];
  });
  // The first one in the list when several have as many.
  const next = rest.reduce<VariantRest | undefined>((best, r) => (best && best.differs >= r.differs ? best : r), undefined);
  const unmatched = unmatchedValues(compared);
  const byOption = (value: (f: (typeof found)[number]) => number): Record<string, number> =>
    Object.fromEntries(variants.map((v) => { const f = found.find((x) => x.key === variantKeyOf(v)); return [v.id, f ? value(f) : 0]; }));
  return {
    differs: byOption((f) => f.all),
    shared: byOption((f) => (f.key === variantKeyOf(shown) ? 0 : f.all - f.more.length)),
    others, rest, ...(next ? { next: next.variant } : {}),
    needs: needsOf(here, clashes, all),
    clashes: settled.size,
    clashCases: clashCases([...settled.values()], all, modeNames(compared)),
    total: known.size + others + [...settled.keys()].filter((id) => !known.has(id)).length,
    ...nothingCompared(compared),
    absent: absentValues(compared).filter((value) => !unmatched.some((u) => u.value === value)),
    unmatched,
    shownAbsent: here !== undefined && inNoFolder(here),
  };
}

/** Cells (cellId) that "Match all" leaves alone, because the value is right for something else that uses the variable. */
export const keptCells = ({ needs }: Pick<VariantCoverage, 'needs'>): ReadonlySet<string> => new Set(Object.values(needs).flatMap((n) => (n.kept ? [n.cell] : [])));
