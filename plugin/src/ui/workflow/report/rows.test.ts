import { describe, expect, it } from 'vitest';
import { pictureRows } from './rows';

const codes = (n: number): string[] => Array.from({ length: n }, (_, i) => `code ${i + 1}`);
const figma = (n: number): string[] => Array.from({ length: n }, (_, i) => `figma ${i + 1}`);

describe('pictureRows', () => {
  it('puts the picture from Figma above the one from code', () => {
    expect(pictureRows(figma(3), codes(3))).toEqual([figma(3), codes(3)]);
  });
  it('starts another pair of rows when there are too many folders for one', () => {
    expect(pictureRows(figma(6), codes(6))).toEqual([figma(4), codes(4), ['figma 5', 'figma 6'], ['code 5', 'code 6']]);
  });
  it('shows one picture for all folders first', () => {
    expect(pictureRows(figma(1), codes(3))).toEqual([['figma 1'], codes(3)]);
    expect(pictureRows(figma(1), codes(5))).toEqual([['figma 1'], codes(4), ['code 5']]);
  });
});
