// The code folders as plates of measured points. A folder that has been read is outlined in the found colour.
import { useEffect, useState } from 'react';
import { buildCloud, PLATE, projector, sweepAt, viewAt } from '../canvas/pointCloud';
import type { CloudPoint } from '../canvas/pointCloud';
import { letterSpots } from '../canvas/letters';
import { cssValues, useCanvasLoop } from '../canvas/useCanvasLoop';
import type { Frame } from '../canvas/useCanvasLoop';

export interface ScanLayer {
  readonly name: string;
  /** The folder has been read. */
  readonly found: boolean;
}

export interface ScanCloudProps {
  layers: readonly ScanLayer[];
  /** 0 to 1 while a scan runs. */
  progress?: number;
}

/** More plates than this hide each other. */
const MAX_LAYERS = 5;
const COLORS = ['--vt-point-lo', '--vt-point-mid', '--vt-point-hi', '--c2f-accent'];
const [LOW, MIDDLE, HIGH, FOUND] = [0, 1, 2, 3];
const SWEEP_WIDTH = 0.07;

function colorOf(point: CloudPoint, found: boolean, distance: number): number {
  if (Math.abs(distance) < SWEEP_WIDTH) return HIGH;
  if (point.part === 'edge') return found ? FOUND : MIDDLE;
  return point.part === 'name' ? HIGH : LOW;
}

function drawCloud({ ctx, width, height, seconds }: Frame, cloud: readonly CloudPoint[], layers: readonly ScanLayer[], progress: number | undefined): void {
  const colors = cssValues(ctx.canvas, COLORS);
  const project = projector(viewAt(seconds));
  const sweep = sweepAt(seconds, progress) * PLATE.x;
  const unit = Math.min(width / 4.6, height / (1.5 + layers.length * 0.72));
  // One pass per colour, so that the canvas changes colour four times instead of thousands.
  const passes: CloudPoint[][] = [[], [], [], []];
  for (const p of cloud) {
    const distance = (p.x - sweep) / PLATE.x;
    passes[colorOf(p, layers[p.layer]?.found ?? false, distance)].push(p);
  }
  passes.forEach((points, i) => {
    ctx.fillStyle = colors[i];
    for (const p of points) {
      const { x, y, near } = project(p);
      const side = (p.part === 'face' ? 1 : 1.25) * near * near;
      ctx.globalAlpha = Math.min(1, 0.45 + (near - 0.75) * 1.3);
      ctx.fillRect(width / 2 + x * unit, height / 2 + y * unit, side, side);
    }
  });
  ctx.globalAlpha = 1;
}

/** The points of the names; drawn again when the bundled font has loaded. */
function useCloud(names: readonly string[]): readonly CloudPoint[] {
  const key = names.join('\n');
  const [cloud, setCloud] = useState<readonly CloudPoint[]>([]);
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return undefined;
    let current = true;
    const build = (): void => { if (current) setCloud(buildCloud(key.split('\n').map(letterSpots))); };
    build();
    void document.fonts?.load('500 44px "Geologica"').then(build, () => undefined);
    return () => { current = false; };
  }, [key]);
  return cloud;
}

export function ScanCloud({ layers, progress }: ScanCloudProps): JSX.Element {
  const shown = layers.slice(0, MAX_LAYERS);
  const cloud = useCloud(shown.map((l) => l.name));
  const canvas = useCanvasLoop((frame) => drawCloud(frame, cloud, shown, progress), progress !== undefined);
  return <div aria-hidden="true" className="scan-cloud"><canvas ref={canvas} /></div>;
}
