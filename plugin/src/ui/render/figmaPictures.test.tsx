import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { RenderResult } from '../../shared/spec';
import { figmaNotes, FigmaNotes } from '../screens/PictureNotes';
import type { FigmaPictureRequest } from '../workflow/types';
import { createFigmaPictures, FigmaPicturesProvider, pictureOf } from './figmaPictures';
import { settled } from './picture';
import type { Picture, PictureState } from './picture';
import { bytesToBase64, picturePng, pngBytes } from './png';

const request = (State: string): FigmaPictureRequest => ({ figma: { key: 'k', name: 'Button', nodeId: '1:1', fileKey: 'f' }, variant: { State }, target: { collectionId: 'c', modeId: 'm' } });
const result = (extra: Partial<RenderResult> = {}): RenderResult => ({ png: new Uint8Array([1, 2, 3]), width: 176, height: 96, ...extra });
const wait = (store: ReturnType<typeof createFigmaPictures>, r: FigmaPictureRequest) => settled<PictureState>(() => store.get(r), store.subscribe);

afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('createFigmaPictures', () => {
  it('exports one picture at a time and keeps it', async () => {
    let running = 0;
    let most = 0;
    const run = vi.fn(async () => {
      running += 1;
      most = Math.max(most, running);
      await Promise.resolve();
      running -= 1;
      return result();
    });
    const store = createFigmaPictures(run);
    const [a] = await Promise.all([wait(store, request('Default')), wait(store, request('Pressed'))]);
    expect(a).toMatchObject({ status: 'ready', snapshot: { width: 88, height: 48 } });
    expect(most).toBe(1);
    expect(store.get(request('Default'))).toBe(a);
    expect(run).toHaveBeenCalledTimes(2);
    expect(store.version()).toBe(2);
  });
  it('says why there is none, and goes on with the next', async () => {
    const store = createFigmaPictures(async (r) => {
      if (r.variant.State === 'Default') throw new Error('No access');
      return result({ png: new Uint8Array() });
    });
    expect(await wait(store, request('Default'))).toEqual({ status: 'failed', reason: 'No access' });
    expect(await wait(store, request('Pressed'))).toEqual({ status: 'failed', reason: 'Figma sent back an empty picture.' });
  });
  it('tries a failed picture again after forgetFailed', async () => {
    const run = vi.fn(async () => result()).mockRejectedValueOnce(new Error('Too slow'));
    const store = createFigmaPictures(run);
    expect(await wait(store, request('Default'))).toMatchObject({ status: 'failed' });
    expect(store.get(request('Default'))).toMatchObject({ status: 'failed' });
    store.forgetFailed();
    expect(await wait(store, request('Default'))).toMatchObject({ status: 'ready' });
    store.forgetFailed();
    expect(store.get(request('Default'))).toMatchObject({ status: 'ready' });
  });
  it('drops the oldest pictures when they are too large, but never the one just made', async () => {
    const run = vi.fn(async () => result());
    const store = createFigmaPictures(run, 1);
    const all = Array.from({ length: 20 }, (_, i) => request(`S${i}`));
    expect((await Promise.all(all.map((r) => wait(store, r)))).every((s) => s?.status === 'ready')).toBe(true);
    expect(run).toHaveBeenCalledTimes(20);
    expect(store.get(all[19]).status).toBe('ready');
    expect(store.get(all[0]).status).toBe('loading');
  });
  it('keeps the area of a shadow', () => {
    const bounds = { left: -12, top: -4, width: 124, height: 64 };
    expect(pictureOf(result({ bounds, note: 'n' }))).toMatchObject({ bounds, notes: ['n'], images: { all: `data:image/png;base64,${bytesToBase64(new Uint8Array([1, 2, 3]))}` } });
  });
});

describe('FigmaNotes', () => {
  it('says where the Figma side comes from', async () => {
    const store = createFigmaPictures(async () => result());
    render(<FigmaPicturesProvider pictures={store}><FigmaNotes columns={[{ figmaPicture: request('Default') }, {}]} /></FigmaPicturesProvider>);
    await act(async () => { await wait(store, request('Default')); });
    expect(screen.getByText('Figma: your real component, exported from the file.')).toBeInTheDocument();
    expect(screen.getByText(/drawn from the values/)).toBeInTheDocument();
    const two = [{ modeName: 'Web', figmaPicture: request('a') }, { modeName: 'Shop', figmaPicture: request('b') }];
    expect(figmaNotes(two, ({ figmaPicture }) => (figmaPicture === two[0].figmaPicture ? { status: 'loading' } : { status: 'failed', reason: 'No.' })))
      .toEqual(['Figma: your real component, exported from the file.', 'Figma for Shop: could not be exported, so it is drawn from its values. No.']);
    expect(figmaNotes([{ figmaPicture: request('x') }], () => ({ status: 'failed', reason: 'Gone.' }))).toEqual(['Figma: could not be exported, so it is drawn from its values. Gone.']);
  });
});

it('reads the bytes of a kept picture', () => {
  const bytes = Uint8Array.from({ length: 300 }, (_, i) => i % 256);
  expect(pngBytes(`data:image/png;base64,${bytesToBase64(bytes)}`)).toEqual(bytes);
});

describe('picturePng', () => {
  const picture: Picture = { width: 80, height: 40, pad: 10, images: { all: 'data:x' }, notes: [] };
  const canvas = (blob: Blob | null) => {
    const drawImage = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage } as never);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((cb) => cb(blob));
    return drawImage;
  };
  const image = (works: boolean) => vi.stubGlobal('Image', class { onload?: () => void; onerror?: () => void; set src(_: string) { queueMicrotask(() => (works ? this.onload?.() : this.onerror?.())); } });

  it('draws the component with the space around it, at most as large as Figma takes', async () => {
    image(true);
    const drawImage = canvas({ arrayBuffer: async () => new Uint8Array([7]).buffer } as Blob);
    expect(await picturePng(picture)).toEqual({ png: new Uint8Array([7]), width: 100, height: 60 });
    expect(drawImage.mock.calls[0].slice(1)).toEqual([0, 0, 200, 120]);
    await picturePng({ ...picture, width: 4076 });
    expect(drawImage.mock.calls[1][3]).toBe(4096);
  });
  it('fails with a reason', async () => {
    await expect(picturePng({ ...picture, images: {} })).rejects.toThrow('no picture');
    image(false);
    canvas(null);
    await expect(picturePng(picture)).rejects.toThrow('could not be read');
    image(true);
    await expect(picturePng(picture)).rejects.toThrow('could not be saved');
  });
});
