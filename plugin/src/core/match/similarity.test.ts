import { describe, expect, it } from 'vitest';
import type { FigmaComponentSummary } from '../../shared/types';
import { figmaNameCandidates, levenshtein, levenshteinRatio, nameSimilarity, nameTokens, tokenOverlap } from './similarity';

const fig = (over: Partial<FigmaComponentSummary>): FigmaComponentSummary => ({ key: 'k', name: 'Button', nodeId: '1:1', fileKey: 'f', ...over });

describe('similarity helpers', () => {
  it('tokenises names', () => {
    expect(nameTokens('PrimaryButton')).toEqual(['primary', 'button']);
    expect(nameTokens('btn_primary')).toEqual(['button', 'primary']);
    expect(nameTokens('HTMLInput')).toEqual(['html', 'input']);
    expect(nameTokens('')).toEqual([]);
  });
  it('computes levenshtein distance and ratio', () => {
    expect(levenshtein('kitten', 'sitting')).toBe(3);
    expect(levenshtein('', 'abc')).toBe(3);
    expect(levenshtein('abc', '')).toBe(3);
    expect(levenshtein('same', 'same')).toBe(0);
    expect(levenshteinRatio('', '')).toBe(1);
    expect(levenshteinRatio('abcd', 'abcf')).toBeCloseTo(0.75);
  });
  it('computes Dice token overlap', () => {
    expect(tokenOverlap(['a', 'b'], ['b', 'c'])).toBeCloseTo(0.5);
    expect(tokenOverlap([], ['a'])).toBe(0);
    expect(tokenOverlap(['a', 'a'], ['a'])).toBe(1);
  });
  it('lists name candidates without variant names, with last path segments', () => {
    expect(figmaNameCandidates(fig({ name: 'Size=md, State=Default', setName: 'Forms/Text Field' }))).toEqual(['Forms/Text Field', 'Text Field']);
    expect(figmaNameCandidates(fig({ name: 'Icons/Chevron' }))).toEqual(['Icons/Chevron', 'Chevron']);
    expect(figmaNameCandidates(fig({ name: 'Button', setName: 'Button' }))).toEqual(['Button']);
    expect(figmaNameCandidates(fig({ name: '  ', setName: '' }))).toEqual([]);
  });
});

describe('nameSimilarity', () => {
  it('is 1 for an exact normalised match on any candidate', () => {
    expect(nameSimilarity('button', 'AcmeButton', fig({ name: 'Components/Button' }))).toBe(1);
    expect(nameSimilarity('textfield', 'TextFieldView', fig({ name: 'State=Default', setName: 'Input' }))).toBe(1);
  });
  it('blends token overlap and levenshtein for near names', () => {
    const s = nameSimilarity('iconbutton', 'IconButton', fig({ name: 'Icon Btn Round' }));
    expect(s).toBeGreaterThan(0.35);
    expect(s).toBeLessThan(1);
    expect(nameSimilarity('button', 'Button', fig({ name: 'Avatar' }))).toBeLessThan(0.35);
  });
  it('is 0 when the Figma component has no usable name', () => {
    expect(nameSimilarity('button', 'Button', fig({ name: 'a=b' }))).toBe(0);
  });
});
