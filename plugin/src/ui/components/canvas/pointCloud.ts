// The scan's picture: one plate of measured points per code folder, with the folder's name in it, behind each other because the
// scan lines up the components that belong together.
import { hash } from './noise';

/** Half the width and height of a plate, and the radius of its corners. */
export const PLATE = { x: 1.7, y: 0.56, radius: 0.3 } as const;
const EDGE_POINTS = 1500;
const FACE_POINTS = 900;
const LAYER_GAP = 0.8;
/** How far each plate stands below the one in front of it, so that every name stays free. */
export const LAYER_STEP = 0.5;

export interface CloudPoint {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** The plate it is on. */
  readonly layer: number;
  readonly part: 'edge' | 'face' | 'name';
}

export interface Spot {
  readonly x: number;
  readonly y: number;
}

/** A point on the rounded outline, `t` from 0 to 1 around it. */
export function outlineAt(t: number): Spot {
  const { x: hx, y: hy, radius: r } = PLATE;
  const [w, h, arc] = [2 * (hx - r), 2 * (hy - r), (Math.PI / 2) * r];
  let d = (((t % 1) + 1) % 1) * (2 * w + 2 * h + 4 * arc);
  const corners = [{ x: hx - r, y: -hy + r, from: -90 }, { x: hx - r, y: hy - r, from: 0 }, { x: -hx + r, y: hy - r, from: 90 }, { x: -hx + r, y: -hy + r, from: 180 }];
  const sides = [w, h, w, h];
  for (let i = 0; i < 4; i += 1) {
    if (d <= sides[i]) return [{ x: -w / 2 + d, y: -hy }, { x: hx, y: -h / 2 + d }, { x: w / 2 - d, y: hy }, { x: -hx, y: h / 2 - d }][i];
    d -= sides[i];
    if (d <= arc) {
      const angle = (corners[i].from + (d / arc) * 90) * (Math.PI / 180);
      return { x: corners[i].x + r * Math.cos(angle), y: corners[i].y + r * Math.sin(angle) };
    }
    d -= arc;
  }
  return { x: -w / 2, y: -hy };
}

/** `names`: the spots of the letters on each plate, in the plate's own units. */
export function buildCloud(names: readonly (readonly Spot[])[]): CloudPoint[] {
  const middle = (names.length - 1) / 2;
  return names.flatMap((letters, layer) => {
    const z = (middle - layer) * LAYER_GAP;
    const down = (layer - middle) * LAYER_STEP;
    const near = (n: number, seed: number): number => (hash(n, layer * 13 + seed) - 0.5) * 0.035;
    const edge = Array.from({ length: EDGE_POINTS }, (_, n): CloudPoint => {
      const spot = outlineAt(n / EDGE_POINTS);
      return { x: spot.x + near(n, 1), y: down + spot.y + near(n, 2), z: z + near(n, 3), layer, part: 'edge' };
    });
    const face = Array.from({ length: FACE_POINTS }, (_, n): CloudPoint => ({
      x: (hash(n, layer + 40) - 0.5) * 2 * (PLATE.x - 0.08), y: down + (hash(n, layer + 80) - 0.5) * 2 * (PLATE.y - 0.08), z: z + near(n, 4), layer, part: 'face',
    }));
    return [...edge, ...face, ...letters.map((s, n): CloudPoint => ({ x: s.x + near(n, 5) / 2, y: down + s.y + near(n, 6) / 2, z: z + near(n, 7), layer, part: 'name' }))];
  });
}

export interface View {
  readonly yaw: number;
  readonly pitch: number;
}

/** A slow swing that never turns the names away: 70 seconds there and back. */
export const viewAt = (seconds: number): View => ({ yaw: -0.52 + 0.24 * Math.sin((seconds / 70) * Math.PI * 2), pitch: 0.2 });

export interface Projected {
  readonly x: number;
  readonly y: number;
  /** Larger is nearer; 1 in the middle of the cloud. */
  readonly near: number;
}

const DISTANCE = 6;

/** The projection for one view; its angles are worked out once for all points. */
export function projector({ yaw, pitch }: View): (point: Pick<CloudPoint, 'x' | 'y' | 'z'>) => Projected {
  const [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch)];
  return ({ x, y, z }) => {
    const rx = x * cy + z * sy;
    const rz = -x * sy + z * cy;
    const near = DISTANCE / (DISTANCE - (y * sp + rz * cp));
    return { x: rx * near, y: (y * cp - rz * sp) * near, near };
  };
}

const SWEEP_SECONDS = 7;

/** Where the sweep is, from -1 to 1: at the progress of a running scan, else passing slowly. */
export function sweepAt(seconds: number, progress: number | undefined): number {
  const t = progress ?? (seconds % SWEEP_SECONDS) / SWEEP_SECONDS;
  const eased = progress === undefined ? t * t * (3 - 2 * t) : t;
  return -1.15 + 2.3 * Math.min(1, Math.max(0, eased));
}
