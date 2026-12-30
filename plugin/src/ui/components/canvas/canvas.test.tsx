// The drawing itself, on a stand-in for the canvas: jsdom has none.
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ScanCloud } from '../organisms/ScanCloud';
import { WelcomeBanner } from '../organisms/WelcomeBanner';

const ctx = {
  setTransform: vi.fn(), clearRect: vi.fn(), fillText: vi.fn(), fillRect: vi.fn(),
  measureText: () => ({ width: 20 }),
  getImageData: (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * Math.ceil(h) * 4).fill(255) }),
};
let see: (visible: boolean) => void = () => undefined;
let frame: FrameRequestCallback | undefined;
const stopped = vi.fn();
const gone = vi.fn();

function stub(reducedMotion: boolean): void {
  vi.stubGlobal('ResizeObserver', class { observe = (): void => undefined; disconnect = gone; });
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: (entries: { isIntersecting: boolean }[]) => void) { see = (isIntersecting) => callback([{ isIntersecting }]); }
    observe = (): void => undefined;
    disconnect = gone;
  });
  vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }));
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frame = callback; return 7; });
  vi.stubGlobal('cancelAnimationFrame', stopped);
  Object.defineProperty(document, 'fonts', { configurable: true, value: { ready: Promise.resolve(), load: () => Promise.resolve([]) } });
}

beforeEach(() => {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function get(this: HTMLCanvasElement) { return { ...ctx, canvas: this } as never; });
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 320, height: 160 } as DOMRect);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  Reflect.deleteProperty(document, 'fonts');
  frame = undefined;
});

const banner = <WelcomeBanner title="Title" sources={['iOS', 'Web']} actions={<button type="button">Go</button>}>Text</WelcomeBanner>;

describe('canvas pictures', () => {
  it('move while they are on screen, and stop when they are not', () => {
    stub(false);
    const { unmount } = render(banner);
    expect(ctx.fillText).not.toHaveBeenCalled();
    see(true);
    frame?.(1000);
    expect(ctx.fillText).toHaveBeenCalled();
    see(false);
    expect(stopped).toHaveBeenCalledWith(7);
    unmount();
    expect(gone).toHaveBeenCalledTimes(2);
  });

  it('are one still picture when less motion is wanted', async () => {
    stub(true);
    render(banner);
    see(true);
    expect(frame).toBeUndefined();
    await act(async () => { await Promise.resolve(); });
    expect(ctx.fillText).toHaveBeenCalled();
  });

  it('draws the still again when the folders are read', () => {
    stub(true);
    const cloud = (found: boolean): JSX.Element => <ScanCloud layers={[{ name: 'iOS', found }]} />;
    const { rerender } = render(cloud(false));
    const before = ctx.fillRect.mock.calls.length;
    rerender(cloud(true));
    expect(ctx.fillRect.mock.calls.length).toBeGreaterThan(before);
  });

  it('fits itself again on a screen with other pixels', () => {
    stub(false);
    vi.stubGlobal('devicePixelRatio', 1);
    const { container } = render(banner);
    const canvas = container.querySelector('canvas');
    expect(canvas?.width).toBe(320);
    see(true);
    vi.stubGlobal('devicePixelRatio', 2);
    frame?.(1000);
    expect(canvas?.width).toBe(640);
  });

  it('draws the folders of the scan as points', async () => {
    stub(false);
    render(<ScanCloud layers={[{ name: 'iOS', found: true }, { name: 'Web', found: false }]} progress={0.5} />);
    await act(async () => { await Promise.resolve(); });
    see(true);
    frame?.(1000);
    expect(ctx.fillRect.mock.calls.length).toBeGreaterThan(4000);
  });

  it('leaves the picture out where nothing can be drawn, and keeps the words', () => {
    render(<>{banner}<ScanCloud layers={[]} /></>);
    expect(screen.getByRole('heading', { level: 1, name: 'Title' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go' })).toBeInTheDocument();
  });
});
