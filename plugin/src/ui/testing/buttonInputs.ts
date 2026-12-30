// The sample Button with other code than the samples have (tests only).
import type { SpecProp } from '../../shared/spec';
import type { ColumnInput, ViewInput } from '../workflow/variables/rows';

const WEB = 2;

const withWeb = (input: ViewInput, change: (web: ColumnInput) => ColumnInput): ViewInput => ({ ...input, columns: [change(input.columns[WEB])] });

/** Only web code, without the "primary" style that is the default in Figma. */
export const withoutPrimary = (input: ViewInput): ViewInput => withWeb(input, (web) => {
  const spec = web.component!.spec!;
  const variantProps = spec.variantProps.map((p) => (p.name === 'style' ? { name: 'style', values: ['secondary', 'ghost'], defaultValue: 'secondary' } : p));
  return { ...web, component: { ...web.component!, spec: { ...spec, variantProps, props: spec.props.filter((p) => p.variant?.style !== 'primary') } } };
});

/** Only web code, where the secondary style needs another radius: Figma has one variable for both. */
export const withOwnRadius = (input: ViewInput): ViewInput => withWeb(input, (web) => {
  const spec = web.component!.spec!;
  const radius: SpecProp = { field: 'radius', state: 'default', raw: '12px', value: { type: 'number', value: 12, unit: 'px' }, file: 'Button.tsx', line: 1, confidence: 1, variant: { style: 'secondary' } };
  return { ...web, component: { ...web.component!, spec: { ...spec, props: [...spec.props, radius] } } };
});

/** Only the iOS and Android code: neither has a secondary or a small button. */
export const nativeOnly = (input: ViewInput): ViewInput => ({ ...input, columns: input.columns.slice(0, WEB) });
