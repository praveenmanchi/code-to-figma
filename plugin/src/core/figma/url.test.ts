import { describe, expect, it } from 'vitest';
import { parseFigmaUrl } from './url';

const KEY = 'aBcDeFgHiJkLmNoPqRsTuV'; // 22 chars

describe('parseFigmaUrl', () => {
  it('parses a /design URL with node-id', () => {
    expect(parseFigmaUrl(`https://www.figma.com/design/${KEY}/Acme-DS?node-id=12-345&t=abc`)).toEqual({
      fileKey: KEY,
      nodeId: '12:345',
      kind: 'design',
    });
  });

  it('parses a legacy /file URL', () => {
    expect(parseFigmaUrl(`https://figma.com/file/${KEY}/Old-Name`)).toEqual({ fileKey: KEY, kind: 'file' });
  });

  it('uses the branch key for branch URLs', () => {
    const branch = 'ZyXwVuTsRqPoNmLkJiHgFe';
    expect(parseFigmaUrl(`https://www.figma.com/design/${KEY}/branch/${branch}/Acme?node-id=1-2`)).toEqual({
      fileKey: branch,
      nodeId: '1:2',
      kind: 'design',
    });
  });

  it.each([
    ['board', 'board'],
    ['proto', 'proto'],
    ['make', 'make'],
  ] as const)('parses /%s URLs', (segment, kind) => {
    expect(parseFigmaUrl(`https://www.figma.com/${segment}/${KEY}/Thing`)?.kind).toBe(kind);
  });

  it('accepts URLs without a scheme and with surrounding whitespace', () => {
    expect(parseFigmaUrl(`  www.figma.com/design/${KEY}/X  `)).toEqual({ fileKey: KEY, kind: 'design' });
    expect(parseFigmaUrl(`figma.com/file/${KEY}`)).toEqual({ fileKey: KEY, kind: 'file' });
  });

  it('converts instance node ids with multiple dashes', () => {
    expect(parseFigmaUrl(`https://www.figma.com/design/${KEY}/X?node-id=I1-2%3B3-4`)?.nodeId).toBe('I1:2;3:4');
  });

  it('keeps node ids already using colons', () => {
    expect(parseFigmaUrl(`https://www.figma.com/design/${KEY}/X?node-id=1%3A2`)?.nodeId).toBe('1:2');
  });

  it('ignores an empty node-id', () => {
    expect(parseFigmaUrl(`https://www.figma.com/design/${KEY}/X?node-id=`)).toEqual({ fileKey: KEY, kind: 'design' });
  });

  it('accepts bare keys between 22 and 128 chars', () => {
    expect(parseFigmaUrl(KEY)).toEqual({ fileKey: KEY, kind: 'design' });
    expect(parseFigmaUrl('a'.repeat(128))?.fileKey).toHaveLength(128);
  });

  it.each([
    '',
    '   ',
    'short',
    'a'.repeat(129),
    'https://example.com/design/' + KEY,
    'https://evilfigma.com/design/' + KEY,
    'https://www.figma.com/',
    'https://www.figma.com/community/file/123',
    'https://www.figma.com/design/',
    'https://www.figma.com/design/bad!key/X',
    'https://www.figma.com/design/' + KEY + '/branch/',
    'http://[::1',
    'ftp://www.figma.com/design/' + KEY,
  ])('returns null for %j', (input) => {
    expect(parseFigmaUrl(input)).toBeNull();
  });

  it('accepts subdomains of figma.com', () => {
    expect(parseFigmaUrl(`https://staging.figma.com/design/${KEY}/X`)?.fileKey).toBe(KEY);
  });

  it('returns null for non-string input', () => {
    expect(parseFigmaUrl(undefined as unknown as string)).toBeNull();
  });
});
