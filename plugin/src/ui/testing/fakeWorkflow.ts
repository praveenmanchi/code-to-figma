// Static workflow data computed with the real engines from the /fixtures indexes and the dev mock scene: iOS, Android and
// Web are the modes of the "Platform" collection, and a second web button gets a new "Web promo" mode.
// Tests only.
import { componentRef } from '../../core/mapping';
import { variantMapOf } from '../../core/match/pair';
import type { CodeComponentRef, CompareTarget, ComponentLink, ComponentMapping, FigmaComponentSpec, SpecProp } from '../../shared/spec';
import type { DiscoveredComponent, Platform, PlatformIndex } from '../../shared/types';
import { ANDROID_MODE_ID, IOS_MODE_ID, MOCK_CATALOG, PLATFORM_ID, WEB_MODE_ID } from '../dev/mockCatalog';
import { MOCK_COMPONENTS, MOCK_FILE_KEY, mockInspect } from '../dev/mockScene';
import { initialState } from '../state/reducer';
import type { AppState } from '../state/reducer';
import { modeTargetOf } from '../workflow/target';
import { FIXTURE_ANDROID, FIXTURE_IOS, FIXTURE_WEB } from './fixtureIndexes';

/** The iOS links' target. */
export const FAKE_TARGET: CompareTarget = {
  brandCollectionId: PLATFORM_ID,
  brandModeId: IOS_MODE_ID,
  brandModeName: 'iOS',
  platform: 'ios',
  scope: { dimensions: 'this-brand', colors: 'this-brand' },
};

const PROMO_FILE = 'packages/marketing/src/PromoButton.tsx';
const promoProp = (field: SpecProp['field'], raw: string, value: number): SpecProp => ({
  field, state: 'default', raw, value: { type: 'number', value, unit: 'px' }, file: PROMO_FILE, line: 8, confidence: 1,
});

/** A second button of the same website. */
const PROMO_BUTTON: DiscoveredComponent = {
  name: 'PromoButton', key: 'promobutton', platform: 'web', stack: 'react', file: PROMO_FILE, line: 6, variantHints: [], tokenRefs: [],
  spec: {
    platform: 'web', componentName: 'PromoButton', file: PROMO_FILE, variantProps: [],
    props: [promoProp('height', 'h-14', 56), promoProp('padding-x', 'px-6', 24), promoProp('radius', 'rounded-[28px]', 28)],
  },
};

const FIXTURE_WEB_WITH_PROMO: PlatformIndex = { ...FIXTURE_WEB, components: [...FIXTURE_WEB.components, PROMO_BUTTON] };

const INDEXES: Readonly<Record<Platform, PlatformIndex>> = { ios: FIXTURE_IOS, android: FIXTURE_ANDROID, web: FIXTURE_WEB_WITH_PROMO };

const FAKE_SPECS: Readonly<Record<string, FigmaComponentSpec>> = Object.fromEntries(
  MOCK_COMPONENTS.map((c) => [c.key, mockInspect(c.nodeId, modeTargetOf(FAKE_TARGET))]),
);

function refOf(platform: Platform, name: string): CodeComponentRef {
  const component = INDEXES[platform].components.find((c) => c.name === name);
  if (!component) throw new Error(`Unknown fixture component ${name}`);
  return componentRef(component);
}

function linkOf(figmaKey: string, platform: Platform, name: string, extra: Partial<ComponentLink> = {}): ComponentLink {
  const component = refOf(platform, name);
  const code = INDEXES[platform].components.find((c) => c.name === component.name && c.file === component.file);
  return { id: `${platform}:1`, sourceId: platform, component, variantMap: variantMapOf(code, FAKE_SPECS[figmaKey]), ...extra };
}

function mappingOf(id: string, name: string, figmaKey: string, confidence: number, links: readonly ComponentLink[]): ComponentMapping {
  return { id, name, figma: MOCK_COMPONENTS.find((c) => c.key === figmaKey), confidence, links, selected: true };
}

const FAKE_MAPPINGS: readonly ComponentMapping[] = [
  mappingOf('button', 'Button', 'set-button', 0.96, [
    linkOf('set-button', 'ios', 'AcmeButton'),
    linkOf('set-button', 'android', 'btn_primary'),
    linkOf('set-button', 'web', 'Button'),
    linkOf('set-button', 'web', 'PromoButton', { id: 'web:2', mode: { kind: 'new', collectionId: PLATFORM_ID, name: 'Web promo' } }),
  ]),
  mappingOf('chip', 'Chip', 'set-chip', 0.96, [linkOf('set-chip', 'ios', 'Chip'), linkOf('set-chip', 'android', 'chip'), linkOf('set-chip', 'web', 'Chip')]),
  mappingOf('textfield', 'TextField', 'set-textfield', 0.72, [
    linkOf('set-textfield', 'ios', 'TextFieldView'), linkOf('set-textfield', 'android', 'text_field'), linkOf('set-textfield', 'web', 'Input'),
  ]),
];

const BASE_STATE: AppState = {
  ...initialState,
  hydrated: true,
  init: { fileName: 'Acme DS · Brand Tokens', fileKey: MOCK_FILE_KEY, editorType: 'figma' },
  sources: initialState.sources.map((s) => ({ ...s, state: { status: 'ready', index: INDEXES[s.platform] } })),
  local: { fileName: 'Acme DS · Brand Tokens', fileKey: MOCK_FILE_KEY, componentCount: 1, componentSetCount: 3, collections: MOCK_CATALOG.collections, components: MOCK_COMPONENTS },
  mappings: FAKE_MAPPINGS,
  modeCollectionId: PLATFORM_ID,
  sourceModes: {
    ios: { kind: 'existing', collectionId: PLATFORM_ID, modeId: IOS_MODE_ID },
    android: { kind: 'existing', collectionId: PLATFORM_ID, modeId: ANDROID_MODE_ID },
    web: { kind: 'existing', collectionId: PLATFORM_ID, modeId: WEB_MODE_ID },
  },
  catalog: MOCK_CATALOG,
};

/** A complete AppState at screen `step` (code scanned, library read, mappings, modes and catalog). */
export function fakeWorkflowState(step: AppState['step'] = 4): AppState {
  return { ...BASE_STATE, step };
}
