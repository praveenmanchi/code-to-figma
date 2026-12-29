// Code variant props → Figma variant props (screen 3 variant mapping).
import type { DiscoveredComponent } from '../../shared/types';
import type { VariantMapping, VariantProp, VariantSelection } from '../../shared/spec';
import { booleanStateValue, canonicalValue, figmaGroupsFor, propGroup, squash, type PropGroup } from './synonyms';

const ANDROID_STATE_RE = /^state_([a-z_]+)$/i;

function addValue(acc: ReadonlyMap<string, readonly string[]>, key: string, value: string): Map<string, readonly string[]> {
  const next = new Map(acc);
  const prev = next.get(key) ?? [];
  next.set(key, prev.includes(value) ? prev : [...prev, value]);
  return next;
}

function hintEntry(hint: string): readonly [string, string] | undefined {
  const eq = hint.indexOf('=');
  if (eq > 0 && eq < hint.length - 1) return [hint.slice(0, eq).trim(), hint.slice(eq + 1).trim()];
  const state = ANDROID_STATE_RE.exec(hint.trim());
  return state ? ['state', state[1].toLowerCase()] : undefined;
}

/** Variant props of a code component: the extracted spec's props, else parsed from "style=primary" hints. */
export function codeVariantProps(component: DiscoveredComponent): VariantProp[] {
  const fromSpec = component.spec?.variantProps ?? [];
  if (fromSpec.length > 0) return fromSpec.map((p) => ({ ...p, values: [...p.values] }));
  const grouped = component.variantHints.reduce<ReadonlyMap<string, readonly string[]>>((acc, hint) => {
    const entry = hintEntry(hint);
    return entry ? addValue(acc, entry[0], entry[1]) : acc;
  }, new Map());
  return [...grouped.entries()].map(([name, values]) => ({ name, values: [...values] }));
}

function isBooleanGroup(g: PropGroup | undefined): g is 'enabled' | 'disabled' {
  return g === 'enabled' || g === 'disabled';
}

function hasDisabled(p: VariantProp): boolean {
  return p.values.some((v) => squash(v) === 'disabled');
}

function groupMatches(codeGroup: PropGroup, figma: VariantProp): boolean {
  const fg = propGroup(figma.name);
  if (fg === undefined || !figmaGroupsFor(codeGroup).includes(fg)) return false;
  return !(isBooleanGroup(codeGroup) && fg === 'state') || hasDisabled(figma);
}

function findFigmaProp(code: VariantProp, figma: readonly VariantProp[]): VariantProp | undefined {
  const exact = figma.find((f) => squash(f.name) === squash(code.name));
  if (exact) return exact;
  const group = propGroup(code.name);
  if (group === undefined) return undefined;
  if (group === 'icon') return figma.find((f) => squash(f.name).includes('icon'));
  return figma.find((f) => groupMatches(group, f));
}

function matchValue(codeGroup: PropGroup | undefined, value: string, figma: VariantProp): string | undefined {
  const exact = figma.values.find((f) => f.toLowerCase() === value.toLowerCase());
  if (exact !== undefined) return exact;
  const canon = canonicalValue(value);
  const syn = figma.values.find((f) => canonicalValue(f) === canon);
  if (syn !== undefined) return syn;
  return isBooleanGroup(codeGroup) ? booleanStateValue(codeGroup, value, figma.values) : undefined;
}

function codeValuesOf(code: VariantProp): readonly string[] {
  return code.values.length === 0 && isBooleanGroup(propGroup(code.name)) ? ['true', 'false'] : code.values;
}

function mapOne(code: VariantProp, figma: readonly VariantProp[], other: readonly string[]): VariantMapping {
  const codeValues = codeValuesOf(code);
  const target = findFigmaProp(code, figma);
  if (target === undefined) {
    const otherIcon = propGroup(code.name) === 'icon' ? other.find((o) => squash(o).includes('icon')) : undefined;
    return otherIcon === undefined
      ? { codeProp: code.name, codeValues, valueMap: {}, status: 'missing' }
      : { codeProp: code.name, codeValues, figmaProp: otherIcon, valueMap: {}, status: 'partial' };
  }
  const group = propGroup(code.name);
  const valueMap = codeValues.reduce<Readonly<Record<string, string>>>((acc, v) => {
    const m = matchValue(group, v, target);
    return m === undefined ? acc : { ...acc, [v]: m };
  }, {});
  const matched = Object.keys(valueMap).length;
  const status = matched === codeValues.length ? 'mapped' : matched > 0 ? 'partial' : 'missing';
  return { codeProp: code.name, codeValues, figmaProp: target.name, valueMap, status };
}

/** Maps every code variant prop to a Figma variant prop (or an "other" property such as "Has icon"). */
export function mapVariants(
  codeProps: readonly VariantProp[],
  figmaProps: readonly VariantProp[],
  figmaOtherProps: readonly string[],
): VariantMapping[] {
  const step = (acc: { readonly out: readonly VariantMapping[]; readonly used: ReadonlySet<string> }, code: VariantProp) => {
    const free = figmaProps.filter((f) => !acc.used.has(f.name));
    const mapping = mapOne(code, free, figmaOtherProps);
    const used = mapping.figmaProp === undefined ? acc.used : new Set([...acc.used, mapping.figmaProp]);
    return { out: [...acc.out, mapping], used };
  };
  return [...codeProps.reduce(step, { out: [], used: new Set<string>() }).out];
}

function lookupValue(valueMap: Readonly<Record<string, string>>, value: string): string | undefined {
  if (valueMap[value] !== undefined) return valueMap[value];
  const key = Object.keys(valueMap).find((k) => k.toLowerCase() === value.toLowerCase());
  return key === undefined ? undefined : valueMap[key];
}

/** Translates a code variant selection into the Figma selection; unmapped props and values are dropped. */
export function figmaSelectionFor(codeVariant: VariantSelection, map: readonly VariantMapping[]): VariantSelection {
  return Object.entries(codeVariant).reduce<Readonly<Record<string, string>>>((acc, [prop, value]) => {
    const m = map.find((x) => x.codeProp.toLowerCase() === prop.toLowerCase());
    const figmaValue = m === undefined ? undefined : lookupValue(m.valueMap, value);
    return m?.figmaProp === undefined || figmaValue === undefined ? acc : { ...acc, [m.figmaProp]: figmaValue };
  }, {});
}
