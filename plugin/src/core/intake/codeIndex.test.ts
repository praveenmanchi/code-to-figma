import { describe, expect, it } from 'vitest';
import { parseCodeIndex } from './codeIndex';

function validIndex(): Record<string, unknown> {
  return {
    version: 1,
    generatedAt: '2026-12-20T10:00:00.000Z',
    platforms: {
      ios: {
        platform: 'ios',
        rootLabel: 'acme-ios/Sources/DesignSystem',
        fileCount: 42,
        stacks: ['swiftui', 'uikit'],
        components: [
          {
            name: 'AcmeButton',
            key: 'button',
            platform: 'ios',
            stack: 'swiftui',
            file: 'Components/AcmeButton.swift',
            line: 3,
            variantHints: ['primary', 'secondary'],
            tokenRefs: ['Color.brandPrimary', 'Spacing.md'],
          },
        ],
        tokens: [
          {
            name: 'BrandPrimary',
            platform: 'ios',
            kind: 'color',
            rawValue: '0.122 0.369 1.000 1.000',
            value: { type: 'color', r: 0.122, g: 0.369, b: 1, a: 1 },
            file: 'Assets.xcassets/BrandPrimary.colorset/Contents.json',
            line: 1,
            qualifiers: [],
            source: 'xcassets',
          },
          {
            name: 'Spacing.md',
            platform: 'ios',
            kind: 'dimension',
            rawValue: '16',
            value: { type: 'number', value: 16, unit: 'pt' },
            file: 'Tokens/Spacing.swift',
            line: 4,
            qualifiers: [],
            source: 'swift',
          },
          {
            name: 'Color.accent',
            platform: 'ios',
            kind: 'color',
            rawValue: 'Color("BrandPrimary")',
            value: { type: 'alias', ref: 'BrandPrimary' },
            file: 'Tokens/Colors.swift',
            line: 9,
            qualifiers: ['dark'],
            source: 'swift',
          },
          {
            name: 'Font.body',
            platform: 'ios',
            kind: 'typography',
            rawValue: '.system(size: 15)',
            value: { type: 'string', value: 'system 15' },
            file: 'Tokens/Fonts.swift',
            line: 2,
            qualifiers: [],
            source: 'swift',
          },
          {
            name: 'Radius.dynamic',
            platform: 'ios',
            kind: 'dimension',
            rawValue: 'UIScreen.main.scale * 2',
            file: 'Tokens/Radius.swift',
            line: 7,
            qualifiers: [],
            source: 'swift',
          },
        ],
        tokenFiles: [{ path: 'Tokens/Spacing.swift', format: 'swift', count: 6 }],
        issues: [
          { file: 'Legacy/Old.swift', line: 12, message: 'Unparsed color expression', severity: 'warning' },
          { file: 'Broken.swift', message: 'Could not read', severity: 'error' },
        ],
      },
    },
  };
}

function withPath(path: readonly (string | number)[], value: unknown): Record<string, unknown> {
  const clone = structuredClone(validIndex());
  let cursor: Record<string | number, unknown> = clone;
  for (const key of path.slice(0, -1)) cursor = cursor[key] as Record<string | number, unknown>;
  const last = path[path.length - 1];
  if (value === undefined) delete cursor[last];
  else cursor[last] = value;
  return clone;
}

describe('parseCodeIndex', () => {
  it('accepts a valid index and returns an equal, independent copy', () => {
    const input = validIndex();
    const result = parseCodeIndex(input);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.index).toEqual(input);
    expect(result.index).not.toBe(input);
    expect(result.index.platforms.ios).not.toBe((input.platforms as Record<string, unknown>).ios);
  });

  it('accepts a JSON string', () => {
    const result = parseCodeIndex(JSON.stringify(validIndex()));
    expect(result.ok).toBe(true);
  });

  it('accepts an index with no platforms', () => {
    const result = parseCodeIndex({ version: 1, generatedAt: 'x', platforms: {} });
    expect(result).toEqual({ ok: true, index: { version: 1, generatedAt: 'x', platforms: {} } });
  });

  it('drops unknown extra keys', () => {
    const result = parseCodeIndex({ ...validIndex(), extra: true });
    expect(result.ok && 'extra' in result.index).toBe(false);
  });

  it.each<[string, unknown, RegExp]>([
    ['not an object', 42, /object/],
    ['null', null, /object/],
    ['an array', [], /object/],
    ['invalid JSON text', '{ nope', /JSON/],
  ])('rejects %s', (_label, input, pattern) => {
    const result = parseCodeIndex(input);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(pattern);
  });

  it.each<[string, readonly (string | number)[], unknown, RegExp]>([
    ['wrong version', ['version'], 2, /version/],
    ['missing generatedAt', ['generatedAt'], undefined, /generatedAt/],
    ['platforms not object', ['platforms'], [], /platforms/],
    ['unknown platform', ['platforms', 'windows'], {}, /platforms\.windows/],
    ['platform mismatch', ['platforms', 'ios', 'platform'], 'android', /platforms\.ios\.platform/],
    ['negative fileCount', ['platforms', 'ios', 'fileCount'], -1, /fileCount/],
    ['fractional fileCount', ['platforms', 'ios', 'fileCount'], 1.5, /fileCount/],
    ['NaN-like fileCount', ['platforms', 'ios', 'fileCount'], 'many', /fileCount/],
    ['bad stack', ['platforms', 'ios', 'stacks', 1], 'flutter', /stacks\[1\]/],
    ['stacks not array', ['platforms', 'ios', 'stacks'], 'swiftui', /stacks/],
    ['component name', ['platforms', 'ios', 'components', 0, 'name'], 5, /components\[0\]\.name/],
    ['component line', ['platforms', 'ios', 'components', 0, 'line'], null, /components\[0\]\.line/],
    ['component hint', ['platforms', 'ios', 'components', 0, 'variantHints', 0], {}, /variantHints\[0\]/],
    ['component platform', ['platforms', 'ios', 'components', 0, 'platform'], 'mac', /components\[0\]\.platform/],
    ['component not object', ['platforms', 'ios', 'components', 0], 'x', /components\[0\]/],
    ['token kind', ['platforms', 'ios', 'tokens', 0, 'kind'], 'shadow', /tokens\[0\]\.kind/],
    ['token source', ['platforms', 'ios', 'tokens', 0, 'source'], 'figma', /tokens\[0\]\.source/],
    ['token value type', ['platforms', 'ios', 'tokens', 0, 'value'], { type: 'gradient' }, /tokens\[0\]\.value\.type/],
    ['token value null', ['platforms', 'ios', 'tokens', 0, 'value'], null, /tokens\[0\]\.value/],
    ['token color channel', ['platforms', 'ios', 'tokens', 0, 'value', 'r'], '0.1', /value\.r/],
    ['token color infinite', ['platforms', 'ios', 'tokens', 0, 'value', 'a'], Infinity, /value\.a/],
    ['token unit', ['platforms', 'ios', 'tokens', 1, 'value', 'unit'], 'vw', /tokens\[1\]\.value\.unit/],
    ['token alias ref', ['platforms', 'ios', 'tokens', 2, 'value', 'ref'], 1, /tokens\[2\]\.value\.ref/],
    ['token string value', ['platforms', 'ios', 'tokens', 3, 'value', 'value'], 1, /tokens\[3\]\.value\.value/],
    ['token qualifiers', ['platforms', 'ios', 'tokens', 0, 'qualifiers'], 'dark', /qualifiers/],
    ['tokenFile format', ['platforms', 'ios', 'tokenFiles', 0, 'format'], 'yaml', /tokenFiles\[0\]\.format/],
    ['issue severity', ['platforms', 'ios', 'issues', 0, 'severity'], 'info', /issues\[0\]\.severity/],
    ['issue line', ['platforms', 'ios', 'issues', 0, 'line'], 'twelve', /issues\[0\]\.line/],
    ['rootLabel', ['platforms', 'ios', 'rootLabel'], undefined, /rootLabel/],
  ])('rejects %s', (_label, path, value, pattern) => {
    const result = parseCodeIndex(withPath(path, value));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toMatch(pattern);
  });

  it('does not mutate its input', () => {
    const input = Object.freeze(validIndex());
    expect(() => parseCodeIndex(input)).not.toThrow();
  });
});
