import { describe, expect, it } from 'vitest';
import { MOCK_CATALOG } from '../dev/mockCatalog';
import { MOCK_COMPONENTS } from '../dev/mockScene';
import { initialState, reducer } from '../state/reducer';
import type { AppState } from '../state/reducer';
import { FIXTURE_ANDROID, FIXTURE_IOS } from '../testing/fixtureIndexes';
import {
  codeComponent, codeLabel, fallbackCollections, figmaPaneLabel, fileBaseName, knownFigmaComponents, mappingContext, pairsFor, sourceById, stacksLabel, uncoveredComponents,
} from './selectors';

const collections = MOCK_CATALOG.collections;
const brand = collections.find((c) => c.name === 'Brand')!;
const mode = (i: number) => ({ kind: 'existing' as const, collectionId: brand.id, modeId: brand.modes[i].id });
const local = { fileName: 'F', componentCount: 1, componentSetCount: 3, collections, components: MOCK_COMPONENTS };
const base: AppState = [
  { type: 'source' as const, id: 'ios', state: { status: 'ready' as const, index: FIXTURE_IOS } },
  { type: 'source' as const, id: 'android', state: { status: 'ready' as const, index: FIXTURE_ANDROID } },
  { type: 'local' as const, summary: local },
  { type: 'mode-collection' as const, collectionId: brand.id, sourceModes: { ios: mode(0), android: mode(1) } },
].reduce(reducer, initialState);
const state = reducer(base, { type: 'mapping-select', ids: ['button'], selected: true });

describe('library selectors', () => {
  it('lists Figma components by connection mode', () => {
    expect(knownFigmaComponents(state)).toHaveLength(4);
    const lib = { key: 'L', url: '', name: 'Lib', role: 'components' as const, components: [MOCK_COMPONENTS[0], MOCK_COMPONENTS[0]] };
    expect(knownFigmaComponents({ ...state, connection: 'rest', libraries: [lib] })).toHaveLength(1);
    expect(knownFigmaComponents({ ...state, local: undefined })).toEqual([]);
  });

  it('falls back to local or variables-file collections', () => {
    expect(fallbackCollections(state).length).toBe(4);
    const file = { key: 'V', url: '', name: 'V', role: 'variables' as const, collections };
    expect(fallbackCollections({ ...state, connection: 'rest', libraries: [file], variablesFileKey: undefined })).toHaveLength(4);
    expect(fallbackCollections({ ...state, connection: 'rest', libraries: [] })).toEqual([]);
    expect(fallbackCollections({ ...state, local: undefined })).toEqual([]);
  });
});

describe('pairs and code components', () => {
  const pairs = pairsFor(state, collections);
  it('derives a pair per platform, each in its own mode', () => {
    expect(pairs.map((p) => [p.id, p.figma.name, p.target.brandModeName])).toEqual([['button/ios:1', 'Button', 'Acme'], ['button/android:1', 'Button', 'Nova']]);
    expect(pairsFor(base, collections)).toEqual([]);
    expect(mappingContext(state, collections).sources.map((s) => s.index !== undefined)).toEqual([true, true, false]);
  });
  it('finds the scanned component of a pair', () => {
    expect(codeComponent(state, pairs[0])?.name).toBe('AcmeButton');
    expect(codeComponent(state, { ...pairs[0], sourceId: 'web' })).toBeUndefined();
    expect(sourceById(state, 'nope')).toBeUndefined();
  });
  it('lists the components no pair covers', () => {
    const rest = uncoveredComponents(state, pairs);
    expect(rest).toHaveLength(FIXTURE_IOS.components.length + FIXTURE_ANDROID.components.length - 2);
    expect(rest.some((u) => u.component.name === 'AcmeButton')).toBe(false);
  });
});

describe('labels', () => {
  it('labels stacks and components', () => {
    expect(stacksLabel(['react', 'tailwind', 'css-modules'])).toBe('React + Tailwind + CSS Modules');
    expect(codeLabel(FIXTURE_IOS.components[0], { label: 'iOS' })).toBe('iOS · SwiftUI');
    expect(codeLabel(undefined, { label: 'Marketing site' })).toBe('Marketing site');
  });

  it('takes the file basename for any separator', () => {
    expect(fileBaseName('Sources/Components/Button.swift')).toBe('Button.swift');
    expect(fileBaseName('res\\layout\\btn.xml')).toBe('btn.xml');
    expect(fileBaseName('Button.tsx')).toBe('Button.tsx');
    expect(fileBaseName('dir/')).toBe('dir');
  });

  it('names the Figma component with its mode and collection', () => {
    const figma = { key: 'k', name: 'Variant=Primary', setName: 'Button', nodeId: '1:1', fileKey: 'f' };
    const [ios] = pairsFor(state, collections);
    expect(figmaPaneLabel(figma, ios.target, collections)).toBe('Button · Acme · Brand');
    expect(figmaPaneLabel({ ...figma, setName: undefined }, ios.target, collections)).toBe('Variant=Primary · Acme · Brand');
  });
});
