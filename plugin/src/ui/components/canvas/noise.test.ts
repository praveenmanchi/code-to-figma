import { describe, expect, it } from 'vitest';
import { hash, noise } from './noise';

describe('noise', () => {
  it('gives the same number for the same place, between 0 and 1', () => {
    for (let i = -20; i < 20; i += 1) {
      const value = noise(i * 0.37, i * 1.3);
      expect(value).toBe(noise(i * 0.37, i * 1.3));
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
    }
  });

  it('meets the hash on whole numbers and changes little in between', () => {
    expect(noise(3, 4)).toBeCloseTo(hash(3, 4));
    expect(Math.abs(noise(3.01, 4) - noise(3, 4))).toBeLessThan(0.01);
  });
});
