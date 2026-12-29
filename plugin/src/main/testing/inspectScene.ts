// Plugin-API-shaped scene + variables used by the inspect tests.
import { fakeCollection } from './fakeFigma';
import type { FakeCollection } from './fakeFigma';
import { MIXED } from './fakeInspect';
import type { FakeInspectOptions, FakeSceneNode } from './fakeInspect';

export const BRAND_ID = 'VariableCollectionId:B';
export const EXT_ID = 'VariableCollectionId:EXT';
export const LIB_ID = 'VariableCollectionId:LIB';
export const MODE_A = 'B:0';
export const MODE_B = 'B:1';
export const VAR_PRIMARY = 'VariableID:P';
export const VAR_RADIUS = 'VariableID:R';
export const VAR_FAMILY = 'VariableID:F';
export const VAR_REMOTE = 'VariableID:LIB/H';

const alias = (id: string): { type: 'VARIABLE_ALIAS'; id: string } => ({ type: 'VARIABLE_ALIAS', id });

function label(id: string): FakeSceneNode {
  return {
    id, type: 'TEXT', name: 'Label', visible: true,
    fontName: { family: 'Inter', style: 'Semi Bold' }, fontSize: 16, fontWeight: 600, lineHeight: { unit: 'PERCENT', value: 125 },
    fills: [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 }, opacity: 1, visible: true }],
    strokes: [],
    boundVariables: { fontFamily: [alias(VAR_FAMILY)] },
  };
}

function variant(id: string, style: string, state: string): FakeSceneNode {
  return {
    id, type: 'COMPONENT', name: `Style=${style}, State=${state}`, key: `key-${id}`,
    variantProperties: { Style: style, State: state },
    width: 120, height: 44, minHeight: null, cornerRadius: MIXED, topLeftRadius: 8,
    layoutMode: 'HORIZONTAL', paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, itemSpacing: 8, opacity: 1,
    fills: [{ type: 'SOLID', color: { r: 0, g: 0, b: 0 }, opacity: 1, visible: true, boundVariables: { color: alias(VAR_PRIMARY) } }],
    strokes: [], strokeWeight: 1,
    boundVariables: { topLeftRadius: alias(VAR_RADIUS), height: alias(VAR_REMOTE) },
    children: [label(`${id}-label`)],
  };
}

export function buttonScene(): { set: FakeSceneNode; standalone: FakeSceneNode; frame: FakeSceneNode } {
  const primary = variant('10:1', 'Primary', 'Default');
  const set: FakeSceneNode = {
    id: '10:0', type: 'COMPONENT_SET', name: 'Button', key: 'set-key', description: 'Primary action',
    componentPropertyDefinitions: {
      Style: { type: 'VARIANT', defaultValue: 'Primary', variantOptions: ['Primary', 'Secondary'] },
      State: { type: 'VARIANT', defaultValue: 'Default', variantOptions: ['Default', 'Pressed'] },
      'Has icon#3:0': { type: 'BOOLEAN', defaultValue: false },
    },
    defaultVariant: primary,
    children: [primary, variant('10:2', 'Primary', 'Pressed'), variant('10:3', 'Secondary', 'Default')],
  };
  const standalone: FakeSceneNode = {
    id: '20:0', type: 'COMPONENT', name: 'Badge', key: '', width: 40, height: 20, fills: MIXED, strokes: [], boundVariables: {},
    componentPropertyDefinitions: { 'Text#4:0': { type: 'TEXT', defaultValue: 'New' } },
    children: [],
  };
  const frame: FakeSceneNode = { id: '30:0', type: 'FRAME', name: 'Screen', children: [] };
  return { set, standalone, frame };
}

export function variablesSetup(): { collections: FakeCollection[]; opts: FakeInspectOptions } {
  const brand = fakeCollection({ id: BRAND_ID, name: 'Brand', modes: [{ modeId: MODE_A, name: 'Acme' }, { modeId: MODE_B, name: 'Globex' }], variableIds: [VAR_PRIMARY, VAR_RADIUS, VAR_FAMILY] });
  const ext = fakeCollection({ id: EXT_ID, name: 'Brand · iOS', parent: brand, variableOverrides: { [VAR_RADIUS]: { [`${EXT_ID}-m0`]: 10 } } });
  const v = (id: string, name: string, resolvedType: string, valuesByMode: Record<string, unknown>): Record<string, unknown> => ({
    id, name, key: `k-${id}`, variableCollectionId: BRAND_ID, resolvedType, valuesByMode, scopes: ['ALL_SCOPES'], codeSyntax: { iOS: name }, remote: false,
  });
  return {
    collections: [brand, ext],
    opts: {
      localVariables: [
        v(VAR_PRIMARY, 'color/primary', 'COLOR', { [MODE_A]: { r: 0, g: 0.4, b: 1, a: 1 }, [MODE_B]: { r: 1, g: 0, b: 0, a: 1 } }),
        v(VAR_RADIUS, 'radius/md', 'FLOAT', { [MODE_A]: 8, [MODE_B]: 12 }),
        v(VAR_FAMILY, 'font/family', 'STRING', { [MODE_A]: 'Inter', [MODE_B]: 'Roboto' }),
        { id: 'VariableID:E', name: 'ease', variableCollectionId: BRAND_ID, resolvedType: 'EASING', valuesByMode: {} },
      ],
      remoteVariables: [{ id: VAR_REMOTE, name: 'size/height', variableCollectionId: LIB_ID, resolvedType: 'FLOAT', valuesByMode: { 'L:0': 48 }, scopes: [], codeSyntax: {} }],
      extraCollections: [{ id: LIB_ID, key: 'lib', name: 'Library', modes: [{ modeId: 'L:0', name: 'Default' }], variableIds: [VAR_REMOTE], isExtension: false, remote: false }],
    },
  };
}
