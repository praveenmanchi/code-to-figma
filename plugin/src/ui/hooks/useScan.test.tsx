import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { SourceFile } from '../../shared/types';
import type { IntakeResult } from '../lib/intakeSources';
import { AppProvider, useApp } from '../state/AppContext';
import { createFakeBridge } from '../testing/fakeBridge';
import { useScan } from './useScan';

const intake = vi.hoisted(() => ({ zip: vi.fn(), folder: vi.fn(), entries: vi.fn() }));
vi.mock('../lib/intakeSources', () => ({
  fromZipFile: intake.zip, fromFileInput: intake.folder, fromEntries: intake.entries, droppedEntries: (items: unknown) => items,
}));

const code = (name: string): IntakeResult => {
  const file: SourceFile = { path: `src/${name}.tsx`, content: `export function ${name}() { return <button className="h-11">x</button>; }` };
  return { files: [file], rootLabel: name } as IntakeResult;
};
const file = new File([''], 'a.zip');

function deferred<T>() {
  let resolve: (v: T) => void = () => undefined;
  const promise = new Promise<T>((r) => { resolve = r; });
  return { promise, resolve };
}

function setup() {
  const bridge = createFakeBridge({ 'library:local-summary': () => { throw new Error('none'); } });
  const wrapper = ({ children }: { children: ReactNode }) => <AppProvider bridge={bridge}>{children}</AppProvider>;
  const { result } = renderHook(() => ({ scan: useScan(), app: useApp() }), { wrapper });
  const source = (id: string) => result.current.app.state.sources.find((s) => s.id === id);
  const names = (id: string) => {
    const s = source(id)?.state;
    return s?.status === 'ready' ? s.index.components.map((c) => c.name) : s?.status;
  };
  const scan = (id: string): Promise<boolean> => {
    act(() => { result.current.scan.pick(id, [file]); });
    return result.current.scan.scanAll();
  };
  return { result, source, names, scan };
}

describe('useScan', () => {
  it('only remembers a picked folder until the scan', async () => {
    const { result, source, names } = setup();
    intake.folder.mockResolvedValue(code('PromoButton'));
    const picked = new File([''], 'PromoButton.tsx');
    Object.defineProperty(picked, 'webkitRelativePath', { value: 'acme-shop/src/PromoButton.tsx' });
    let id = '';
    act(() => {
      id = result.current.scan.addSource('web');
      result.current.scan.pick(id, [picked]);
      result.current.scan.pick('ios', []);
    });
    expect(id).toBe('web-2');
    expect(source(id)).toMatchObject({ platform: 'web', label: 'Web 2', state: { status: 'picked', rootLabel: 'acme-shop' } });
    expect(names('ios')).toBe('empty');
    expect(intake.folder).not.toHaveBeenCalled();
    let ok = false;
    await act(async () => { ok = await result.current.scan.scanAll(); });
    expect(ok).toBe(true);
    expect(names(id)).toEqual(['PromoButton']);
    act(() => { result.current.scan.renameSource(id, 'Marketing'); });
    expect(source(id)?.label).toBe('Marketing');
    expect(result.current.app.state.mappings.map((m) => m.links.map((l) => l.sourceId))).toEqual([['web-2']]);
  });

  it('takes a dropped folder, and ignores a drop without files', async () => {
    const { result, source, names } = setup();
    intake.entries.mockResolvedValue(code('Chip'));
    act(() => {
      result.current.scan.pickDrop('ios', [] as unknown as DataTransferItemList);
      result.current.scan.pickDrop('web', [{ name: 'acme-web.zip' }] as unknown as DataTransferItemList);
    });
    expect(names('ios')).toBe('empty');
    expect(source('web')?.state).toEqual({ status: 'picked', rootLabel: 'acme-web' });
    await act(async () => { await result.current.scan.scanAll(); });
    expect(names('web')).toEqual(['Chip']);
  });

  it('gives sources added in one tick different ids', () => {
    const { result } = setup();
    let ids: string[] = [];
    act(() => { ids = [result.current.scan.addSource('web'), result.current.scan.addSource('web', ' Shop '), result.current.scan.addSource('ios')]; });
    expect(ids).toEqual(['web-2', 'web-3', 'ios-2']);
    expect(result.current.app.state.sources.slice(3).map((s) => s.label)).toEqual(['Web 2', 'Shop', 'iOS 2']);
  });

  it('keeps only the last scan of a source, whatever finishes last', async () => {
    const { result, names } = setup();
    const slow = deferred<IntakeResult>();
    intake.zip.mockReturnValueOnce(slow.promise).mockResolvedValueOnce(code('Second'));
    act(() => { result.current.scan.pick('web', [file]); });
    await act(async () => {
      const first = result.current.scan.scanAll();
      await result.current.scan.scanAll();
      slow.resolve(code('First'));
      await first;
    });
    expect(names('web')).toEqual(['Second']);
  });

  it('drops the result of a source that was cleared, or removed and re-added, meanwhile', async () => {
    const { result, names } = setup();
    const a = deferred<IntakeResult>();
    const b = deferred<IntakeResult>();
    intake.zip.mockReturnValueOnce(a.promise).mockReturnValueOnce(b.promise);
    let id = '';
    let runs: Promise<boolean> = Promise.resolve(true);
    act(() => {
      id = result.current.scan.addSource('web');
      result.current.scan.pick('web', [file]);
      result.current.scan.pick(id, [file]);
    });
    act(() => { runs = result.current.scan.scanAll(); });
    act(() => { result.current.scan.clear('web'); result.current.scan.removeSource(id); });
    act(() => { expect(result.current.scan.addSource('web')).toBe(id); });
    await act(async () => { a.resolve(code('Old')); b.resolve(code('Old')); await runs; });
    expect(names('web')).toBe('empty');
    expect(names(id)).toBe('empty');
  });

  it('drops the result of a source another component removed', async () => {
    const { result, source } = setup();
    const a = deferred<IntakeResult>();
    intake.zip.mockReturnValueOnce(a.promise);
    let id = '';
    let run: Promise<boolean> = Promise.resolve(true);
    act(() => { id = result.current.scan.addSource('web'); });
    act(() => { result.current.scan.pick(id, [file]); });
    act(() => { run = result.current.scan.scanAll(); });
    act(() => { result.current.app.dispatch({ type: 'source-remove', id }); });
    await act(async () => { a.resolve(code('Old')); await run; });
    expect(source(id)).toBeUndefined();
  });

  it('reports failures, also on the next scan, and ignores unknown sources', async () => {
    const { source, scan } = setup();
    intake.zip.mockRejectedValueOnce(new Error('Bad zip')).mockResolvedValueOnce({ files: [], rootLabel: 'x' });
    let ok = true;
    const first = scan('ios');
    await act(async () => { ok = await first; });
    expect(ok).toBe(false);
    expect(source('ios')?.state).toEqual({ status: 'error', message: 'Bad zip' });
    const second = scan('ios');
    await act(async () => { await second; });
    expect(source('ios')?.state).toMatchObject({ status: 'error', message: expect.stringMatching(/No supported source files/) });
    const unknown = scan('nope');
    await act(async () => { await unknown; });
    expect(source('nope')).toBeUndefined();
  });
});
