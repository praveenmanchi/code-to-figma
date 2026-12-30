// Which variants of a Figma component can be shown, and the code variant that belongs to each (pure).
import { isStateProp } from '../../../core/figma/stateValues';
import { stateRank } from '../../../core/compare/labels';
import type { FigmaComponentSpec, SpecState, VariantMapping, VariantProp, VariantSelection } from '../../../shared/spec';
import type { OtherNames, VariantOption } from './types';

const idOf = (variant: VariantSelection, state: SpecState): string =>
  [...Object.entries(variant).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}=${v}`), state].join('|');

const sentence = (words: readonly string[]): string => {
  const text = words.join(', ').toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** "Primary, medium": the label without the state. Empty when the component has no variants. */
export const variantName = ({ label, state }: Pick<VariantOption, 'label' | 'state'>): string => (label.toLowerCase().endsWith(`, ${state.toLowerCase()}`) ? label.slice(0, -state.length - 2) : '');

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
  /** Those of them that the code may have under another name. */
  readonly otherNames: readonly OtherNames[];
  /** The properties of the code that lack them. */
  readonly unmatched: readonly string[];
  /** The Figma properties of missing values that the code does not have at all. */
  readonly unknown: readonly string[];
  /** The Figma variant with what the code does have in place of what it lacks: what the code can be compared with. */
  readonly nearest: VariantSelection;
}

const same = (a: string | undefined, b: string | undefined): boolean => a !== undefined && b !== undefined && a.toLowerCase() === b.toLowerCase();

interface Lookup {
  readonly map: readonly VariantMapping[];
  /** The defaults of the code. */
  readonly base: VariantSelection;
  readonly defaults: VariantSelection;
}

const mappingOf = (prop: string, { map }: Pick<Lookup, 'map'>): VariantMapping | undefined => map.find((m) => m.figmaProp === prop && m.codeValues.length > 0);

/**
 * Whether the code has no counterpart for a value it was not matched with. Default belongs to default, whatever the code
 * calls it, unless the default of the code is known to be another value of Figma.
 */
function lacks(prop: string, value: string, lookup: Lookup): boolean {
  if (!same(lookup.defaults[prop], value)) return true;
  const mapping = mappingOf(prop, lookup);
  const own = mapping?.valueMap[lookup.base[mapping.codeProp] ?? ''];
  return own !== undefined && !same(own, value);
}

/** The names in the code that match nothing in Figma. The default of the code is not one when it is compared with the default of Figma. */
function namesLeft(prop: string, lookup: Lookup): string[] {
  const mapping = mappingOf(prop, lookup);
  if (!mapping) return [];
  const paired = !Object.values(mapping.valueMap).some((v) => same(v, lookup.defaults[prop]));
  return mapping.codeValues.filter((v) => mapping.valueMap[v] === undefined && !(paired && v === lookup.base[mapping.codeProp]));
}

/** A value of the property that the code does have: the default of Figma, else that of the code, else any known by name. */
function standIn(prop: string, lookup: Lookup): string | undefined {
  const value = lookup.defaults[prop];
  const { valueMap = {}, codeProp = '' } = mappingOf(prop, lookup) ?? {};
  const named = Object.values(valueMap);
  return named.find((v) => same(v, value)) ?? valueMap[lookup.base[codeProp] ?? ''] ?? named[0] ?? value;
}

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
  const lookup: Lookup = { map, base, defaults };
  const missing = Object.entries(figma).filter(([prop, value]) => !covered.has(prop) && lacks(prop, value, lookup));
  const gone = new Set(missing.map(([prop]) => prop));
  // A property without a default in Figma (a state) is left open.
  const stand = [...gone].flatMap((prop) => { const value = standIn(prop, lookup); return value === undefined ? [] : [[prop, value] as const]; });
  return {
    selection: { ...base, ...Object.fromEntries(picked.map((p) => [p.prop, p.code])) },
    missing: missing.map(([, value]) => value),
    otherNames: missing.flatMap(([prop, value]) => { const names = namesLeft(prop, lookup); return names.length > 0 ? [{ value, names }] : []; }),
    unmatched: [...gone].flatMap((prop) => mappingOf(prop, lookup)?.codeProp ?? []),
    unknown: [...gone].filter((prop) => !mappingOf(prop, lookup)),
    nearest: Object.fromEntries([...Object.entries(figma).filter(([prop]) => !gone.has(prop)), ...stand]),
  };
}
