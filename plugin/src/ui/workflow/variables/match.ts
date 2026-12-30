// "Match all" for one variant: what is right in the other variants stays right (pure).
import { needKey } from './clashes';
import { compareAll, coverageOf, keptCells } from './coverage';
import type { ComparedVariant } from './coverage';
import { matchAll, rematch } from './edits';
import type { Edits } from './pending';
import { buildView } from './rows';
import type { ViewInput } from './rows';
import type { VariantOption } from './types';

const MAX_REPAIRS = 4;

interface Broken {
  readonly variant: VariantOption;
  /** By needKey. */
  readonly cells: ReadonlySet<string>;
}

/** What matched before and differs now, by variant: only possible through a variable that points at a changed one. */
function brokenCells(before: readonly ComparedVariant[], after: readonly ComparedVariant[]): Broken[] {
  const cellsOf = ({ rows }: ComparedVariant) => rows.flatMap((r) => r.cells.map((cell) => ({ key: needKey(r, cell), cell })));
  return after.flatMap((now, i) => {
    const matched = new Set(cellsOf(before[i]).filter(({ cell }) => cell.status === 'match').map(({ key }) => key));
    const cells = cellsOf(now).filter(({ key, cell }) => cell.status === 'differs' && matched.has(key)).map(({ key }) => key);
    return cells.length > 0 ? [{ variant: now.variant, cells: new Set(cells) }] : [];
  });
}

/** The variables that pointed at a changed one get the value they had, so that they no longer follow it. */
function repaired(input: ViewInput, before: readonly ComparedVariant[], edits: Edits, left = MAX_REPAIRS): Edits {
  const broken = left > 0 ? brokenCells(before, compareAll({ ...input, edits })) : [];
  const next = broken.reduce<Edits>((acc, { variant, cells }) => {
    const view = buildView({ ...input, edits: acc, variantId: variant.id });
    return view ? rematch(acc, view, input.catalog, cells) : acc;
  }, edits);
  return next === edits || Object.keys(next).every((k) => next[k] === edits[k]) ? edits : repaired(input, before, next, left - 1);
}

/** `input.edits`: the edits so far. */
export function matchVariant(input: ViewInput, variantId: string): Edits {
  const show = (edits: Edits) => buildView({ ...input, edits, variantId });
  const view = show(input.edits);
  if (!view) return input.edits;
  const before = compareAll(input);
  const next = matchAll(input.edits, view, input.catalog, show, keptCells(coverageOf(before, view.variant, view.variants)));
  return repaired(input, before, next);
}
