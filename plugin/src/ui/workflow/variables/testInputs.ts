// The sample Button with code that names, sizes or shares things differently (tests only).
import type { SpecField, SpecProp, SpecState, SpecValue, VariantProp, VariantSelection } from '../../../shared/spec';
import { compareAll, coverageOf } from './coverage';
import { matchVariant } from './match';
import type { Edits } from './pending';
import { buildView } from './rows';
import type { ColumnInput, ViewInput } from './rows';
import { variantName, variantOptions } from './variants';

export const WEB = 2;
export const SHOP = 3;

export const flow = (from: ViewInput) => {
  const idOf = (name: string): string => variantOptions(from.columns[0].spec).find((v) => variantName(v) === name)!.id;
  const show = (name: string, edits: Edits = {}) => buildView({ ...from, edits, variantId: idOf(name) })!;
  const coverage = (name: string, edits: Edits = {}) => { const v = show(name, edits); return coverageOf(compareAll({ ...from, edits }), v.variant, v.variants); };
  const match = (name: string, edits: Edits = {}): Edits => matchVariant({ ...from, edits }, idOf(name));
  return { idOf, show, coverage, match };
};

export const px = (value: number): SpecValue => ({ type: 'number', value, unit: 'px' });
export const codeProp = (field: SpecField, value: SpecValue, variant?: VariantSelection, state: SpecState = 'default'): SpecProp =>
  ({ field, state, raw: 'raw', value, file: 'Button.tsx', line: 1, confidence: 1, ...(variant ? { variant } : {}) });

/** A folder with other variants or values in its code. */
export function withCode(column: ColumnInput, variantProps: readonly VariantProp[], props?: readonly SpecProp[]): ColumnInput {
  const component = column.component!;
  const spec = component.spec!;
  return { ...column, pair: { ...column.pair, variantMap: [] }, component: { ...component, variantHints: [], spec: { ...spec, variantProps: [...variantProps], props: [...(props ?? spec.props)] } } };
}

/** Only web code, with other names for the values of its variants. */
export function renamed(input: ViewInput, names: Readonly<Record<string, string>>): ViewInput {
  const web = input.columns[WEB];
  const { variantProps, props } = web.component!.spec!;
  const now = (v: string): string => names[v] ?? v;
  return {
    ...input,
    columns: [withCode(
      web,
      variantProps.map((p) => ({ ...p, values: p.values.map(now), ...(p.defaultValue ? { defaultValue: now(p.defaultValue) } : {}) })),
      props.map((p) => (p.variant ? { ...p, variant: Object.fromEntries(Object.entries(p.variant).map(([k, v]) => [k, now(v)])) } : p)),
    )],
  };
}

/** Only web code. Its two paddings use one Figma variable, but need 24 and 12. */
export function sharedPadding(input: ViewInput): ViewInput {
  const web = input.columns[WEB];
  const { variantProps, props } = web.component!.spec!;
  const vertical = web.spec.props.filter((p) => p.field === 'padding-x').map((p) => ({ ...p, field: 'padding-y' as const, variable: web.spec.props.find((x) => x.field === 'padding-x')!.variable }));
  const column = { ...web, spec: { ...web.spec, props: [...web.spec.props, ...vertical] } };
  return { ...input, columns: [withCode(column, variantProps, [...props.filter((p) => !p.field.startsWith('padding')), codeProp('padding-x', px(24)), codeProp('padding-y', px(12))])] };
}
