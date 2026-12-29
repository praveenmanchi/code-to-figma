import { describe, expect, it } from 'vitest';
import { initialState, readyIndexes, reducer, settingsOf } from './reducer';
import type { Action } from './reducer';
import type { PlatformIndex } from '../../shared/types';

const index = (platform: PlatformIndex['platform']): PlatformIndex => ({
  platform, rootLabel: 'r', fileCount: 1, stacks: [], components: [], tokens: [], tokenFiles: [], issues: [],
});
const file = (key: string, collections = 0) => ({ key, url: 'u', name: key, role: 'unknown' as const, collections: Array.from({ length: collections }, (_, i) => ({ id: `c${i}`, name: 'c', modes: [], variableCount: 0, isExtension: false })) });

describe('reducer', () => {
  it('does not mutate state', () => {
    const before = JSON.stringify(initialState);
    reducer(initialState, { type: 'go', step: 2 });
    reducer(initialState, { type: 'source', id: 'ios', state: { status: 'ready', index: index('ios') } });
    expect(JSON.stringify(initialState)).toBe(before);
  });
  it('navigates and tracks sources', () => {
    let s = reducer(initialState, { type: 'go', step: 2 });
    expect(s.step).toBe(2);
    s = reducer(s, { type: 'source', id: 'web', state: { status: 'ready', index: index('web') } });
    expect(readyIndexes(s).map((i) => i.platform)).toEqual(['web']);
  });
  it('resets token status when the token changes', () => {
    let s = reducer(initialState, { type: 'token-status', token: '', status: { state: 'valid', handle: 'x' } });
    s = reducer(s, { type: 'token', token: 'new' });
    expect(s.tokenStatus).toEqual({ state: 'none' });
  });
  it('upserts and removes libraries, clearing the variables file', () => {
    let s = reducer(initialState, { type: 'library-upsert', file: file('a') });
    s = reducer(s, { type: 'library-upsert', file: { ...file('a'), name: 'renamed' } });
    expect(s.libraries).toHaveLength(1);
    expect(s.libraries[0].name).toBe('renamed');
    s = reducer(s, { type: 'variables-file', key: 'a' });
    s = reducer(s, { type: 'library-remove', key: 'a' });
    expect(s.libraries).toHaveLength(0);
    expect(s.variablesFileKey).toBeUndefined();
  });
  it('picks the first file with variables when the variables file is unset', () => {
    let s = reducer(initialState, { type: 'library-upsert', file: file('icons') });
    expect(s.variablesFileKey).toBeUndefined();
    s = reducer(s, { type: 'library-upsert', file: file('brand', 2) });
    expect(s.variablesFileKey).toBe('brand');
    s = reducer(s, { type: 'library-upsert', file: file('tokens', 1) });
    expect(s.variablesFileKey).toBe('brand');
  });
  it('replaces a stale or variable-less selection on upsert', () => {
    const stale = { ...initialState, variablesFileKey: 'gone' };
    expect(reducer(stale, { type: 'library-upsert', file: file('b', 1) }).variablesFileKey).toBe('b');
    const empty = reducer({ ...initialState, libraries: [file('a')], variablesFileKey: 'a' }, { type: 'library-upsert', file: file('b', 1) });
    expect(empty.variablesFileKey).toBe('b');
    const keep = reducer({ ...initialState, libraries: [file('a')], variablesFileKey: 'a' }, { type: 'library-upsert', file: file('c') });
    expect(keep.variablesFileKey).toBe('a');
  });
  it('falls back to the next file with variables when the variables file is removed', () => {
    let s = reducer(initialState, { type: 'library-upsert', file: file('a', 1) });
    s = reducer(s, { type: 'library-upsert', file: file('icons') });
    s = reducer(s, { type: 'library-upsert', file: file('b', 1) });
    s = reducer(s, { type: 'variables-file', key: 'b' });
    s = reducer(s, { type: 'library-remove', key: 'icons' });
    expect(s.variablesFileKey).toBe('b');
    s = reducer(s, { type: 'library-remove', key: 'b' });
    expect(s.variablesFileKey).toBe('a');
    s = reducer(s, { type: 'library-remove', key: 'a' });
    expect(s.variablesFileKey).toBeUndefined();
  });
  it('hydrates persisted fields', () => {
    const s = reducer(initialState, { type: 'hydrate', token: 't', connection: 'rest', libraries: [file('k')], variablesFileKey: 'k' });
    expect(s).toMatchObject({ hydrated: true, token: 't', connection: 'rest', variablesFileKey: 'k' });
    expect(reducer(initialState, { type: 'hydrate' }).connection).toBe('library');
  });
  it('stores local summary or error and init info', () => {
    const s = reducer(initialState, { type: 'local', error: 'boom' });
    expect(s.localError).toBe('boom');
    expect(reducer(s, { type: 'init', info: { fileName: 'F', editorType: 'figma' } }).init?.fileName).toBe('F');
    expect(reducer(s, { type: 'connection', mode: 'rest' }).connection).toBe('rest');
  });
});

describe('settings and errors', () => {
  it('Cancel puts back everything Settings can change, and nothing else', () => {
    const before = settingsOf(initialState);
    const edited = [
      { type: 'source-add', source: { id: 'web-2', platform: 'web', label: 'Shop' } },
      { type: 'token', token: 'new' },
      { type: 'library-upsert', file: file('a', 1) },
      { type: 'go', step: 3 },
    ].reduce((s, a) => reducer(s, a as Action), initialState);
    expect(edited.sources).toHaveLength(4);
    expect(reducer(edited, { type: 'settings-restore', settings: before })).toEqual({ ...initialState, step: 3, settingsOpen: false, settingsCancelled: 1 });
    const checking = { ...before, tokenStatus: { state: 'checking' } as const };
    expect(reducer(edited, { type: 'settings-restore', settings: checking }).tokenStatus).toEqual({ state: 'none' });
  });
  it('drops what was still loading when Settings were cancelled', () => {
    const cancelled = { ...initialState, settingsCancelled: 1 };
    expect(reducer(cancelled, { type: 'library-upsert', file: file('a'), startedAt: 0 }).libraries).toEqual([]);
    expect(reducer(cancelled, { type: 'connection', mode: 'rest', startedAt: 0 }).connection).toBe('library');
    expect(reducer(cancelled, { type: 'library-upsert', file: file('a'), startedAt: 1 }).libraries).toHaveLength(1);
  });
  it('does not bring back a file that was removed while it was syncing', () => {
    expect(reducer(initialState, { type: 'library-upsert', file: file('a'), sync: true }).libraries).toEqual([]);
  });
  it('ignores the check of another token', () => {
    const state = reducer(initialState, { type: 'token', token: 'b' });
    expect(reducer(state, { type: 'token-status', token: 'a', status: { state: 'valid', handle: 'x' } })).toBe(state);
  });
  it('stores the catalog', () => {
    const catalog = { collections: [], variables: [], overrides: {} };
    expect(reducer(initialState, { type: 'catalog', catalog }).catalog).toBe(catalog);
  });
  it('stores and clears the storage error (#27)', () => {
    const s = reducer(initialState, { type: 'storage-error', error: 'x' });
    expect(s.storageError).toBe('x');
    expect(reducer(s, { type: 'storage-error' }).storageError).toBeUndefined();
  });
});
