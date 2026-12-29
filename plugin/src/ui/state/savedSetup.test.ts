import { describe, expect, it } from 'vitest';
import type { CodeSource } from './model';
import { pack } from './packed';
import { initialState, reducer } from './reducer';
import { mergeSources, parseSetup, parseSources, setupToStore, sourcesToStore, withSources } from './savedSetup';
import type { FileSetup } from './savedSetup';

const mode = { kind: 'existing', collectionId: 'C', modeId: 'M' } as const;
const link = (sourceId: string) => ({ id: `${sourceId}:1`, sourceId, component: { name: 'Button', file: 'Button.tsx', line: 1 }, variantMap: [] });
const lib = { key: 'L', url: 'u', name: 'Lib', role: 'both' } as const;
const setup: FileSetup = {
  connection: 'rest', libraries: [lib], variablesFileKey: 'L',
  modeCollectionId: 'C', sourceModes: { web: mode, 'web-2': mode }, knownComponents: { web: ['x'], 'web-2': ['y'] }, edits: {}, openId: 'button', folders: { web: ['Site'], 'web-2': ['Shop', 'shop'] },
  mappings: [{ id: 'button', name: 'Button', selected: true, links: [link('web'), link('web-2')] }],
};
const source = (id: string, label: string, rootLabel = 'x'): CodeSource => ({ id, platform: 'web', label, state: { status: 'picked', rootLabel } });
const plain = (v: unknown): unknown => JSON.parse(JSON.stringify(v));

describe('saved setup', () => {
  it('survives storage', () => {
    expect(parseSetup(plain(setupToStore(setup)))).toEqual(setup);
    const sources = [{ id: 'web-2', platform: 'web', label: 'Shop', folder: { label: 'shop', savedAt: '2026-12-29' } }] as const;
    expect(parseSources(plain(sourcesToStore(sources)))).toEqual(sources);
  });
  it('leaves out what is damaged or from another version', () => {
    [null, 1, [], { version: 2 }].forEach((v) => { expect(parseSetup(v)).toBeUndefined(); expect(parseSetup(pack(v))).toBeUndefined(); expect(parseSources(v)).toBeUndefined(); });
    expect(parseSources({ version: 1, sources: [null, { id: 'x', label: 'X', platform: 'windows' }] })).toEqual([]);
    const damaged = { version: 1, sourceModes: { web: { kind: 'existing' } }, mappings: [{ id: 'a' }], knownComponents: { web: [1] }, edits: { a: { b: 1 }, c: 2 }, openId: 4 };
    expect(parseSetup(pack(damaged))).toEqual({ connection: 'library', libraries: [], sourceModes: {}, mappings: [], knownComponents: {}, folders: {}, edits: { a: {} } });
  });
  it('forgets folders that were removed in another Figma file', () => {
    const next = withSources(setup, [source('web', 'Site')]);
    expect(next.mappings[0].links.map((l) => l.sourceId)).toEqual(['web']);
    expect([Object.keys(next.sourceModes), Object.keys(next.knownComponents)]).toEqual([['web'], ['web']]);
  });
  it('does not give the links and mode of one folder to another with the same id', () => {
    expect(Object.keys(withSources(setup, [source('web', 'Site'), source('web-2', 'Promo', 'promo')]).sourceModes)).toEqual(['web']);
    expect(Object.keys(withSources(setup, [source('web', 'Site'), source('web-2', 'Renamed', 'shop')]).sourceModes)).toEqual(['web', 'web-2']);
  });
  it('is put back with the first three folders always there', () => {
    const saved = [source('web', 'Site')];
    const state = reducer(initialState, { type: 'hydrate', sources: saved, setup });
    expect(state.sources.map((s) => s.label)).toEqual(['iOS', 'Android', 'Site']);
    expect(state.restored).toEqual({ edits: {}, openId: 'button', modeCollectionId: 'C', settledSources: ['web'] });
    expect(state.mappings).toHaveLength(1);
    // Another Figma file can have changed the shared ones.
    const other = reducer(initialState, { type: 'hydrate', connection: 'library', libraries: [], variablesFileKey: 'X', sources: saved, setup });
    expect([other.connection, other.libraries, other.variablesFileKey]).toEqual(['rest', [lib], 'L']);
    const { variablesFileKey: _key, ...none } = setup;
    expect(reducer(initialState, { type: 'hydrate', variablesFileKey: 'X', sources: saved, setup: none }).variablesFileKey).toBeUndefined();
  });
  it('drops the links, not the mode, of a folder cleared in another Figma file', () => {
    const next = withSources(setup, [{ ...source('web', 'Site'), state: { status: 'empty' } }]);
    expect([next.mappings.flatMap((m) => m.links), next.knownComponents, Object.keys(next.sourceModes)]).toEqual([[], {}, ['web']]);
  });
  it('merges the folder list with changes made in another Figma file', () => {
    const s = (id: string, label = id) => ({ id, platform: 'web', label }) as const;
    const base = [s('ios'), s('web'), s('web-2')];
    expect(mergeSources(base, [s('ios', 'New'), s('web')], [s('ios'), s('web', 'Site'), s('web-2'), s('web-3')])).toEqual([s('ios', 'New'), s('web', 'Site'), s('web-3')]);
    expect(mergeSources(base, base, [s('ios')])).toEqual([s('ios')]);
  });
});
