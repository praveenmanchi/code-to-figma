// Which variants of a Figma component can be shown, and the code variant that belongs to each (pure).
import { isStateProp } from '../../../core/figma/stateValues';
import { stateRank } from '../../../core/compare/labels';
import type { FigmaComponentSpec, SpecState, VariantMapping, VariantProp, VariantSelection } from '../../../shared/spec';
import type { VariantOption } from './types';

const idOf = (variant: VariantSelection, state: SpecState): string =>
  [...Object.entries(variant).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`), state].join('|');

const sentence = (words: readonly string[]): string => {
  const text = words.join(', ').toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** The variant without its state. */
export const variantKeyOf = (option: Pick<VariantOption, 'variant'>): string => idOf(option.variant, 'default');

function optionOf(props: readonly VariantProp[], variant: VariantSelection, state: SpecState): VariantOption {
  const values = props.flatMap((p) => (variant[p.name] === undefined ? [] : [variant[p.name]]));
  return { id: idOf(variant, state), label: sentence([...values, state]), variant, state };
}

/** The variant a new instance has. Only the properties that a spec keeps as a state are left out. */
export const defaultVariant = (props: readonly VariantProp[]): VariantSelection => Object.fromEntries(props.flatMap((p) => {
  const value = p.defaultValue ?? p.values[0];
  return isStateProp(p.name) || value === undefined ? [] : [[p.name, value] as const];
}));

/** Every variant and state the component really has: the default one first, then in the order of its properties. */
export function variantOptions(spec: FigmaComponentSpec): VariantOption[] {
  const first = optionOf(spec.variantProps, defaultVariant(spec.variantProps), 'default');
  const found = spec.props.map((p) => optionOf(spec.variantProps, p.variant ?? {}, p.state));
  const unique = [...new Map([first, ...found].map((o) => [o.id, o])).values()];
  const rank = (o: VariantOption): number[] => [...spec.variantProps.map((p) => p.values.indexOf(o.variant[p.name] ?? '')), stateRank(o.state)];
  const rest = unique.slice(1).sort((a, b) => {
    const [ra, rb] = [rank(a), rank(b)];
    const i = ra.findIndex((r, n) => r !== rb[n]);
    return i === -1 ? 0 : ra[i] - rb[i];
  });
  return [first, ...rest];
}

/** One entry per variant: its states have the same properties to compare. */
export function perVariant<T>(list: readonly T[], optionOfEntry: (entry: T) => Pick<VariantOption, 'variant'>): T[] {
  const keys = list.map((e) => variantKeyOf(optionOfEntry(e)));
  return list.filter((_, i) => keys.indexOf(keys[i]) === i);
}

export interface CodeVariant {
  readonly selection: VariantSelection;
  /** Figma values the code has no counterpart for. */
  readonly missing: readonly string[];
}

const same = (a: string | undefined, b: string | undefined): boolean => a !== undefined && b !== undefined && a.toLowerCase() === b.toLowerCase();

/** The code variant shown next to a Figma variant: mapped values, else the code defaults. */
export function codeVariantFor(figma: VariantSelection, map: readonly VariantMapping[], props: readonly VariantProp[], defaults: VariantSelection): CodeVariant {
  const base = Object.fromEntries(props.flatMap((p) => {
    const value = p.defaultValue ?? p.values[0];
    return value === undefined ? [] : [[p.name, value] as const];
  }));
  const picked = map.flatMap((m) => {
    const wanted = m.figmaProp === undefined ? undefined : figma[m.figmaProp];
    const code = Object.entries(m.valueMap).find(([, value]) => same(value, wanted))?.[0];
    return code === undefined ? [] : [{ prop: m.codeProp, figmaProp: m.figmaProp, code }];
  });
  const covered = new Set(picked.map((p) => p.figmaProp));
  // A property the code does not have only matters once the user leaves its default.
  const missing = Object.entries(figma).flatMap(([prop, value]) => (covered.has(prop) || same(defaults[prop], value) ? [] : [value]));
  return { selection: { ...base, ...Object.fromEntries(picked.map((p) => [p.prop, p.code])) }, missing };
}
