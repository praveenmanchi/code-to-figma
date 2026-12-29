// Shared test fixtures for recommend/ and changeset/ (a small Brand library with an iOS extension).
// Opacity variables hold Figma's 0–100 scale; code values are 0–1.
import type {
  CompareTarget,
  FigmaSpecProp,
  PropertyDiff,
  SpecProp,
  SpecValue,
  VariableCatalog,
  VariableInfo,
  VariableValue,
} from '../../shared/spec';

export const rgb = (r: number, g: number, b: number, a = 1): { type: 'color'; r: number; g: number; b: number; a: number } => ({ type: 'color', r, g, b, a });
export const num = (value: number): VariableValue => ({ type: 'number', value });
export const px = (value: number): SpecValue => ({ type: 'number', value, unit: 'px' });

export const variable = (id: string, name: string, collectionId: string, extra: Partial<VariableInfo> = {}): VariableInfo => ({
  id, name, collectionId, resolvedType: 'FLOAT', scopes: [], codeSyntax: {}, valuesByMode: {}, ...extra,
});

const both = (value: VariableValue): Record<string, VariableValue> => ({ acme: value, nova: value });

export const BLUE = rgb(0.1, 0.4, 1);
export const WHITE = rgb(1, 1, 1);

export const catalog: VariableCatalog = {
  collections: [
    { id: 'prim', name: 'Primitives', modes: [{ id: 'p0', name: 'Default' }], variableCount: 3, isExtension: false },
    { id: 'brand', name: 'Brand', modes: [{ id: 'acme', name: 'Acme' }, { id: 'nova', name: 'Nova' }], variableCount: 7, isExtension: false },
    {
      id: 'ios', name: 'Brand · iOS', isExtension: true, parentId: 'brand', variableCount: 0,
      modes: [{ id: 'ios-acme', name: 'Acme', parentModeId: 'acme' }, { id: 'ios-nova', name: 'Nova', parentModeId: 'nova' }],
    },
    { id: 'lib', name: 'Library', modes: [{ id: 'l0', name: 'Default' }], variableCount: 1, isExtension: false, remote: true },
  ],
  variables: [
    variable('blue-500', 'blue/500', 'prim', { resolvedType: 'COLOR', valuesByMode: { p0: BLUE } }),
    variable('radius-12', 'radius/12', 'prim', { valuesByMode: { p0: num(12) } }),
    variable('opacity-40', 'opacity/40', 'prim', { valuesByMode: { p0: num(40) } }),
    variable('v-primary', 'brand/primary', 'brand', {
      resolvedType: 'COLOR', scopes: ['FRAME_FILL', 'SHAPE_FILL'], codeSyntax: { iOS: 'Color.brandPrimary' },
      valuesByMode: both({ type: 'alias', id: 'blue-500' }),
    }),
    variable('v-label', 'text/on-primary', 'brand', { resolvedType: 'COLOR', scopes: ['TEXT_FILL'], valuesByMode: both(WHITE) }),
    variable('v-radius', 'button/radius', 'brand', { scopes: ['CORNER_RADIUS'], valuesByMode: both(num(8)) }),
    variable('v-radius-md', 'radius/md', 'brand', { scopes: ['CORNER_RADIUS'], valuesByMode: both(num(12)) }),
    variable('v-height', 'button/height', 'brand', { scopes: ['WIDTH_HEIGHT'], valuesByMode: both(num(44)) }),
    variable('v-size-52', 'size/52', 'brand', { scopes: ['WIDTH_HEIGHT'], valuesByMode: both(num(52)) }),
    variable('v-disabled', 'opacity/disabled', 'brand', { scopes: ['OPACITY'], valuesByMode: both(num(50)) }),
    variable('remote-gap', 'gap/remote', 'lib', { scopes: ['GAP'], valuesByMode: { l0: num(6) }, remote: true }),
  ],
  overrides: { ios: { 'v-height': { 'ios-acme': num(48) } } },
};

export const iosTarget: CompareTarget = {
  brandCollectionId: 'brand',
  brandModeId: 'acme',
  brandModeName: 'Acme',
  platform: 'ios',
  extensionCollectionId: 'ios',
  scope: { dimensions: 'all-brands', colors: 'this-brand' },
};

export const webTarget: CompareTarget = { ...iosTarget, platform: 'web', extensionCollectionId: undefined };
export const newExtTarget: CompareTarget = { ...iosTarget, platform: 'android', extensionCollectionId: undefined, createExtensionName: 'Brand · Android' };

export function codeProp(field: SpecProp['field'], value: SpecValue | undefined, tokenRef?: string, state: SpecProp['state'] = 'default'): SpecProp {
  return { field, state, raw: tokenRef ?? 'literal', tokenRef, value, file: 'Button.swift', line: 12, confidence: 1 };
}

export function figmaProp(field: FigmaSpecProp['field'], value: SpecValue | undefined, variableId?: string, nodeId = '1:2'): FigmaSpecProp {
  const v = variableId ? catalog.variables.find((x) => x.id === variableId) : undefined;
  const ref = v ? { id: v.id, name: v.name, collectionId: v.collectionId } : variableId ? { id: variableId, name: variableId, collectionId: 'brand' } : undefined;
  return { field, state: 'default', value, variable: ref, nodePath: 'Button', nodeId };
}

export function diff(partial: Partial<PropertyDiff> & Pick<PropertyDiff, 'field' | 'status'>): PropertyDiff {
  const state = partial.state ?? 'default';
  return { id: `${partial.field}|${state}|`, state, label: partial.field, ...partial };
}
