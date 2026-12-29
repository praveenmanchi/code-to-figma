import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { installFakeFigma, fakeCollection } from './testing/fakeFigma';
import type { FakeFigma } from './testing/fakeFigma';
import { UI_SIZE } from '../shared/messages';

let fake: FakeFigma;

beforeEach(async () => {
  vi.resetModules();
  const parent = fakeCollection({ id: 'VariableCollectionId:1:1', name: 'Primitives' });
  fake = installFakeFigma({ fileName: 'Acme DS', fileKey: 'KEY1', userName: 'Pat', collections: [parent] });
  vi.stubGlobal('__html__', '<html></html>');
  await import('./code');
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const send = async (msg: unknown): Promise<unknown> => {
  await fake.ui.onmessage?.(msg);
  const calls = fake.ui.postMessage.mock.calls;
  return calls[calls.length - 1]?.[0];
};

describe('code.ts entry', () => {
  it('shows the UI and posts init', () => {
    expect(fake.showUI).toHaveBeenCalledWith('<html></html>', { ...UI_SIZE.default, themeColors: true });
    expect(fake.ui.postMessage).toHaveBeenCalledWith({
      type: 'init',
      data: { fileName: 'Acme DS', fileKey: 'KEY1', editorType: 'figma', userName: 'Pat', pages: [] },
    });
  });

  it('routes each request type to its handler', async () => {
    expect(await send({ type: 'storage:set', id: '1', payload: { key: 'c2f.x', value: 5 } })).toMatchObject({ id: '1', ok: true });
    expect(await send({ type: 'storage:get', id: '2', payload: { key: 'c2f.x' } })).toMatchObject({ id: '2', data: 5 });
    expect(await send({ type: 'storage:delete', id: '3', payload: { key: 'c2f.x' } })).toMatchObject({ id: '3', ok: true });
    expect(await send({ type: 'library:local-summary', id: '4', payload: {} })).toMatchObject({
      ok: true,
      data: { fileName: 'Acme DS', collections: [{ name: 'Primitives' }] },
    });
    expect(
      await send({ type: 'library:create-extension', id: '5', payload: { parentCollectionId: 'VariableCollectionId:1:1', name: 'iOS' } }),
    ).toMatchObject({ ok: true, data: { name: 'iOS', isExtension: true } });
    const diag = (await send({ type: 'diagnostics:run', id: '6', payload: { includeExtendProbe: false } })) as { data: unknown[] };
    expect(diag.data).toHaveLength(5);
    expect(await send({ type: 'ui:resize', id: '7', payload: { width: 1000, height: 700 } })).toMatchObject({
      data: { width: 1000, height: 700 },
    });
  });

  it('ignores non-request messages', async () => {
    const before = fake.ui.postMessage.mock.calls.length;
    await fake.ui.onmessage?.({ hello: 'world' });
    expect(fake.ui.postMessage.mock.calls.length).toBe(before);
  });
});
