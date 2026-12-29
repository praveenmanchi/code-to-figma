// Dev / story data: a realistic VariableCatalog. "Platform" (modes iOS, Android, Web) holds the component sizes, one mode
// per code folder; Primitives, Brand (5 brand modes) and "Brand · Android" hold the colours.
import type { CodeSyntaxPlatform, VariableCatalog, VariableInfo, VariableType, VariableValue } from '../../shared/spec';
import type { CollectionSummary } from '../../shared/types';

export const PRIMITIVES_ID = 'VariableCollectionId:1:0';
export const BRAND_ID = 'VariableCollectionId:1:1';
export const ANDROID_EXT_ID = 'VariableCollectionId:1:2';
export const PLATFORM_ID = 'VariableCollectionId:1:3';
export const IOS_MODE_ID = '3:0';
export const ANDROID_MODE_ID = '3:1';
export const WEB_MODE_ID = '3:2';
export const BRANDS = ['Acme', 'Nova', 'Peak', 'Terra', 'Zest'] as const;
export const brandModeId = (i: number): string => `1:${i}`;
const PRIM_MODE = '0:0';

const hex = (h: string): VariableValue => ({
  type: 'color', r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255, a: 1,
});
const num = (value: number): VariableValue => ({ type: 'number', value });
const alias = (id: string): VariableValue => ({ type: 'alias', id });
const allBrands = (v: VariableValue): Record<string, VariableValue> => Object.fromEntries(BRANDS.map((_, i) => [brandModeId(i), v]));

export const vid = (name: string): string => `VariableID:${name}`;

interface VarInput {
  readonly name: string;
  readonly type: VariableType;
  readonly scopes: readonly string[];
  readonly values: Record<string, VariableValue>;
  readonly codeSyntax?: Partial<Record<CodeSyntaxPlatform, string>>;
}

const variable = (collectionId: string, v: VarInput): VariableInfo => ({
  id: vid(v.name), name: v.name, collectionId, resolvedType: v.type, scopes: v.scopes, codeSyntax: v.codeSyntax ?? {}, valuesByMode: v.values,
});

const prim = (name: string, h: string): VariableInfo => variable(PRIMITIVES_ID, { name, type: 'COLOR', scopes: [], values: { [PRIM_MODE]: hex(h) } });

const PRIMITIVES: readonly VariableInfo[] = [
  prim('blue/500', '#1F5EFF'), prim('blue/600', '#0066FF'), prim('blue/700', '#1747CC'),
  prim('neutral/0', '#FFFFFF'), prim('neutral/200', '#E4E4E7'), prim('neutral/900', '#18181B'),
];

const brandPrimary: Record<string, VariableValue> = { ...allBrands(alias(vid('blue/500'))), [brandModeId(1)]: alias(vid('blue/600')) };

const BRAND_VARS: readonly VarInput[] = [
  { name: 'brand/primary', type: 'COLOR', scopes: ['FRAME_FILL', 'SHAPE_FILL'], values: brandPrimary, codeSyntax: { iOS: 'Color.brandPrimary', ANDROID: '@color/primary', WEB: 'var(--color-brand-primary)' } },
  { name: 'brand/primary-pressed', type: 'COLOR', scopes: ['FRAME_FILL', 'SHAPE_FILL'], values: allBrands(alias(vid('blue/700'))) },
  { name: 'text/on-brand', type: 'COLOR', scopes: ['TEXT_FILL'], values: allBrands(hex('#FFFFFF')), codeSyntax: { iOS: 'Color.white' } },
  { name: 'text/default', type: 'COLOR', scopes: ['TEXT_FILL'], values: allBrands(alias(vid('neutral/900'))), codeSyntax: { WEB: 'var(--color-fg)' } },
  { name: 'surface/default', type: 'COLOR', scopes: ['FRAME_FILL'], values: allBrands(alias(vid('neutral/0'))), codeSyntax: { WEB: 'var(--color-surface)' } },
  { name: 'border/default', type: 'COLOR', scopes: ['STROKE_COLOR'], values: allBrands(alias(vid('neutral/200'))) },
  { name: 'opacity/disabled', type: 'FLOAT', scopes: ['OPACITY'], values: allBrands(num(40)) },
];

const perPlatform = (ios: number, android = ios, web = ios): Record<string, VariableValue> => ({ [IOS_MODE_ID]: num(ios), [ANDROID_MODE_ID]: num(android), [WEB_MODE_ID]: num(web) });

const PLATFORM_VARS: readonly VarInput[] = [
  { name: 'button/radius', type: 'FLOAT', scopes: ['CORNER_RADIUS'], values: perPlatform(8) },
  { name: 'button/height', type: 'FLOAT', scopes: ['WIDTH_HEIGHT'], values: perPlatform(44, 48, 40) },
  { name: 'button/height-sm', type: 'FLOAT', scopes: ['WIDTH_HEIGHT'], values: perPlatform(36, 40, 32) },
  { name: 'button/height-lg', type: 'FLOAT', scopes: ['WIDTH_HEIGHT'], values: perPlatform(48, 56, 48) },
  { name: 'button/padding-x', type: 'FLOAT', scopes: ['GAP'], values: perPlatform(16), codeSyntax: { iOS: 'Spacing.md' } },
  { name: 'type/size/label', type: 'FLOAT', scopes: ['FONT_SIZE'], values: perPlatform(17, 14, 15) },
  { name: 'type/weight/strong', type: 'FLOAT', scopes: ['FONT_WEIGHT'], values: perPlatform(600) },
  { name: 'chip/radius', type: 'FLOAT', scopes: ['CORNER_RADIUS'], values: perPlatform(16, 8, 16) },
  { name: 'field/height', type: 'FLOAT', scopes: ['WIDTH_HEIGHT'], values: perPlatform(44) },
];

const BRAND_COLLECTION: CollectionSummary = {
  id: BRAND_ID, key: 'brand-key', name: 'Brand', isExtension: false, variableCount: BRAND_VARS.length,
  modes: BRANDS.map((name, i) => ({ id: brandModeId(i), name })),
};

const ANDROID_EXT: CollectionSummary = {
  id: ANDROID_EXT_ID, name: 'Brand · Android', isExtension: true, parentId: BRAND_ID, rootId: BRAND_ID, variableCount: 0, overrideCount: BRANDS.length,
  modes: BRANDS.map((name, i) => ({ id: `2:${i}`, name, parentModeId: brandModeId(i) })),
};

const PLATFORM_COLLECTION: CollectionSummary = {
  id: PLATFORM_ID, key: 'platform-key', name: 'Platform', isExtension: false, variableCount: PLATFORM_VARS.length,
  modes: [{ id: IOS_MODE_ID, name: 'iOS' }, { id: ANDROID_MODE_ID, name: 'Android' }, { id: WEB_MODE_ID, name: 'Web' }],
};

export const MOCK_CATALOG: VariableCatalog = {
  collections: [
    { id: PRIMITIVES_ID, key: 'prim-key', name: 'Primitives', isExtension: false, variableCount: PRIMITIVES.length, modes: [{ id: PRIM_MODE, name: 'Default' }] },
    BRAND_COLLECTION,
    ANDROID_EXT,
    PLATFORM_COLLECTION,
  ],
  variables: [...PRIMITIVES, ...BRAND_VARS.map((v) => variable(BRAND_ID, v)), ...PLATFORM_VARS.map((v) => variable(PLATFORM_ID, v))],
  overrides: { [ANDROID_EXT_ID]: { [vid('opacity/disabled')]: Object.fromEntries(BRANDS.map((_, i) => [`2:${i}`, num(38)])) } },
};

/** Components that bind each variable (for variables:usage). */
export const MOCK_USAGE: Readonly<Record<string, readonly string[]>> = {
  [vid('button/radius')]: ['Button', 'IconButton', 'SplitButton'],
  [vid('brand/primary')]: ['Button', 'Chip', 'Link', 'Tab'],
  [vid('button/height')]: ['Button', 'IconButton'],
  [vid('surface/default')]: ['Card', 'Chip', 'TextField'],
};
