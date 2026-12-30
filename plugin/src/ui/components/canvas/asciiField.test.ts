import { describe, expect, it } from 'vitest';
import { glyphAt, spineOf } from './asciiField';

const SHAPE = { cols: 80, rows: 24, lanes: 3 };
const spine = spineOf(SHAPE.cols);
const rowText = (row: number, seconds: number): string => Array.from({ length: SHAPE.cols }, (_, col) => glyphAt(col, row, SHAPE, seconds)?.char ?? ' ').join('');

describe('glyphAt', () => {
  it('draws the line in the middle on every row', () => {
    for (let row = 0; row < SHAPE.rows; row += 1) expect(rowText(row, 2)[spine]).toBe('|');
  });

  it('is loose code before the line and equal blocks after it', () => {
    const [before, after] = [rowText(4, 2).slice(0, spine), rowText(4, 2).slice(spine + 1)];
    expect(new Set(before.replace(/ /g, '')).size).toBeGreaterThan(3);
    const blocks = after.trim().split(/ +/);
    expect(blocks.slice(0, -1).every((b) => /^(={7}|#{7})$/.test(b))).toBe(true);
  });

  it('leaves room between the streams after the line', () => {
    expect(rowText(0, 2).slice(spine + 1).trim()).toBe('');
    expect(rowText(8, 2).slice(spine + 1).trim()).toBe('');
  });

  it('moves, with tones that exist', () => {
    expect(rowText(4, 2)).not.toBe(rowText(4, 3));
    for (let col = 0; col < SHAPE.cols; col += 1) {
      const tone = glyphAt(col, 4, SHAPE, 5)?.tone ?? 0;
      expect(Number.isInteger(tone) && tone >= 0 && tone <= 4).toBe(true);
    }
  });
});
