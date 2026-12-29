import { describe, expect, it, vi } from 'vitest';
import { waitFor } from '@testing-library/react';
import { createFakeBridge } from '../testing/fakeBridge';
import type { FakeHandlers } from '../testing/fakeBridge';
import type { CodeSource } from './model';
import { initialState } from './reducer';
import { codeKey, unpackCode } from './savedCode';
import { setupOf } from './savedSetup';
import { createSetupSaver } from './setupSaver';

const EMPTY = setupOf(initialState, {}, undefined);
const picked = (label = 'shop', content = 'a'): CodeSource => ({
  id: 'web', platform: 'web', label: 'Web', state: { status: 'picked', rootLabel: label }, read: async () => ({ files: [{ path: 'a.tsx', content }], skipped: 0, rootLabel: label }),
});
const empty: CodeSource = { id: 'web', platform: 'web', label: 'Web', state: { status: 'empty' } };
const folder = (store: Map<string, unknown>) => (store.get('c2f.sources') as { sources: { folder?: { label: string; savedAt?: string } }[] } | undefined)?.sources[0]?.folder;

function setup(handlers: FakeHandlers = {}, restored: readonly CodeSource[] = []) {
  const bridge = createFakeBridge(handlers);
  const onError = vi.fn();
  const saver = createSetupSaver(bridge, restored, onError);
  const sets = () => bridge.calls.filter((c) => c.type === 'storage:set' || c.type === 'setup:set').length;
  return { bridge, onError, sets, save: (...sources: CodeSource[]) => saver.save({ sources, setup: EMPTY }) };
}

describe('createSetupSaver', () => {
  it('keeps the code of a folder, replaces it, and deletes it when the folder is removed', async () => {
    const { bridge, save } = setup();
    save(picked());
    await waitFor(() => expect(folder(bridge.store)).toMatchObject({ label: 'shop', savedAt: expect.any(String) }));
    save(picked('site', 'b'));
    await waitFor(() => expect(folder(bridge.store)?.label).toBe('site'));
    expect(unpackCode(bridge.store.get(codeKey('web')))?.files[0].content).toBe('b');
    save(empty);
    await waitFor(() => expect(folder(bridge.store)).toBeUndefined());
    expect(bridge.store.has(codeKey('web'))).toBe(false);
  });
  it('writes nothing twice', async () => {
    const { bridge, save, sets } = setup();
    const source = picked();
    save(source);
    await waitFor(() => expect(folder(bridge.store)).toBeDefined());
    const before = sets();
    save(source);
    save(source);
    await new Promise((r) => setTimeout(r, 20));
    expect(sets()).toBe(before);
  });
  it('leaves the copy of an earlier run alone', async () => {
    const saved = { ...picked(), saved: { label: 'shop', savedAt: '2026-01-01' } };
    const { bridge, save } = setup({}, [saved]);
    save(saved);
    await waitFor(() => expect(bridge.store.has('setup')).toBe(true));
    expect(bridge.calls.some((c) => c.type !== 'setup:set')).toBe(false);
  });
  it('says why a copy could not be written, and leaves no copy of another folder', async () => {
    let fail = true;
    const { bridge, onError, save } = setup({ 'storage:set': (p) => { if (fail && p.key === codeKey('web')) throw new Error('Quota exceeded'); bridge.store.set(p.key, p.value); return null; } });
    bridge.store.set(codeKey('web'), 'old');
    save(picked());
    await waitFor(() => expect(onError).toHaveBeenCalledWith(expect.stringContaining('The code of Web could not be saved: Quota exceeded')));
    expect(folder(bridge.store)).toEqual({ label: 'shop' });
    expect(bridge.store.has(codeKey('web'))).toBe(false);
    fail = false;
    save(picked());
    await waitFor(() => expect(onError).toHaveBeenLastCalledWith(undefined));
    fail = true;
    save(picked());
    await waitFor(() => expect(onError).toHaveBeenLastCalledWith(expect.stringContaining('could not be saved')));
    expect(bridge.store.has(codeKey('web'))).toBe(true);
  });
  it('leaves room for the setup itself', async () => {
    const { bridge, onError } = setup();
    const other: CodeSource = { ...picked(), id: 'ios', platform: 'ios', label: 'iOS', saved: { label: 'ios', savedAt: '2026-01-01', size: 4_200_000 } };
    const full = createSetupSaver(bridge, [other], onError);
    const web = picked();
    full.save({ sources: [other, web], setup: EMPTY });
    await waitFor(() => expect(onError).toHaveBeenCalledWith(expect.stringContaining('The code of Web does not fit')));
    expect(bridge.store.has(codeKey('web'))).toBe(false);
    // Room was made: the same folder is kept now.
    full.save({ sources: [{ ...other, state: { status: 'empty' } }, web], setup: EMPTY });
    await waitFor(() => expect(bridge.store.has(codeKey('web'))).toBe(true));
    await waitFor(() => expect(onError).toHaveBeenLastCalledWith(undefined));
  });
  it('makes room before it saves, and one failed step does not stop the others', async () => {
    const saved = { ...picked(), saved: { label: 'shop', savedAt: '2026-01-01' } };
    const { bridge, onError, save } = setup({ 'setup:set': () => { throw new Error('Full'); } }, [saved]);
    bridge.store.set(codeKey('web'), 'code');
    save(empty);
    await waitFor(() => expect(onError).toHaveBeenCalledWith('Your setup could not be saved: Full'));
    expect(bridge.store.has(codeKey('web'))).toBe(false);
    expect(bridge.store.has('c2f.sources')).toBe(true);
  });
  it('keeps folders that another Figma file added meanwhile', async () => {
    const { bridge, save } = setup({}, [empty]);
    bridge.store.set('c2f.sources', { version: 1, sources: [{ id: 'web', platform: 'web', label: 'Web' }, { id: 'web-2', platform: 'web', label: 'Shop' }] });
    save({ ...empty, label: 'Site' });
    await waitFor(() => expect(JSON.stringify(bridge.store.get('c2f.sources'))).toMatch(/Site.*Shop/));
  });
  it('does not put back an older folder when it is only scanned again', async () => {
    const { bridge, save, onError } = setup();
    const first = { ...picked('v1'), state: { status: 'ready', index: { rootLabel: 'v1' } } } as unknown as CodeSource;
    const again = { ...first, state: { status: 'ready', index: { rootLabel: 'v1' } } } as unknown as CodeSource;
    save(first);
    await waitFor(() => expect(folder(bridge.store)?.label).toBe('v1'));
    const other = createSetupSaver(bridge, [], onError);
    other.save({ sources: [picked('v2', 'new')] });
    await waitFor(() => expect(folder(bridge.store)?.label).toBe('v2'));
    save(again);
    await new Promise((r) => setTimeout(r, 30));
    expect(folder(bridge.store)?.label).toBe('v2');
    expect(unpackCode(bridge.store.get(codeKey('web')))?.rootLabel).toBe('v2');
    save(picked('v3'));
    await waitFor(() => expect(folder(bridge.store)?.label).toBe('v3'));
  });
  it('writes no setup for a file that is only looked at', async () => {
    const { bridge } = setup();
    createSetupSaver(bridge, [], () => undefined).save({ sources: [empty] });
    await waitFor(() => expect(bridge.store.has('c2f.sources')).toBe(true));
    expect(bridge.store.has('setup')).toBe(false);
  });
  it('reports a setup that cannot be saved, and tries again', async () => {
    let fail = true;
    const { onError, save } = setup({ 'setup:set': () => { if (fail) throw new Error('No storage'); return null; } });
    save(picked());
    await waitFor(() => expect(onError).toHaveBeenCalledWith('Your setup could not be saved: No storage'));
    fail = false;
    save(picked());
    await waitFor(() => expect(onError).toHaveBeenLastCalledWith(undefined));
  });
});
