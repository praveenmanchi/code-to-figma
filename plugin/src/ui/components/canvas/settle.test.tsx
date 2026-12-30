// The pictures of Start and Scan: they play for a few seconds and then stand still.
import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ScanCloud } from '../organisms/ScanCloud';
import { WelcomeBanner } from '../organisms/WelcomeBanner';
import { nextClock } from './useCanvasLoop';

const ctx = {
  setTransform: vi.fn(), clearRect: vi.fn(), fillText: vi.fn(), fillRect: vi.fn(),
  measureText: () => ({ width: 20 }),
  getImageData: (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * Math.ceil(h) * 4).fill(255) }),
};
let see: (visible: boolean) => void = () => undefined;
let resized: () => void = () => undefined;
let waiting: FrameRequestCallback | undefined;
let now = 0;
let less = false;
let lessChanged: () => void = () => undefined;

/** Runs the frames of `ms` milliseconds; returns how many were drawn. */
function play(ms: number): number {
  const before = ctx.clearRect.mock.calls.length;
  for (const end = now + ms; now < end && waiting; ) {
    now += 34;
    const frame = waiting;
    waiting = undefined;
    act(() => frame(now));
  }
  return ctx.clearRect.mock.calls.length - before;
}

beforeEach(() => {
  [waiting, now, less] = [undefined, 0, false];
  vi.stubGlobal('ResizeObserver', class { constructor(callback: () => void) { resized = callback; } observe = (): void => undefined; disconnect = (): void => undefined; });
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: (entries: { isIntersecting: boolean }[]) => void) { see = (isIntersecting) => callback([{ isIntersecting }]); }
    observe = (): void => undefined;
    disconnect = (): void => undefined;
  });
  vi.stubGlobal('matchMedia', () => ({ get matches() { return less; }, addEventListener: (_: string, changed: () => void) => { lessChanged = changed; }, removeEventListener: () => undefined }));
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { waiting = callback; return 7; });
  vi.stubGlobal('cancelAnimationFrame', () => { waiting = undefined; });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function get(this: HTMLCanvasElement) { return { ...ctx, canvas: this } as never; });
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 320, height: 160 } as DOMRect);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

const banner = <WelcomeBanner title="Title" sources={['iOS', 'Web']} actions={null}>Text</WelcomeBanner>;
const cloud = (progress?: number): JSX.Element => <ScanCloud layers={[{ name: 'iOS', found: false }]} progress={progress} />;

describe('a picture', () => {
  it('stops by itself after about 5 seconds, with something drawn', () => {
    render(banner);
    see(true);
    expect(play(4500)).toBeGreaterThan(100);
    play(2000);
    ctx.fillText.mockClear();
    expect(waiting).toBeUndefined();
    act(() => resized());
    expect(ctx.fillText.mock.calls.length).toBeGreaterThan(50);
  });

  it('plays again when the pointer is on it', () => {
    const { container } = render(banner);
    see(true);
    play(8000);
    expect(waiting).toBeUndefined();
    fireEvent.pointerEnter(container.querySelector('.cobalt-field')!);
    expect(play(8000)).toBeGreaterThan(100);
    expect(waiting).toBeUndefined();
  });

  it('keeps moving while a scan runs, and settles after it', () => {
    const { rerender } = render(cloud());
    see(true);
    play(8000);
    expect(waiting).toBeUndefined();
    rerender(cloud(0.2));
    play(20_000);
    expect(waiting).toBeDefined();
    rerender(cloud());
    play(8000);
    expect(waiting).toBeUndefined();
  });

  it('draws new data when it has settled', () => {
    const { rerender } = render(cloud());
    see(true);
    play(8000);
    ctx.clearRect.mockClear();
    rerender(<ScanCloud layers={[{ name: 'iOS', found: true }]} />);
    expect(ctx.clearRect).toHaveBeenCalled();
    expect(waiting).toBeUndefined();
  });

  it('stands still as soon as less motion is wanted, also during a scan', () => {
    render(cloud(0.5));
    see(true);
    play(500);
    less = true;
    ctx.clearRect.mockClear();
    act(() => lessChanged());
    expect(waiting).toBeUndefined();
    expect(ctx.clearRect).toHaveBeenCalledTimes(1);
    less = false;
    act(() => lessChanged());
    expect(waiting).toBeDefined();
  });
});

describe('nextClock', () => {
  it('slows down before it stops', () => {
    expect(nextClock({ seconds: 1, left: 4000 }, 100, false)).toEqual({ seconds: 1.1, left: 3900 });
    expect(nextClock({ seconds: 1, left: 90 }, 100, false).seconds).toBeCloseTo(1.01);
  });
  it('does not run out while work is shown', () => {
    expect(nextClock({ seconds: 1, left: 0 }, 100, true)).toEqual({ seconds: 1.1, left: 900 });
  });
});
