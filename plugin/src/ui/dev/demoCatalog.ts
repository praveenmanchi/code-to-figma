// Dev-only sample library: Primitives plus a "Platform" collection with one mode per code folder.
import type { VariableCatalog, VariableInfo, VariableType, VariableValue } from '../../shared/spec';
import type { CollectionSummary } from '../../shared/types';

const PRIMITIVES_ID = 'VariableCollectionId:5:0';
const PLATFORM_ID = 'VariableCollectionId:5:1';
const BASE_MODE = '50:0';
const MODES = [{ id: '51:0', name: 'iOS' }, { id: '51:1', name: 'Android' }, { id: '51:2', name: 'Web' }, { id: '51:3', name: 'Shop' }] as const;

export const demoId = (name: string): string => `VariableID:demo:${name}`;

const COLORS: Readonly<Record<string, string>> = {
  'blue/500': '#0066FF', 'blue/550': '#1A73E8', 'blue/600': '#1F5EFF', 'blue/700': '#1A4FD9', 'blue/800': '#0052CC',
  'orange/600': '#D9480F', 'orange/700': '#B23A0C', 'green/600': '#16803C', 'gray/100': '#F3F3F3', 'gray/300': '#D4D4D4', 'gray/900': '#171717', white: '#FFFFFF',
};
const SIZES: Readonly<Record<string, readonly [number, string]>> = {
  'size/32': [32, 'WIDTH_HEIGHT'], 'size/36': [36, 'WIDTH_HEIGHT'], 'size/40': [40, 'WIDTH_HEIGHT'], 'size/44': [44, 'WIDTH_HEIGHT'], 'size/48': [48, 'WIDTH_HEIGHT'], 'size/56': [56, 'WIDTH_HEIGHT'],
  'radius/xs': [4, 'CORNER_RADIUS'], 'radius/sm': [8, 'CORNER_RADIUS'], 'radius/md': [12, 'CORNER_RADIUS'], 'radius/lg': [16, 'CORNER_RADIUS'], 'radius/full': [999, 'CORNER_RADIUS'],
  'space/2': [8, 'GAP'], 'space/3': [12, 'GAP'], 'space/4': [16, 'GAP'], 'space/5': [20, 'GAP'],
  'text/sm': [14, 'FONT_SIZE'], 'text/md': [16, 'FONT_SIZE'], 'text/lg': [17, 'FONT_SIZE'],
};

const channel = (hex: string, at: number): number => parseInt(hex.slice(at, at + 2), 16) / 255;
export const demoColor = (hex: string) => ({ r: channel(hex, 1), g: channel(hex, 3), b: channel(hex, 5), a: 1 });

const variable = (collectionId: string, name: string, resolvedType: VariableType, scopes: readonly string[], valuesByMode: Record<string, VariableValue>): VariableInfo => ({
  id: demoId(name), name, collectionId, resolvedType, scopes, codeSyntax: {}, valuesByMode,
});

const PRIMITIVES = [
  ...Object.entries(COLORS).map(([name, hex]) => variable(PRIMITIVES_ID, name, 'COLOR', [], { [BASE_MODE]: { type: 'color', ...demoColor(hex) } })),
  ...Object.entries(SIZES).map(([name, [value, scope]]) => variable(PRIMITIVES_ID, name, 'FLOAT', [scope], { [BASE_MODE]: { type: 'number', value } })),
];

/** iOS, Android, Web, Shop. */
type PerMode = readonly [string, string, string, string];
const all = (name: string): PerMode => [name, name, name, name];

const BOUND: readonly (readonly [string, VariableType, string, PerMode])[] = [
  ['button/background', 'COLOR', 'FRAME_FILL', ['blue/600', 'blue/500', 'blue/500', 'blue/500']],
  ['button/label', 'COLOR', 'TEXT_FILL', all('white')],
  ['button/radius', 'FLOAT', 'CORNER_RADIUS', ['radius/md', 'radius/sm', 'radius/sm', 'radius/sm']],
  ['button/height', 'FLOAT', 'WIDTH_HEIGHT', ['size/48', 'size/44', 'size/40', 'size/40']],
  ['button/padding-x', 'FLOAT', 'GAP', all('space/4')],
  ['button/font-size', 'FLOAT', 'FONT_SIZE', ['text/lg', 'text/sm', 'text/sm', 'text/sm']],
  ['chip/radius', 'FLOAT', 'CORNER_RADIUS', all('radius/lg')],
  ['chip/height', 'FLOAT', 'WIDTH_HEIGHT', all('size/32')],
  ['field/height', 'FLOAT', 'WIDTH_HEIGHT', all('size/44')],
  ['field/radius', 'FLOAT', 'CORNER_RADIUS', all('radius/sm')],
];

const PLATFORM = BOUND.map(([name, type, scope, targets]) =>
  variable(PLATFORM_ID, name, type, [scope], Object.fromEntries(MODES.map((m, i) => [m.id, { type: 'alias', id: demoId(targets[i]) } as const]))));

const COLLECTIONS: readonly CollectionSummary[] = [
  { id: PRIMITIVES_ID, key: 'demo-primitives', name: 'Primitives', isExtension: false, variableCount: PRIMITIVES.length, modes: [{ id: BASE_MODE, name: 'Value' }] },
  { id: PLATFORM_ID, key: 'demo-platform', name: 'Platform', isExtension: false, variableCount: PLATFORM.length, modes: [...MODES] },
];

export const DEMO_CATALOG: VariableCatalog = { collections: COLLECTIONS, variables: [...PRIMITIVES, ...PLATFORM], overrides: {} };
