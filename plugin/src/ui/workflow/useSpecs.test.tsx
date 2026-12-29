import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { ModeTarget } from '../../shared/messages';
import type { FigmaComponentSpec } from '../../shared/spec';
import type { FigmaComponentSummary } from '../../shared/types';
import type { FigmaData } from '../services/figmaData';
import { useSpecs } from './useSpecs';

const figma = { key: 'k', nodeId: '1:1', name: 'Button' } as FigmaComponentSummary;
const mt: ModeTarget = { collectionId: 'c', modeId: 'm' };
const spec = (note: string) => ({ note }) as unknown as FigmaComponentSpec;
const data = (inspect: FigmaData['inspect']): FigmaData => ({
  catalog: vi.fn(), inspect, render: vi.fn(), usage: vi.fn(), apply: vi.fn(), placeReport: vi.fn(), invalidate: vi.fn(),
});

describe('useSpecs (#22)', () => {
  it('ignores a load from the previous data source that settles after the new one', async () => {
    let releaseOld: (s: FigmaComponentSpec) => void = () => undefined;
    const oldSource = data(() => new Promise((resolve) => { releaseOld = resolve; }));
    const newSource = data(async () => spec('new'));
    const { result, rerender } = renderHook(({ fd }) => useSpecs(fd), { initialProps: { fd: oldSource } });
    act(() => void result.current.ensure(figma, mt));
    expect(result.current.get('k', mt).status).toBe('loading');
    rerender({ fd: newSource });
    expect(result.current.get('k', mt).status).toBe('idle');
    await act(async () => { await result.current.ensure(figma, mt); });
    expect(result.current.get('k', mt)).toEqual({ status: 'ready', value: spec('new') });
    await act(async () => { releaseOld(spec('old')); await Promise.resolve(); });
    expect(result.current.get('k', mt)).toEqual({ status: 'ready', value: spec('new') });
  });

  it('reset() drops cached specs so they are inspected again', async () => {
    const inspect = vi.fn(async () => spec('x'));
    const fd = data(inspect);
    const { result } = renderHook(() => useSpecs(fd));
    await act(async () => { await result.current.ensure(figma, mt); });
    act(() => result.current.reset());
    expect(result.current.get('k', mt).status).toBe('idle');
    await act(async () => { await result.current.ensure(figma, mt); });
    expect(inspect).toHaveBeenCalledTimes(2);
  });

  it('asks again after a failed load', async () => {
    const inspect = vi.fn(async () => spec('ok')).mockRejectedValueOnce(new Error('Gone'));
    const fd = data(inspect);
    const { result } = renderHook(() => useSpecs(fd));
    await act(async () => { await result.current.ensure(figma, mt).catch(() => undefined); });
    expect(result.current.get('k', mt)).toEqual({ status: 'error', error: 'Gone' });
    await act(async () => { await result.current.ensure(figma, mt); });
    expect(result.current.get('k', mt)).toEqual({ status: 'ready', value: spec('ok') });
  });
});
