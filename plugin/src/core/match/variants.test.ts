import { describe, expect, it } from 'vitest';
import type { DiscoveredComponent } from '../../shared/types';
import type { ComponentSpec, VariantProp } from '../../shared/spec';
import { codeVariantProps, figmaSelectionFor, mapVariants } from './variants';
import { booleanStateValue, canonicalValue, figmaGroupsFor, propGroup } from './synonyms';

function component(over: Partial<DiscoveredComponent> = {}): DiscoveredComponent {
  return {
    name: 'Button', key: 'button', platform: 'ios', stack: 'swiftui', file: 'Button.swift', line: 1,
    variantHints: [], tokenRefs: [], ...over,
  };
}

const figmaProps: VariantProp[] = [
  { name: 'Hierarchy', values: ['Primary', 'Secondary', 'Tertiary'] },
  { name: 'Size', values: ['Small', 'Medium', 'Large'] },
  { name: 'State', values: ['Default', 'Pressed', 'Disabled'] },
];

describe('codeVariantProps', () => {
  it('prefers spec variant props and returns copies', () => {
    const spec: ComponentSpec = {
      platform: 'ios', componentName: 'Button', file: 'f', props: [],
      variantProps: [{ name: 'style', values: ['primary'] }],
    };
    const c = component({ spec, variantHints: ['size=sm'] });
    const out = codeVariantProps(c);
    expect(out).toEqual([{ name: 'style', values: ['primary'] }]);
    expect(out[0]).not.toBe(spec.variantProps[0]);
  });

  it('parses k=v hints, de-duplicates values and reads android state_ hints', () => {
    const c = component({
      variantHints: ['style=primary', 'style=secondary', 'style=primary', 'size = sm', 'state_pressed', 'state_disabled', 'loose', '=x', 'y='],
    });
    expect(codeVariantProps(c)).toEqual([
      { name: 'style', values: ['primary', 'secondary'] },
      { name: 'size', values: ['sm'] },
      { name: 'state', values: ['pressed', 'disabled'] },
    ]);
  });

  it('falls back to hints when spec has no variant props', () => {
    const spec: ComponentSpec = { platform: 'web', componentName: 'B', file: 'f', props: [], variantProps: [] };
    expect(codeVariantProps(component({ spec, variantHints: ['size=lg'] }))).toEqual([{ name: 'size', values: ['lg'] }]);
  });
});

describe('mapVariants', () => {
  it('maps style and size synonyms with value synonyms', () => {
    const out = mapVariants(
      [{ name: 'style', values: ['filled', 'outline', 'ghost'] }, { name: 'size', values: ['sm', 'md', 'lg'] }],
      figmaProps, [],
    );
    expect(out[0]).toEqual({
      codeProp: 'style', codeValues: ['filled', 'outline', 'ghost'], figmaProp: 'Hierarchy',
      valueMap: { filled: 'Primary', outline: 'Secondary', ghost: 'Tertiary' }, status: 'mapped',
    });
    expect(out[1].figmaProp).toBe('Size');
    expect(out[1].valueMap).toEqual({ sm: 'Small', md: 'Medium', lg: 'Large' });
    expect(out[1].status).toBe('mapped');
  });

  it('is partial when only some values match and missing when none match', () => {
    const [partial] = mapVariants([{ name: 'variant', values: ['primary', 'destructive'] }], figmaProps, []);
    expect(partial.status).toBe('partial');
    expect(partial.valueMap).toEqual({ primary: 'Primary' });
    const [none] = mapVariants([{ name: 'size', values: ['huge'] }], figmaProps, []);
    expect(none).toMatchObject({ figmaProp: 'Size', status: 'missing', valueMap: {} });
  });

  it('maps exact prop names case-insensitively first', () => {
    const [m] = mapVariants([{ name: 'state', values: ['pressed', 'DISABLED'] }], figmaProps, []);
    expect(m).toMatchObject({ figmaProp: 'State', status: 'mapped', valueMap: { pressed: 'Pressed', DISABLED: 'Disabled' } });
  });

  it('maps isEnabled booleans onto the State prop with Disabled', () => {
    const [m] = mapVariants([{ name: 'isEnabled', values: [] }], figmaProps, []);
    expect(m).toMatchObject({
      figmaProp: 'State', codeValues: ['true', 'false'], valueMap: { true: 'Default', false: 'Disabled' }, status: 'mapped',
    });
    const [d] = mapVariants([{ name: 'disabled', values: ['true', 'false'] }], figmaProps, []);
    expect(d.valueMap).toEqual({ true: 'Disabled', false: 'Default' });
  });

  it('does not map enabled onto a State prop without Disabled', () => {
    const [m] = mapVariants([{ name: 'enabled', values: ['true'] }], [{ name: 'State', values: ['Default', 'Hover'] }], []);
    expect(m.status).toBe('missing');
    expect(m.figmaProp).toBeUndefined();
  });

  it('maps icon props to a Figma icon variant prop, or partially to an "other" prop', () => {
    const [v] = mapVariants([{ name: 'hasIcon', values: ['true', 'false'] }], [{ name: 'Icon', values: ['True', 'False'] }], []);
    expect(v).toMatchObject({ figmaProp: 'Icon', status: 'mapped' });
    const [o] = mapVariants([{ name: 'leadingIcon', values: ['true'] }], figmaProps, ['Label', 'Has icon']);
    expect(o).toEqual({ codeProp: 'leadingIcon', codeValues: ['true'], figmaProp: 'Has icon', valueMap: {}, status: 'partial' });
    const [none] = mapVariants([{ name: 'icon', values: ['true'] }], figmaProps, ['Label']);
    expect(none.status).toBe('missing');
  });

  it('does not map two code props onto the same Figma prop', () => {
    const out = mapVariants(
      [{ name: 'style', values: ['primary'] }, { name: 'kind', values: ['primary'] }],
      figmaProps, [],
    );
    expect(out[0].figmaProp).toBe('Hierarchy');
    expect(out[1].status).toBe('missing');
  });

  it('returns missing for unknown prop names', () => {
    expect(mapVariants([{ name: 'shape', values: ['round'] }], figmaProps, [])[0].status).toBe('missing');
    expect(mapVariants([], figmaProps, [])).toEqual([]);
  });
});

describe('figmaSelectionFor', () => {
  const map = mapVariants(
    [{ name: 'style', values: ['primary'] }, { name: 'size', values: ['md'] }, { name: 'shape', values: ['round'] }],
    figmaProps, [],
  );
  it('translates props and values, dropping unmapped ones', () => {
    expect(figmaSelectionFor({ style: 'primary', Size: 'MD', shape: 'round', size2: 'x' }, map)).toEqual({ Hierarchy: 'Primary', Size: 'Medium' });
    expect(figmaSelectionFor({ style: 'unknown' }, map)).toEqual({});
    expect(figmaSelectionFor({}, map)).toEqual({});
  });
});

describe('synonyms', () => {
  it('groups names and canonicalises values', () => {
    expect(propGroup('Leading Icon')).toBe('icon');
    expect(propGroup('emphasis')).toBe('style');
    expect(propGroup('color')).toBeUndefined();
    expect(figmaGroupsFor('size')).toEqual(['size']);
    expect(figmaGroupsFor('enabled')).toEqual(['state', 'enabled']);
    expect(canonicalValue('Regular')).toBe('medium');
    expect(canonicalValue('X-Large')).toBe('xl');
    expect(canonicalValue('Jumbo Size')).toBe('jumbosize');
    expect(canonicalValue('xl')).toBe('xl');
  });
  it('booleanStateValue ignores non-boolean values', () => {
    expect(booleanStateValue('enabled', 'maybe', ['Disabled'])).toBeUndefined();
    expect(booleanStateValue('enabled', 'true', ['Disabled'])).toBeUndefined();
  });
});
