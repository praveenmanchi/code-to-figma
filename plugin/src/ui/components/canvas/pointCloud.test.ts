import { describe, expect, it } from 'vitest';
import { buildCloud, LAYER_STEP, outlineAt, PLATE, projector, sweepAt, viewAt } from './pointCloud';

describe('outlineAt', () => {
  it('stays on the edge of the plate, all the way round', () => {
    for (let i = 0; i < 200; i += 1) {
      const { x, y } = outlineAt(i / 200);
      expect(Math.abs(x)).toBeLessThanOrEqual(PLATE.x + 1e-9);
      expect(Math.abs(y)).toBeLessThanOrEqual(PLATE.y + 1e-9);
      expect(Math.abs(x) > PLATE.x - PLATE.radius - 1e-9 || Math.abs(y) > PLATE.y - 1e-9).toBe(true);
    }
  });

  it('closes', () => {
    const [start, end] = [outlineAt(0), outlineAt(0.99999)];
    expect(Math.hypot(start.x - end.x, start.y - end.y)).toBeLessThan(0.01);
    expect(outlineAt(1)).toEqual(start);
  });
});

describe('buildCloud', () => {
  it('makes one plate per folder, each lower and further back, with its name on it', () => {
    const cloud = buildCloud([[{ x: 0, y: 0 }], [{ x: 0.1, y: 0 }, { x: 0.2, y: 0 }]]);
    const names = cloud.filter((p) => p.part === 'name');
    expect(names.map((p) => p.layer)).toEqual([0, 1, 1]);
    expect(names[1].y - names[0].y).toBeCloseTo(LAYER_STEP, 1);
    expect(names[1].z).toBeLessThan(names[0].z);
  });

  it('is empty without folders', () => expect(buildCloud([])).toEqual([]));
});

describe('projector', () => {
  it('draws near points larger than far ones and keeps the middle in place', () => {
    const view = { yaw: 0, pitch: 0 };
    expect(projector(view)({ x: 0, y: 0, z: 0 })).toEqual({ x: 0, y: 0, near: 1 });
    expect(projector(view)({ x: 1, y: 0, z: 1 }).near).toBeGreaterThan(projector(view)({ x: 1, y: 0, z: -1 }).near);
  });

  it('swings without turning the names away', () => {
    for (let t = 0; t < 70; t += 5) expect(Math.abs(viewAt(t).yaw)).toBeLessThan(1);
  });
});

describe('sweepAt', () => {
  it('follows the progress of a scan', () => {
    expect(sweepAt(99, 0)).toBeCloseTo(-1.15);
    expect(sweepAt(99, 0.5)).toBeCloseTo(0);
    expect(sweepAt(99, 2)).toBeCloseTo(1.15);
  });

  it('passes again and again without one', () => {
    expect(sweepAt(3.5, undefined)).toBeCloseTo(0);
    expect(sweepAt(7, undefined)).toBeCloseTo(sweepAt(0, undefined));
  });
});
