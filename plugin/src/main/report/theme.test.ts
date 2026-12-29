import { describe, expect, it } from 'vitest';
import { formatDate, rgb, startX, STATUS_TONES } from './theme';

describe('theme helpers', () => {
  it('converts hex to Figma RGB and falls back to grey', () => {
    expect(rgb('#0066FF')).toEqual({ r: 0, g: 0.4, b: 1 });
    expect(rgb('nonsense')).toEqual({ r: 0.5, g: 0.5, b: 0.5 });
  });
  it('formats ISO dates and passes other text through', () => {
    expect(formatDate('2026-12-24T10:00:00Z')).toBe('2026-12-24');
    expect(formatDate('yesterday')).toBe('yesterday');
  });
  it('starts right of existing content with an 80px gap', () => {
    expect(startX([])).toBe(0);
    expect(startX([{ x: 0, width: 100 }, { x: 500, width: 200 }, { x: -50, width: 10 }])).toBe(780);
  });
  it('has a tone for every status', () => {
    expect(Object.keys(STATUS_TONES).sort()).toEqual(['match', 'mismatch', 'missing-in-code', 'missing-in-figma', 'near', 'unbound']);
    expect(STATUS_TONES.mismatch.fg).toBe('#DC2626');
  });
});
