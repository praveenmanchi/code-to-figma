// Variant properties whose values have other names in the code than in Figma (pure).
import { isStateProp } from '../../../core/figma/stateValues';
import type { NameGap } from './types';
import { variantMapFor } from './rows';
import type { ColumnInput } from './rows';

/** Every property that Figma and a folder both have, and that has Figma values without a counterpart. */
export function nameGaps(columns: readonly ColumnInput[]): NameGap[] {
  return columns.flatMap((column) => {
    const map = variantMapFor(column);
    return column.spec.variantProps.filter((p) => !isStateProp(p.name)).flatMap((p): NameGap[] => {
      const mapping = map.find((m) => m.figmaProp === p.name && m.codeValues.length > 0);
      const known = new Set(Object.values(mapping?.valueMap ?? {}));
      return !mapping || p.values.every((v) => known.has(v)) ? [] : [{ prop: p.name, figma: p.values, sourceLabel: column.pair.sourceLabel, code: mapping.codeValues }];
    });
  });
}
