import { describe, expect, it } from 'vitest';
import { newLink, newMapping } from '../../core/mapping';
import { BRAND, comp, fig, frozen, indexOf, PLATFORMS_COLLECTION } from '../../core/mapping/testUtils';
import type { ModeChoice } from '../../shared/spec';
import type { DiscoveredComponent, Platform } from '../../shared/types';
import { initialState, isRemovableSource, libraryLoaded, mappingSources, modeCollectionOf, readyIndexes, reducer } from './reducer';
import type { Action, AppState } from './reducer';

const run = (state: AppState, ...actions: Action[]): AppState => actions.reduce((s, a) => frozen(reducer(s, a)), frozen(state));
const scan = (id: string, platform: Platform, components: DiscoveredComponent[]): Action => ({ type: 'source', id, state: { status: 'ready', index: indexOf(platform, components) } });
const at = (modeId: string, collectionId = 'plat'): ModeChoice => ({ kind: 'existing', collectionId, modeId });
const fresh = (name: string): ModeChoice => ({ kind: 'new', collectionId: 'plat', name });

const button = comp('Button', 'web', 'b.tsx');
const promo = comp('PromoButton', 'web', 'p.tsx');
const swift = comp('AcmeButton', 'ios', 'A.swift');
const local = { fileName: 'F', componentCount: 2, componentSetCount: 0, collections: [PLATFORMS_COLLECTION, BRAND], components: [fig('btn', 'Button'), fig('card', 'Card')] };

/** Button: iOS + Web links, PromoButton on its own, library read. */
const ready = run(
  initialState,
  scan('ios', 'ios', [swift]), scan('web', 'web', [button, promo]),
  { type: 'local', summary: local },
  { type: 'mode-collection', collectionId: 'plat', sourceModes: { ios: at('p0'), web: at('p2') } },
);

describe('sources', () => {
  it('starts with the three platforms, which cannot be removed', () => {
    expect(initialState.sources.map((s) => [s.id, s.label, s.state.status])).toEqual([['ios', 'iOS', 'empty'], ['android', 'Android', 'empty'], ['web', 'Web', 'empty']]);
    expect(isRemovableSource('web')).toBe(false);
    expect(run(ready, { type: 'source-remove', id: 'web' })).toBe(ready);
  });
  it('adds, renames and removes a second folder of one platform', () => {
    const s = run(ready,
      { type: 'source-add', source: { id: 'web-2', platform: 'web', label: 'Shop' } },
      { type: 'source-add', source: { id: 'web-2', platform: 'web', label: 'Again' } },
      scan('web-2', 'web', [button]),
      { type: 'source-rename', id: 'web-2', label: ' Store ' }, { type: 'source-rename', id: 'web-2', label: ' ' },
      { type: 'source-mode', sourceId: 'web-2', mode: fresh('Store') });
    expect(s.sources).toHaveLength(4);
    expect(s.sources[3].label).toBe('Store');
    expect(readyIndexes(s)).toHaveLength(3);
    expect(s.mappings.find((m) => m.id === 'button')?.links.map((l) => l.id)).toEqual(['ios:1', 'web:1', 'web-2:1']);
    const gone = run(s, { type: 'source-remove', id: 'web-2' });
    expect(gone.sources).toHaveLength(3);
    expect(gone.sourceModes['web-2']).toBeUndefined();
    expect(gone.knownComponents['web-2']).toBeUndefined();
    expect(gone.mappings.find((m) => m.id === 'button')?.links).toHaveLength(2);
  });
  it('ignores progress of an unknown source', () => {
    expect(run(ready, { type: 'source', id: 'web-9', state: { status: 'empty' } })).toBe(ready);
  });
  it('merges scans into the mappings and suggests masters', () => {
    expect(ready.mappings.map((m) => m.id)).toEqual(['button', 'promobutton']);
    expect(ready.mappings[0]).toMatchObject({ figma: { key: 'btn' }, figmaOrigin: 'suggested', selected: false });
  });
  it('keeps links while re-scanning or after a failed scan', () => {
    for (const state of [{ status: 'scanning', rootLabel: 'r', done: 0, total: 1 }, { status: 'error', message: 'x' }] as const) {
      const s = run(ready, { type: 'source', id: 'web', state });
      expect(s.mappings).toEqual(ready.mappings);
    }
    expect(mappingSources(run(ready, { type: 'source', id: 'web', state: { status: 'empty' } }))[2]).toEqual({ id: 'web', platform: 'web', label: 'Web' });
  });
  it('does not bring back a removed link on re-scan, but does after clearing the source', () => {
    const unlinked = run(ready, { type: 'mapping-link-remove', mappingId: 'button', linkId: 'web:1' }, scan('web', 'web', [button, promo]));
    expect(unlinked.mappings[0].links.map((l) => l.id)).toEqual(['ios:1']);
    const again = run(unlinked, { type: 'source', id: 'web', state: { status: 'empty' } }, scan('web', 'web', [button, promo]));
    expect(again.mappings[0].links.map((l) => l.id)).toEqual(['ios:1', 'web:1']);
  });
});

describe('mappings and links', () => {
  it('replaces, adds and removes links', () => {
    const [ios, web] = ready.mappings[0].links;
    const linksOf = (action: Action) => run(ready, action).mappings[0].links.map((l) => `${l.id} ${l.component.name}`);
    expect(linksOf({ type: 'mapping-link-upsert', mappingId: 'button', link: { ...web, component: { name: 'PromoButton', file: 'p.tsx', line: 1 } } })).toEqual(['ios:1 AcmeButton', 'web:1 PromoButton']);
    expect(linksOf({ type: 'mapping-link-upsert', mappingId: 'button', link: newLink([ios, web], 'web', promo) })).toEqual(['ios:1 AcmeButton', 'web:1 Button', 'web:2 PromoButton']);
    expect(linksOf({ type: 'mapping-link-remove', mappingId: 'button', linkId: ios.id })).toEqual(['web:1 Button']);
  });
  it('renames, selects and removes mappings', () => {
    const s = run(ready, { type: 'mapping-rename', id: 'button', name: 'Primary' }, { type: 'mapping-rename', id: 'button', name: ' ' },
      { type: 'mapping-select', ids: ['button', 'promobutton'], selected: true }, { type: 'mapping-remove', id: 'promobutton' });
    expect(s.mappings).toMatchObject([{ name: 'Primary', selected: true }]);
    expect(run(ready, { type: 'mapping-set', mappings: [] }).mappings).toEqual([]);
  });
  it('forgets the variant map of another component', () => {
    const map = [{ codeProp: 'a', codeValues: [], valueMap: {}, status: 'missing' as const }];
    const mapped = run(ready, { type: 'link-variant-map', mappingId: 'button', linkId: 'web:1', variantMap: map });
    const link = { ...mapped.mappings[0].links[1], component: { name: 'PromoButton', file: 'p.tsx', line: 1 } };
    expect(run(mapped, { type: 'mapping-link-upsert', mappingId: 'button', link }).mappings[0].links[1].variantMap).toEqual([]);
    expect(run(mapped, { type: 'mapping-master', id: 'button', figma: fig('card') }).mappings[0].links[1].variantMap).toEqual([]);
  });
  it('takes the chosen master, selects the mapping and frees it elsewhere', () => {
    const s = run(ready, { type: 'mapping-master', id: 'promobutton', figma: fig('btn', 'Button') });
    expect(s.mappings[1]).toMatchObject({ figma: { key: 'btn' }, figmaOrigin: 'manual', selected: true });
    expect(s.mappings[1].confidence).toBeUndefined();
    expect(s.mappings[0].figma).toBeUndefined();
  });
  it('does not suggest a master again after "None"', () => {
    const s = run(ready, { type: 'mapping-master', id: 'button' }, { type: 'local', summary: local });
    expect(s.mappings[0].figma).toBeUndefined();
    expect(s.mappings[0].figmaOrigin).toBe('manual');
  });
  it('suggests a master once a custom mapping has a link', () => {
    const custom = newMapping(ready.mappings);
    const s = run(ready, { type: 'mapping-upsert', mapping: custom }, { type: 'mapping-link-upsert', mappingId: custom.id, link: newLink([], 'web', comp('Card', 'web')) });
    expect(s.mappings[2]).toMatchObject({ id: 'custom-1', figma: { key: 'card' }, figmaOrigin: 'suggested' });
  });
});

describe('modes', () => {
  it('clears modes of another collection', () => {
    const own = run(ready, { type: 'link-mode', mappingId: 'button', linkId: 'web:1', mode: fresh('Promo') });
    const s = run(own, { type: 'mode-collection', collectionId: 'brand', sourceModes: { ios: at('b0', 'brand'), web: at('p2') } });
    expect(s.sourceModes).toEqual({ ios: at('b0', 'brand') });
    expect(s.mappings[0].links[1]).not.toHaveProperty('mode');
    expect(modeCollectionOf(s, local.collections)?.name).toBe('Brand');
    expect(run(own, { type: 'mode-collection', collectionId: 'plat' }).mappings).toEqual(own.mappings);
  });
  it('sets and unsets a source mode', () => {
    const s = run(ready, { type: 'source-mode', sourceId: 'web', mode: fresh('Site') });
    expect(s.sourceModes.web).toEqual(fresh('Site'));
    expect(run(s, { type: 'source-mode', sourceId: 'web' }).sourceModes).toEqual({ ios: at('p0') });
    expect(run(ready, { type: 'source-mode', sourceId: 'web', mode: at('p2') })).toBe(ready);
  });
  it('gives a link its own mode and takes it away again', () => {
    const own = run(ready, { type: 'link-mode', mappingId: 'button', linkId: 'web:1', mode: fresh('Promo') });
    expect(own.mappings[0].links[1].mode).toEqual(fresh('Promo'));
    expect(run(own, { type: 'link-mode', mappingId: 'button', linkId: 'web:1' }).mappings[0].links[1]).not.toHaveProperty('mode');
  });
  it('ignores modes outside the collection, and suggestions for sources that have one', () => {
    expect(run(ready, { type: 'source-mode', sourceId: 'web', mode: at('b0', 'brand') })).toBe(ready);
    expect(run(ready, { type: 'link-mode', mappingId: 'button', linkId: 'web:1', mode: at('b0', 'brand') })).toBe(ready);
    const s = run(ready, { type: 'source-modes', modes: { web: at('p0'), android: at('p1') } });
    expect(s.sourceModes).toEqual({ ios: at('p0'), web: at('p2'), android: at('p1') });
  });
  it('turns applied new modes into existing ones that can be resolved', () => {
    const s = run(ready, { type: 'source-mode', sourceId: 'web', mode: fresh('Site') },
      { type: 'link-mode', mappingId: 'button', linkId: 'ios:1', mode: fresh('Phone') },
      { type: 'catalog', catalog: { collections: local.collections, variables: [], overrides: {} } },
      { type: 'applied', createdIds: { 'tmp:mode:plat:site': 'p9' } });
    expect(s.sourceModes.web).toEqual(at('p9'));
    expect(s.mappings[0].links[0].mode).toEqual(fresh('Phone'));
    expect(s.local?.collections[0].modes[3]).toEqual({ id: 'p9', name: 'Site' });
    expect(s.catalog?.collections[0].modes).toHaveLength(4);
  });
});

describe('library changes', () => {
  it('knows when a library is loaded', () => {
    expect(libraryLoaded(initialState)).toBe(false);
    expect(libraryLoaded(ready)).toBe(true);
    expect(libraryLoaded({ ...ready, connection: 'rest' })).toBe(false);
  });
  it('replaces suggested masters of another file', () => {
    const file = { key: 'L', url: 'u', name: 'Lib', role: 'components' as const, components: [fig('other', 'Button')] };
    const s = run(ready, { type: 'library-upsert', file }, { type: 'connection', mode: 'rest' });
    expect(s.mappings[0].figma?.key).toBe('other');
  });
});
