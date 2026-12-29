import { afterEach, describe, expect, it, vi } from 'vitest';
import { createBridge, createPluginBridge } from './bridge';
import type { BridgeEnv } from './bridge';

function fakeEnv(): BridgeEnv & { sent: unknown[]; emit(msg: unknown): void; unsubscribed: boolean } {
  let listener: ((m: unknown) => void) | undefined;
  const env = {
    sent: [] as unknown[],
    unsubscribed: false,
    post: (m: unknown) => { env.sent.push(m); },
    subscribe: (l: (m: unknown) => void) => {
      listener = l;
      return () => { env.unsubscribed = true; };
    },
    emit: (m: unknown) => listener?.(m),
  };
  return env;
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('createBridge', () => {
  it('resolves a request with the matching response', async () => {
    const env = fakeEnv();
    const bridge = createBridge(env);
    const p = bridge.request('storage:get', { key: 'c2f.restToken' });
    expect(env.sent).toEqual([{ type: 'storage:get', id: 'r1', payload: { key: 'c2f.restToken' } }]);
    env.emit({ type: 'response', id: 'other', ok: true, data: 'ignored' });
    env.emit({ type: 'response', id: 'r1', ok: true, data: 'figd_token' });
    await expect(p).resolves.toBe('figd_token');
  });

  it('rejects on error responses', async () => {
    const env = fakeEnv();
    const bridge = createBridge(env);
    const p = bridge.request('library:create-extension', { parentCollectionId: 'c', name: 'iOS' });
    env.emit({ type: 'response', id: 'r1', ok: false, error: 'Extended collections need a Figma Enterprise plan.' });
    await expect(p).rejects.toThrow('Enterprise');
  });

  it('ignores malformed and unknown messages', async () => {
    const env = fakeEnv();
    const bridge = createBridge(env);
    const p = bridge.request('ui:resize', { width: 1, height: 2 });
    [null, undefined, 'str', 42, {}, { type: 'something' }].forEach((m) => env.emit(m));
    env.emit({ type: 'response', id: 'r1', ok: true, data: { width: 960, height: 640 } });
    await expect(p).resolves.toEqual({ width: 960, height: 640 });
  });

  it('times out', async () => {
    vi.useFakeTimers();
    const bridge = createBridge(fakeEnv());
    const p = bridge.request('diagnostics:run', { includeExtendProbe: true }, 50);
    vi.advanceTimersByTime(51);
    await expect(p).rejects.toThrow('Request "diagnostics:run" timed out after 50 ms');
  });

  it('delivers init to current and late listeners and supports unsubscribe', () => {
    const env = fakeEnv();
    const bridge = createBridge(env);
    const early = vi.fn();
    const off = bridge.onInit(early);
    const info = { fileName: 'Acme DS', editorType: 'figma' };
    env.emit({ type: 'init', data: info });
    expect(early).toHaveBeenCalledWith(info);
    const late = vi.fn();
    bridge.onInit(late);
    expect(late).toHaveBeenCalledWith(info);
    off();
    env.emit({ type: 'init', data: { ...info, fileName: 'B' } });
    expect(early).toHaveBeenCalledTimes(1);
    expect(late).toHaveBeenCalledTimes(2);
  });

  it('dispose rejects pending requests and unsubscribes', async () => {
    const env = fakeEnv();
    const bridge = createBridge(env);
    const p = bridge.request('library:local-summary', {});
    bridge.dispose();
    await expect(p).rejects.toThrow('Bridge disposed');
    expect(env.unsubscribed).toBe(true);
  });
});

describe('createPluginBridge', () => {
  it('posts to parent with pluginMessage and listens to window messages', async () => {
    const postSpy = vi.spyOn(window.parent, 'postMessage').mockImplementation(() => undefined);
    const bridge = createPluginBridge();
    const p = bridge.request('storage:get', { key: 'c2f.x' });
    expect(postSpy).toHaveBeenCalledWith({ pluginMessage: { type: 'storage:get', id: 'r1', payload: { key: 'c2f.x' } } }, '*');
    window.dispatchEvent(new MessageEvent('message', { data: null }));
    window.dispatchEvent(new MessageEvent('message', { data: { other: true } }));
    window.dispatchEvent(new MessageEvent('message', { data: { pluginMessage: { type: 'response', id: 'r1', ok: true, data: 1 } } }));
    await expect(p).resolves.toBe(1);
    bridge.dispose();
  });
});
