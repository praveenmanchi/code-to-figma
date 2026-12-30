// Draws on a canvas about 30 times a second while it is on screen, for a few seconds. Then the picture settles, so that nothing
// moves beside the text for good. It plays again when the pointer is on it. With reduced motion it is one still picture.
import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

const FRAME_MS = 1000 / 30;
/** How long it plays by itself. */
const PLAY_MS = 5000;
/** The last part of that, in which it slows down. */
const EASE_MS = 900;
/** The moment shown when nothing moves: well into the movement, so that the still looks composed. */
const STILL_SECONDS = 4;
/** Lets it end near the composed moment: the sweep of the scan passes every 7 seconds. */
const START_SECONDS = STILL_SECONDS + 7 - (PLAY_MS - EASE_MS / 2) / 1000;
/** A longer gap between two frames is a pause, not movement. */
const MAX_STEP_MS = 100;
const MAX_PIXEL_RATIO = 2;

export interface Frame {
  readonly ctx: CanvasRenderingContext2D;
  readonly width: number;
  readonly height: number;
  readonly seconds: number;
}

/** CSS custom properties as the canvas needs them: resolved where the canvas stands. */
export const cssValues = (el: Element, names: readonly string[]): string[] => {
  const style = getComputedStyle(el);
  return names.map((n) => style.getPropertyValue(n).trim());
};

const pixelRatio = (): number => Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);

function fit(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): { readonly width: number; readonly height: number; readonly ratio: number } {
  const { width, height } = canvas.getBoundingClientRect();
  const ratio = pixelRatio();
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { width, height, ratio };
}

export interface Loop {
  stop: () => void;
  /** New data: draws it when nothing moves, and starts moving when there is work to show. */
  refresh: () => void;
}

const NOTHING: Loop = { stop: () => undefined, refresh: () => undefined };

export interface Picture {
  readonly draw: (frame: Frame) => void;
  /** While true it keeps moving, because it shows work that really runs. */
  readonly busy?: () => boolean;
}

interface Clock {
  readonly seconds: number;
  /** Time left to play. */
  readonly left: number;
}

/** The clock one frame later. It runs slower towards the end instead of stopping at once. */
export function nextClock({ seconds, left }: Clock, step: number, busy: boolean): Clock {
  const speed = busy ? 1 : Math.min(1, Math.max(0, left) / EASE_MS);
  return { seconds: seconds + (step * speed) / 1000, left: busy ? Math.max(left, EASE_MS) : left - step };
}

/** Reports a new size, another screen with other pixels, and the font of the characters, which no text on the page asks for. */
function watchSurface(canvas: HTMLCanvasElement, changed: () => void, ratio: () => number): () => void {
  const observer = new ResizeObserver(changed);
  observer.observe(canvas);
  const moved = (): void => { if (pixelRatio() !== ratio()) changed(); };
  window.addEventListener('resize', moved);
  void document.fonts?.load('500 13px "JetBrains Mono"').then(changed, () => undefined);
  return () => {
    observer.disconnect();
    window.removeEventListener('resize', moved);
  };
}

/** What decides whether the picture may move: being on screen, the wish for less motion, and the pointer. */
function watchMotion(canvas: HTMLCanvasElement, on: { readonly change: () => void; readonly replay: () => void }): { readonly allowed: () => boolean; readonly still: () => boolean; readonly stop: () => void } {
  const less = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const area = canvas.parentElement ?? canvas;
  let visible = false;
  const seen = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1]?.isIntersecting ?? false;
    on.change();
  });
  seen.observe(canvas);
  less?.addEventListener?.('change', on.change);
  area.addEventListener('pointerenter', on.replay);
  return {
    allowed: () => visible && !less?.matches,
    still: () => less?.matches ?? false,
    stop: () => {
      visible = false;
      seen.disconnect();
      less?.removeEventListener?.('change', on.change);
      area.removeEventListener('pointerenter', on.replay);
    },
  };
}

/** Calls `tick` for every frame while `wanted` says so; `update` looks at it again. */
function frameLoop(wanted: () => boolean, tick: (step: number) => void): { readonly update: () => void; readonly running: () => boolean } {
  let request: number | undefined;
  let last: number | undefined;
  const next = (now: number): void => {
    request = wanted() ? requestAnimationFrame(next) : undefined;
    if (last !== undefined && now - last < FRAME_MS - 2) return;
    const step = Math.min(MAX_STEP_MS, now - (last ?? now));
    last = now;
    tick(step);
  };
  const update = (): void => {
    if (wanted() === (request !== undefined)) return;
    if (request !== undefined) cancelAnimationFrame(request);
    last = undefined;
    request = request === undefined ? requestAnimationFrame(next) : undefined;
  };
  return { update, running: () => request !== undefined };
}

export function runLoop(canvas: HTMLCanvasElement, { draw, busy = () => false }: Picture): Loop {
  // Without these (in tests, or a very old window) the picture is left out: it is only decoration.
  if (typeof ResizeObserver === 'undefined' || typeof IntersectionObserver === 'undefined') return NOTHING;
  const ctx = canvas.getContext('2d');
  if (!ctx) return NOTHING;
  let size = fit(canvas, ctx);
  let clock: Clock = { seconds: START_SECONDS, left: PLAY_MS };
  const paint = (): void => {
    if (size.width < 1 || size.height < 1) return;
    ctx.clearRect(0, 0, size.width, size.height);
    draw({ ctx, width: size.width, height: size.height, seconds: motion.still() ? STILL_SECONDS : clock.seconds });
  };
  const refit = (): void => {
    size = fit(canvas, ctx);
    paint();
  };
  const frames = frameLoop(() => motion.allowed() && (clock.left > 0 || busy()), (step) => {
    clock = nextClock(clock, step, busy());
    if (pixelRatio() === size.ratio) paint();
    else refit();
  });
  const refresh = (): void => {
    frames.update();
    // Out of view in the middle of the movement: the next frame shows the new data.
    if (!frames.running() && (motion.still() || clock.left <= 0)) paint();
  };
  const replay = (): void => {
    clock = { ...clock, left: PLAY_MS };
    frames.update();
  };
  const motion = watchMotion(canvas, { change: refresh, replay });
  const unwatch = watchSurface(canvas, refit, () => size.ratio);
  const stop = (): void => {
    motion.stop();
    frames.update();
    unwatch();
  };
  return { stop, refresh };
}

/** `draw` may change between renders without restarting the movement. */
export function useCanvasLoop(draw: (frame: Frame) => void, busy = false): RefObject<HTMLCanvasElement> {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef({ draw, busy });
  latest.current = { draw, busy };
  const loop = useRef<Loop>(NOTHING);
  useEffect(() => {
    if (!canvas.current) return undefined;
    loop.current = runLoop(canvas.current, { draw: (frame) => latest.current.draw(frame), busy: () => latest.current.busy });
    return () => loop.current.stop();
  }, []);
  useEffect(() => loop.current.refresh());
  return canvas;
}
