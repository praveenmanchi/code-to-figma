import { PLATE } from './pointCloud';
import type { Spot } from './pointCloud';

const HEIGHT = 48;
const FONT = '500 44px "Geologica", ui-sans-serif, system-ui, sans-serif';
/** Room for a name on its plate, in the plate's units. */
const ROOM = { width: PLATE.x * 1.5, height: PLATE.y * 0.8 } as const;
/** Names stand low on their plate: the upper part of a plate is behind the one in front. */
const LOW = PLATE.y * 0.42;

/** Samples the letters of a name as spots in the middle of a plate. Empty where text cannot be drawn. */
export function letterSpots(name: string): Spot[] {
  const canvas = document.createElement('canvas');
  const measure = canvas.getContext('2d', { willReadFrequently: true });
  if (!measure || name.trim() === '') return [];
  measure.font = FONT;
  const width = Math.ceil(measure.measureText(name).width) + 4;
  canvas.width = width;
  canvas.height = HEIGHT * 1.4;
  const ctx = measure;
  ctx.font = FONT;
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 2, canvas.height / 2);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const unit = Math.min(ROOM.width / width, ROOM.height / HEIGHT);
  const spots: Spot[] = [];
  for (let y = 0; y < canvas.height; y += 1) {
    for (let x = y % 2; x < width; x += 2) {
      if (data[(y * width + x) * 4 + 3] > 120) spots.push({ x: (x - width / 2) * unit, y: LOW + (y - canvas.height / 2) * unit });
    }
  }
  return spots;
}
