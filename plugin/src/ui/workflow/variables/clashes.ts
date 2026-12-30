// Variables that several variants or properties share while their code needs different values: one variable cannot be right for all (pure).
import { valuesEqual } from '../../../core/recommend/fields';
import type { VariableValue } from '../../../shared/spec';
import type { ClashCase, SharedNeed, VariableCell, VariableRow, VariantOption } from './types';
import { cellId } from './pending';
import { codeToVariable } from './values';
import { variantName } from './variants';

interface Compared {
  readonly variant: VariantOption;
  readonly rows: readonly VariableRow[];
}

/** What the code of one property of one variant needs a variable to be in one mode. */
interface Need {
  readonly variant: VariantOption;
  readonly row: string;
  readonly label: string;
  readonly text: string;
  /** Compared by this: 16px and 1rem are the same. */
  readonly value: VariableValue;
  readonly met: boolean;
}

export interface Clash {
  /** Name of the variable. */
  readonly name: string;
  readonly columnId: string;
  readonly needs: readonly Need[];
  /** One of them has its value. Changing it would only move the difference to another one. */
  readonly settled: boolean;
}

/** One property in one mode: two properties can use the same variable. */
export const needKey = (row: Pick<VariableRow, 'key'>, cell: Pick<VariableCell, 'key' | 'columnId'>): string => `${row.key} ${cellId(cell)}`;

const wantedBy = (row: VariableRow, cell: VariableCell): VariableValue | undefined => cell.wanted ?? (cell.code && codeToVariable(cell.code.value, row.field));

/** By cell. Not one while a single value is close enough for all of them. */
export function clashesOf(compared: readonly Compared[]): ReadonlyMap<string, Clash> {
  const found = new Map<string, { readonly name: string; readonly columnId: string; readonly needs: Need[] }>();
  compared.forEach(({ variant, rows }) => rows.forEach((row) => row.cells.forEach((cell) => {
    const value = wantedBy(row, cell);
    if (!cell.code || !value) return;
    const id = cellId(cell);
    const need = { variant, row: row.key, label: row.label, text: cell.code.text, value, met: cell.status === 'match' };
    found.set(id, { name: row.slot.name, columnId: cell.columnId, needs: [...(found.get(id)?.needs ?? []), need] });
  })));
  return new Map([...found].flatMap(([id, { needs, ...rest }]): [string, Clash][] => {
    const differ = needs.some((n) => !valuesEqual(n.value, needs[0].value)) && needs.some((n) => !n.met);
    return differ ? [[id, { ...rest, needs, settled: needs.some((n) => n.met) }]] : [];
  }));
}

const MAX_NAMED = 2;
const unique = <T>(list: readonly T[]): T[] => [...new Set(list)];

/** "Secondary" when the list is every secondary variant, else their names. */
function groupName(list: readonly VariantOption[], all: readonly VariantOption[]): { readonly name: string; readonly one: boolean } {
  const [first] = list;
  const common = Object.entries(first.variant).find(([prop, value]) => list.every((v) => v.variant[prop] === value) && all.filter((v) => v.variant[prop] === value).length === list.length);
  if (common) return { name: common[1], one: true };
  return { name: list.length > MAX_NAMED ? `${list.length} other variants` : list.map((v) => variantName(v)).join(' and '), one: list.length === 1 };
}

const labelsOf = (needs: readonly Need[]): string[] => unique(needs.map((n) => n.label.toLowerCase()));

/** What the others need the variable of a cell to be; undefined when they agree with it. Its own variant says most. */
export function sharedNeed(clash: Clash, row: VariableRow, cell: VariableCell, shown: VariantOption, all: readonly VariantOption[]): SharedNeed | undefined {
  const value = wantedBy(row, cell);
  const others = clash.needs.filter((n) => !value || !valuesEqual(n.value, value));
  if (others.length === 0) return undefined;
  const own = others.filter((n) => n.variant === shown);
  const named = own.length > 0 ? own : others;
  const texts = unique(named.map((n) => n.text)).join(' or ');
  const done = { cell: cellId(cell), kept: clash.settled && cell.status === 'differs' };
  if (own.length > 0) return { ...done, text: `Also used for ${labelsOf(own).join(' and ')}, which needs ${texts}` };
  const { name, one } = groupName(unique(others.map((n) => n.variant)), all);
  const other = others.some((n) => n.row === row.key) ? '' : ` for ${labelsOf(others).join(' and ')}`;
  return { ...done, text: `Also used by ${name}${other}, which ${one ? 'needs' : 'need'} ${texts}` };
}

/** Everything that needs the same value, in the order of the variants. */
function byValue(needs: readonly Need[]): Need[][] {
  return needs.reduce<Need[][]>((groups, need) => {
    const known = groups.find(([first]) => valuesEqual(first.value, need.value));
    return known ? groups.map((g) => (g === known ? [...g, need] : g)) : [...groups, [need]];
  }, []);
}

/** Who needs what: named by property when every value belongs to other properties, else by variant. */
function caseOf({ name, needs }: Clash, all: readonly VariantOption[]): ClashCase {
  const groups = byValue(needs);
  const labels = groups.map(labelsOf);
  const property = labels.every((own, i) => labels.every((other, j) => i === j || !own.some((l) => other.includes(l))));
  return {
    name, kind: property ? 'property' : 'variant',
    needs: groups.map((g, i) => ({ who: property ? labels[i].join(' and ') : groupName(unique(g.map((n) => n.variant)), all).name, text: g[0].text })),
  };
}

/** One entry per variable; one per mode when the modes do not need the same. */
export function clashCases(clashes: readonly Clash[], all: readonly VariantOption[], modeNameOf: (columnId: string) => string): ClashCase[] {
  const cases = clashes.map((c) => ({ ...caseOf(c, all), modeName: modeNameOf(c.columnId) }));
  const needs = (c: ClashCase): string => JSON.stringify(c.needs);
  return cases.flatMap(({ modeName, ...own }, i): ClashCase[] => {
    const mine = cases.filter((c) => c.name === own.name);
    if (mine.some((c) => needs(c) !== needs(own))) return [{ ...own, modeName }];
    return mine[0] === cases[i] ? [own] : [];
  });
}
