// The Start banner: what the plugin does, said once and drawn once.
import type { ReactNode } from 'react';
import { SCREEN_TITLE } from '../../lib/screenTitle';
import { CELL, glyphAt } from '../canvas/asciiField';
import { cssValues, useCanvasLoop } from '../canvas/useCanvasLoop';
import type { Frame } from '../canvas/useCanvasLoop';

const TONES = ['--cb-glyph-1', '--cb-glyph-2', '--cb-glyph-3', '--cb-glyph-4', '--cb-glyph-5'];
/** More streams than this are too thin to read. */
const MAX_LANES = 5;
/** Free space around a name, in pixels. */
const CLEAR = 2;
const EDGE = 40;

export interface WelcomeBannerProps {
  title: string;
  children: string;
  /** The versions of the code, one stream each. */
  sources: readonly string[];
  actions: ReactNode;
}

interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

/** Where the names stand, measured from the canvas; the characters leave these cells free. */
function nameBoxes(canvas: HTMLCanvasElement): readonly Box[] {
  const field = canvas.getBoundingClientRect();
  return [...(canvas.parentElement?.querySelectorAll('.cobalt-name') ?? [])].map((el) => {
    const box = el.getBoundingClientRect();
    const left = box.left - field.left - CLEAR;
    // Next to the edge there is no room for whole words of characters.
    return { left: left < EDGE ? 0 : left, right: box.right - field.left + CLEAR, top: box.top - field.top - CLEAR, bottom: box.bottom - field.top + CLEAR };
  });
}

const covers = (box: Box, x: number, y: number): boolean => x + CELL.width > box.left && x < box.right && y + CELL.height > box.top && y < box.bottom;

function drawField({ ctx, width, height, seconds }: Frame, lanes: number): void {
  const shape = { cols: Math.floor(width / CELL.width), rows: Math.max(1, Math.floor(height / CELL.height)), lanes };
  const colors = cssValues(ctx.canvas, TONES);
  const top = (height - shape.rows * CELL.height) / 2;
  const names = nameBoxes(ctx.canvas);
  ctx.font = '500 13px "JetBrains Mono", ui-monospace, monospace';
  ctx.textBaseline = 'middle';
  for (let row = 0; row < shape.rows; row += 1) {
    for (let col = 0; col < shape.cols; col += 1) {
      const glyph = glyphAt(col, row, shape, seconds);
      if (!glyph || names.some((box) => covers(box, col * CELL.width, top + row * CELL.height))) continue;
      ctx.fillStyle = colors[glyph.tone];
      ctx.fillText(glyph.char, col * CELL.width, top + (row + 0.5) * CELL.height);
    }
  }
}

export function WelcomeBanner({ title, children, sources, actions }: WelcomeBannerProps): JSX.Element {
  const lanes = sources.slice(0, MAX_LANES);
  const canvas = useCanvasLoop((frame) => drawField(frame, lanes.length));
  return (
    <section data-theme="cobalt" className="cobalt shrink-0">
      <div className="cobalt-text">
        <h1 {...SCREEN_TITLE} className="cobalt-title outline-none">{title}</h1>
        <p className="cobalt-lead">{children}</p>
        <div className="cobalt-keys">{actions}</div>
      </div>
      <div aria-hidden="true" className="cobalt-field">
        <canvas ref={canvas} />
        <div className="cobalt-lanes">{lanes.map((name, i) => <span key={`${name} ${i}`} className="cobalt-name">{name}</span>)}</div>
        <span className="cobalt-name cobalt-name-out">Figma</span>
      </div>
    </section>
  );
}
