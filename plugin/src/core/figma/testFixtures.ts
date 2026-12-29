// Test fixtures shaped like real Figma REST JSON (GET /v1/files/:key/nodes and /variables/local).
import type { FigmaComponentSummary } from '../../shared/types';
import type { LocalVariablesResponse, RestNodeJson } from './restTypes';

export const BRAND = 'VariableCollectionId:1:0';
export const EXT_IOS = 'VariableCollectionId:1:9';
export const PRIMITIVES = 'VariableCollectionId:2:0';
export const MODE_A = '1:0';
export const MODE_B = '1:1';
export const EXT_MODE_A = '9:0';
export const EXT_MODE_B = '9:1';

export const VAR_PRIMARY = 'VariableID:1:1';
export const VAR_BLUE = 'VariableID:2:1';
export const VAR_RADIUS = 'VariableID:1:2';
export const VAR_FAMILY = 'VariableID:1:3';
export const VAR_WEIGHT = 'VariableID:1:4';
export const VAR_HEIGHT = 'VariableID:1:5';

const alias = (id: string): { type: 'VARIABLE_ALIAS'; id: string } => ({ type: 'VARIABLE_ALIAS', id });

export const LOCAL_VARIABLES: LocalVariablesResponse = {
  status: 200,
  error: false,
  meta: {
    variableCollections: {
      [BRAND]: {
        id: BRAND, key: 'kb', name: 'Brand', defaultModeId: MODE_A, remote: false, hiddenFromPublishing: false,
        modes: [{ modeId: MODE_A, name: 'Acme' }, { modeId: MODE_B, name: 'Globex' }],
        variableIds: [VAR_PRIMARY, VAR_RADIUS, VAR_FAMILY, VAR_WEIGHT, VAR_HEIGHT],
      },
      [EXT_IOS]: {
        id: EXT_IOS, key: 'ke', name: 'Brand · iOS', defaultModeId: EXT_MODE_A, remote: false, isExtension: true,
        parentVariableCollectionId: BRAND, rootVariableCollectionId: BRAND,
        modes: [{ modeId: EXT_MODE_A, name: 'Acme', parentModeId: MODE_A }, { modeId: EXT_MODE_B, name: 'Globex', parentModeId: MODE_B }],
        variableIds: [VAR_PRIMARY, VAR_RADIUS, VAR_FAMILY, VAR_WEIGHT, VAR_HEIGHT],
        variableOverrides: { [VAR_RADIUS]: { [EXT_MODE_A]: 10 }, [VAR_HEIGHT]: { [EXT_MODE_A]: 'not-a-number' } },
      },
      [PRIMITIVES]: {
        id: PRIMITIVES, name: 'Primitives', modes: [{ modeId: '2:0', name: 'Value' }], variableIds: [VAR_BLUE],
      },
    },
    variables: {
      [VAR_PRIMARY]: {
        id: VAR_PRIMARY, key: 'k1', name: 'color/primary', variableCollectionId: BRAND, resolvedType: 'COLOR',
        valuesByMode: { [MODE_A]: alias(VAR_BLUE), [MODE_B]: { r: 1, g: 0, b: 0, a: 1 } },
        scopes: ['ALL_FILLS'], codeSyntax: { iOS: 'Color.brandPrimary', WEB: 'var(--color-primary)' }, remote: false,
      },
      [VAR_BLUE]: {
        id: VAR_BLUE, name: 'blue/500', variableCollectionId: PRIMITIVES, resolvedType: 'COLOR',
        valuesByMode: { '2:0': { r: 0, g: 0.4, b: 1, a: 1 } },
      },
      [VAR_RADIUS]: {
        id: VAR_RADIUS, name: 'radius/md', variableCollectionId: BRAND, resolvedType: 'FLOAT',
        valuesByMode: { [MODE_A]: 8, [MODE_B]: 12 }, scopes: ['CORNER_RADIUS'],
      },
      [VAR_FAMILY]: {
        id: VAR_FAMILY, name: 'font/family', variableCollectionId: BRAND, resolvedType: 'STRING',
        valuesByMode: { [MODE_A]: 'Inter', [MODE_B]: 'Roboto' },
      },
      [VAR_WEIGHT]: {
        id: VAR_WEIGHT, name: 'font/weight', variableCollectionId: BRAND, resolvedType: 'STRING',
        valuesByMode: { [MODE_A]: 'Semi Bold', [MODE_B]: 'Bold' },
      },
      [VAR_HEIGHT]: {
        id: VAR_HEIGHT, name: 'size/height', variableCollectionId: BRAND, resolvedType: 'FLOAT',
        valuesByMode: { [MODE_A]: 44, [MODE_B]: 48 }, remote: true,
      },
    },
  },
};

export const SUMMARY: FigmaComponentSummary = { key: 'setkey', name: 'Button', nodeId: '10:0', fileKey: 'FILE', setName: 'Button' };

function label(id: string, fills: readonly unknown[]): RestNodeJson {
  return {
    id, name: 'Label', type: 'TEXT', visible: true, characters: 'Button',
    absoluteBoundingBox: { x: 0, y: 0, width: 60, height: 20 },
    fills,
    style: { fontFamily: 'Inter', fontPostScriptName: 'Inter-SemiBold', fontWeight: 600, fontSize: 16, lineHeightPx: 20, lineHeightUnit: 'PIXELS' },
    boundVariables: { fontFamily: [alias(VAR_FAMILY)], fontWeight: [alias(VAR_WEIGHT)] },
  };
}

function variant(id: string, name: string, fill: Record<string, unknown>, extra: Record<string, unknown> = {}): RestNodeJson {
  return {
    id, name, type: 'COMPONENT',
    absoluteBoundingBox: { x: 0, y: 0, width: 120, height: 44 },
    cornerRadius: 8,
    layoutMode: 'HORIZONTAL', paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, itemSpacing: 8,
    fills: [fill],
    strokes: [],
    strokeWeight: 1,
    boundVariables: { rectangleCornerRadii: { RECTANGLE_TOP_LEFT_CORNER_RADIUS: alias(VAR_RADIUS) }, size: { y: alias(VAR_HEIGHT) } },
    children: [
      { id: `${id}-icon`, name: 'Icon', type: 'INSTANCE', visible: false, children: [] },
      { id: `${id}-wrap`, name: 'Content', type: 'FRAME', children: [label(`${id}-label`, [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 1 } }])] },
    ],
    ...extra,
  };
}

export const BUTTON_SET: RestNodeJson = {
  id: '10:0',
  name: 'Button',
  type: 'COMPONENT_SET',
  componentPropertyDefinitions: {
    Style: { type: 'VARIANT', defaultValue: 'Primary', variantOptions: ['Primary', 'Secondary'] },
    State: { type: 'VARIANT', defaultValue: 'Default', variantOptions: ['Default', 'Hover', 'Pressed', 'Disabled', 'Loading'] },
    'Has icon#12:0': { type: 'BOOLEAN', defaultValue: false },
    'Label#12:1': { type: 'TEXT', defaultValue: 'Button' },
  },
  children: [
    variant('10:1', 'Style=Primary, State=Default', { type: 'SOLID', color: { r: 0, g: 0, b: 0, a: 1 }, boundVariables: { color: alias(VAR_PRIMARY) } }),
    variant('10:2', 'Style=Primary, State=Pressed', { type: 'SOLID', opacity: 0.5, color: { r: 0, g: 0, b: 0, a: 1 }, boundVariables: { color: alias(VAR_PRIMARY) } }),
    variant('10:3', 'Style=Secondary, State=Loading', { type: 'SOLID', color: { r: 0.9, g: 0.9, b: 0.9, a: 1 } }, {
      strokes: [{ type: 'SOLID', color: { r: 0.2, g: 0.2, b: 0.2, a: 1 } }], strokeWeight: 2, opacity: 0.8,
    }),
    { id: '10:9', name: 'Stray frame', type: 'FRAME', children: [] },
  ],
};
