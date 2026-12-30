// The banner's picture of what the plugin does: one stream of loose code characters per version of the code comes in from the
// left, passes the line in the middle, and leaves as even rows of equal blocks.
import { hash, noise } from './noise';

export const CELL = { width: 8, height: 16 } as const;

export interface Glyph {
  readonly char: string;
  /** 0 (faintest) to 4 (darkest). */
  readonly tone: number;
}

export interface FieldShape {
  readonly cols: number;
  readonly rows: number;
  /** Number of streams. */
  readonly lanes: number;
}

/** From thin to dense. */
const LOOSE = ['.', ':', ';', '/', '=', '(', ')', '<', '>', '{', '}', '#'] as const;
const BLOCK = 7;
const GAP = 2;
const SPEED = 5;
/** Columns over which the streams grow from nothing at the left edge. */
const LEAD = 9;

export const spineOf = (cols: number): number => Math.floor(cols * 0.52);

/** How far a row is from the middle of its stream: 0 in the middle, 1 at the edge. `drift` moves the middle. */
function offCentre(row: number, { rows, lanes }: FieldShape, drift: number): { readonly lane: number; readonly off: number } {
  const position = ((row + 0.5) / rows) * lanes;
  const lane = Math.min(lanes - 1, Math.floor(position));
  return { lane, off: Math.abs(position - lane - 0.5 - drift) * 2 };
}

function loose(col: number, row: number, shape: FieldShape, seconds: number): Glyph | undefined {
  const toGo = 1 - col / spineOf(shape.cols);
  const { lane } = offCentre(row, shape, 0);
  const drift = (noise(col * 0.09 - seconds * 0.5, lane * 9.7) - 0.5) * 0.9 * toGo;
  const { off } = offCentre(row, shape, drift);
  const moved = col - Math.floor(seconds * SPEED);
  const density = (1 - off * (0.75 + 0.35 * (1 - toGo))) * (0.35 + 0.9 * noise(col * 0.22 - seconds * 1.1, row * 0.7 + lane * 5)) * Math.min(1, (col + 1) / LEAD);
  if (density < 0.16) return undefined;
  const level = Math.min(1, density * 1.15);
  const pick = Math.min(LOOSE.length - 1, Math.floor(level * LOOSE.length * (0.6 + 0.5 * hash(moved, row))));
  return { char: LOOSE[pick], tone: Math.min(4, Math.floor(level * 4.6)) };
}

function settled(col: number, row: number, shape: FieldShape, seconds: number): Glyph | undefined {
  const { lane, off } = offCentre(row, shape, 0);
  if (off > 0.62) return undefined;
  const along = col - spineOf(shape.cols) - 2;
  if (along < 0 || along % (BLOCK + GAP) >= BLOCK) return undefined;
  const block = Math.floor(along / (BLOCK + GAP));
  // Only whole blocks: the last one is left out when it would be cut.
  if (spineOf(shape.cols) + 2 + block * (BLOCK + GAP) + BLOCK > shape.cols) return undefined;
  // One value at a time travels to the end of its row.
  const live = Math.floor(seconds * 1.4 + lane * 2.3) % 9;
  return block === live ? { char: '#', tone: 4 } : { char: '=', tone: 1 + ((block + lane) % 2) };
}

/** What stands in a cell; undefined for an empty one. */
export function glyphAt(col: number, row: number, shape: FieldShape, seconds: number): Glyph | undefined {
  const spine = spineOf(shape.cols);
  if (col === spine) return { char: '|', tone: 3 };
  return col < spine ? loose(col, row, shape, seconds) : settled(col, row, shape, seconds);
}
