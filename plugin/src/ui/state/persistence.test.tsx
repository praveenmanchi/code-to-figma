import { describe, expect, it } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { STORAGE_KEYS } from '../../shared/messages';
import { createFakeBridge } from '../testing/fakeBridge';
import type { FakeHandlers } from '../testing/fakeBridge';
import { AppProvider, useApp } from './AppContext';
import { VARIABLES_FILE_KEY } from './persistence';
import { settingsOf } from './reducer';

function setup(handlers: FakeHandlers, stored: Record<string, unknown>) {
  const bridge = createFakeBridge(handlers);
  Object.entries(stored).forEach(([k, v]) => bridge.store.set(k, v));
  const wrapper = ({ children }: { children: ReactNode }) => <AppProvider bridge={bridge}>{children}</AppProvider>;
  return { bridge, ...renderHook(() => useApp(), { wrapper }) };
}

const writes = (bridge: ReturnType<typeof createFakeBridge>) =>
  bridge.calls.filter((c) => c.type === 'storage:set').map((c) => (c.payload as { key: string }).key);

const stored: Record<string, unknown> = { [STORAGE_KEYS.token]: 'figd_saved', [STORAGE_KEYS.libraries]: [{ key: 'L', url: 'u', name: 'Lib', role: 'unknown' }], [VARIABLES_FILE_KEY]: 'L' };

describe('AppProvider persistence (#27)', () => {
  it('keeps the other keys when one read fails and does not overwrite the unreadable one until the user sets it', async () => {
    const get: FakeHandlers['storage:get'] = (p) =>
      p.key === STORAGE_KEYS.token ? Promise.reject(new Error('Timed out')) : (stored[p.key] ?? null);
    const { bridge, result } = setup({ 'storage:get': get }, stored);
    await waitFor(() => expect(result.current.state.hydrated).toBe(true));
    expect(result.current.state.libraries.map((l) => l.key)).toEqual(['L']);
    expect(result.current.state.variablesFileKey).toBe('L');
    expect(result.current.state.storageError).toMatch(/could not be read \(REST token\): Timed out/);
    act(() => result.current.dispatch({ type: 'connection', mode: 'rest' }));
    await waitFor(() => expect(writes(bridge)).toEqual([STORAGE_KEYS.connection]));
    expect(bridge.store.get(STORAGE_KEYS.token)).toBe('figd_saved');
    act(() => result.current.dispatch({ type: 'token', token: 'figd_new' }));
    await waitFor(() => expect(writes(bridge)).toEqual([STORAGE_KEYS.connection, STORAGE_KEYS.token]));
    expect(bridge.store.get(STORAGE_KEYS.token)).toBe('figd_new');
  });

  it('saves an unreadable key the user explicitly sets, even to the default value (Forget token)', async () => {
    const get: FakeHandlers['storage:get'] = (p) =>
      p.key === STORAGE_KEYS.token ? Promise.reject(new Error('Timed out')) : (stored[p.key] ?? null);
    const { bridge, result } = setup({ 'storage:get': get }, stored);
    await waitFor(() => expect(result.current.state.hydrated).toBe(true));
    expect(result.current.state.token).toBe('');
    act(() => result.current.dispatch({ type: 'token', token: '' }));
    await waitFor(() => expect(writes(bridge)).toEqual([STORAGE_KEYS.token]));
    expect(bridge.store.get(STORAGE_KEYS.token)).toBe('');
  });

  it('retries a failed write on the next change and clears the error after a successful write', async () => {
    let fail = true;
    const set: FakeHandlers['storage:set'] = () => (fail ? Promise.reject(new Error('Quota exceeded')) : null);
    const { bridge, result } = setup({ 'storage:set': set }, stored);
    await waitFor(() => expect(result.current.state.hydrated).toBe(true));
    act(() => result.current.dispatch({ type: 'token', token: 'figd_other' }));
    await waitFor(() => expect(result.current.state.storageError).toBe('Settings could not be saved (REST token): Quota exceeded'));
    fail = false;
    act(() => result.current.dispatch({ type: 'connection', mode: 'rest' }));
    await waitFor(() => expect(writes(bridge)).toEqual([STORAGE_KEYS.token, STORAGE_KEYS.token, STORAGE_KEYS.connection]));
    await waitFor(() => expect(result.current.state.storageError).toBeUndefined());
    const before = writes(bridge).length;
    act(() => result.current.dispatch({ type: 'connection', mode: 'library' }));
    await waitFor(() => expect(writes(bridge)).toHaveLength(before + 1));
    expect(writes(bridge)[before]).toBe(STORAGE_KEYS.connection);
  });

  it('writes only changed keys and surfaces write errors', async () => {
    const { bridge, result } = setup({ 'storage:set': () => Promise.reject(new Error('Quota exceeded')) }, stored);
    await waitFor(() => expect(result.current.state.hydrated).toBe(true));
    expect(result.current.state.storageError).toBeUndefined();
    act(() => result.current.dispatch({ type: 'token', token: 'figd_other' }));
    await waitFor(() => expect(result.current.state.storageError).toBe('Settings could not be saved (REST token): Quota exceeded'));
    expect(writes(bridge)).toEqual([STORAGE_KEYS.token]);
  });
});

describe('keysSetBy (regression)', () => {
  it('never makes an unreadable library list writable by adding or removing one library', async () => {
    const { keysSetBy } = await import('./persistence');
    expect(keysSetBy({ type: 'library-upsert' } as Parameters<typeof keysSetBy>[0])).toEqual([]);
    expect(keysSetBy({ type: 'library-remove' } as Parameters<typeof keysSetBy>[0])).toEqual([]);
    expect(keysSetBy({ type: 'token' } as Parameters<typeof keysSetBy>[0]).length).toBe(1);
  });
});

describe('saved folders and setup', () => {
  it('writes nothing over a setup that could not be read', async () => {
    const { result } = setup({ 'setup:get': () => Promise.reject(new Error('Timed out')) }, stored);
    await waitFor(() => expect(result.current.state.storageError).toMatch(/Your code folders and setup could not be read: Timed out/));
    expect(result.current.state.setupUnreadable).toBe(true);
    expect(result.current.state.token).toBe('figd_saved');
  });
  it('saves nothing while Settings are open, and Cancel leaves an unreadable token alone', async () => {
    const get: FakeHandlers['storage:get'] = (p) => (p.key === STORAGE_KEYS.token ? Promise.reject(new Error('Timed out')) : (stored[p.key] ?? null));
    const { bridge, result } = setup({ 'storage:get': get }, stored);
    await waitFor(() => expect(result.current.state.hydrated).toBe(true));
    const before = settingsOf(result.current.state);
    act(() => result.current.dispatch({ type: 'settings-open' }));
    act(() => { result.current.dispatch({ type: 'token', token: 'figd_new' }); result.current.dispatch({ type: 'connection', mode: 'rest' }); });
    act(() => result.current.dispatch({ type: 'settings-restore', settings: before }));
    expect(writes(bridge)).toEqual([]);
    act(() => result.current.dispatch({ type: 'settings-open' }));
    act(() => result.current.dispatch({ type: 'connection', mode: 'rest' }));
    expect(writes(bridge)).toEqual([]);
    act(() => result.current.dispatch({ type: 'settings-save' }));
    await waitFor(() => expect(writes(bridge)).toEqual([STORAGE_KEYS.connection]));
  });
});
