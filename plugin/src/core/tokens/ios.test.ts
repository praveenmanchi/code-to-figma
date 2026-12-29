import { describe, expect, it } from 'vitest';
import type { SourceFile } from '../../shared/types';
import { colorsetName, parseColorset, parseSwiftTokens } from './ios';

const BRAND: SourceFile = {
  path: 'App/Assets.xcassets/Colors/BrandPrimary.colorset/Contents.json',
  content: `{
  "colors" : [
    {
      "color" : {
        "color-space" : "srgb",
        "components" : {
          "alpha" : "1.000",
          "blue" : "0xFF",
          "green" : "0x5E",
          "red" : "0x1F"
        }
      },
      "idiom" : "universal"
    },
    {
      "appearances" : [
        {
          "appearance" : "luminosity",
          "value" : "dark"
        }
      ],
      "color" : {
        "color-space" : "display-p3",
        "components" : {
          "alpha" : "0.800",
          "blue" : "1.000",
          "green" : "0.000",
          "red" : "0.000"
        }
      },
      "idiom" : "universal"
    },
    {
      "appearances" : [
        { "appearance" : "luminosity", "value" : "dark" },
        { "appearance" : "contrast", "value" : "high" }
      ],
      "color" : {
        "color-space" : "srgb",
        "components" : { "alpha" : "1.000", "blue" : "255", "green" : "128", "red" : "0" }
      },
      "idiom" : "iphone"
    }
  ],
  "info" : { "author" : "xcode", "version" : 1 }
}`,
};

describe('colorsetName', () => {
  it('uses the colorset folder name', () => {
    expect(colorsetName('A/B/Brand.colorset/Contents.json')).toBe('Brand');
    expect(colorsetName('Contents.json')).toBe('Contents');
  });
});

describe('parseColorset', () => {
  it('parses hex, p3 and 8-bit integer components with appearances', () => {
    const tokens = parseColorset(BRAND);
    expect(tokens).toHaveLength(3);
    expect(tokens[0]).toMatchObject({
      name: 'BrandPrimary',
      platform: 'ios',
      kind: 'color',
      source: 'xcassets',
      qualifiers: [],
      value: { type: 'color', r: 0.1216, g: 0.3686, b: 1, a: 1 },
      line: 6,
    });
    expect(tokens[0].rawValue).toContain('srgb');
    expect(tokens[1].qualifiers).toEqual(['dark']);
    const p3 = tokens[1].value;
    expect(p3?.type).toBe('color');
    if (p3?.type === 'color') {
      expect(p3.r).toBe(0);
      expect(p3.b).toBe(1);
      expect(p3.a).toBe(0.8);
    }
    expect(tokens[2].qualifiers).toEqual(['dark', 'high-contrast', 'iphone']);
    expect(tokens[2].value).toMatchObject({ r: 0, g: 0.502, b: 1 });
  });

  it('handles gray-gamma-22, extended-srgb, linear and system references', () => {
    const content = JSON.stringify({
      colors: [
        { color: { 'color-space': 'gray-gamma-22', components: { white: '0.500', alpha: '1.000' } }, idiom: 'universal' },
        { color: { 'color-space': 'extended-srgb', components: { red: '1.2', green: '-0.1', blue: '0.5', alpha: 1 } }, idiom: 'universal', appearances: [{ appearance: 'luminosity', value: 'light' }] },
        { color: { 'color-space': 'extended-linear-srgb', components: { red: '1', green: '0', blue: '0', alpha: '1' } }, idiom: 'universal' },
        { color: { platform: 'ios', reference: 'systemBlueColor' }, idiom: 'universal' },
        { color: { 'color-space': 'srgb', components: { red: 'x', green: '0', blue: '0' } }, idiom: 'universal' },
        { idiom: 'universal' },
      ],
    });
    const tokens = parseColorset({ path: 'X.xcassets/Gray.colorset/Contents.json', content });
    expect(tokens).toHaveLength(5);
    expect(tokens[0].value).toMatchObject({ type: 'color', r: 0.5039, g: 0.5039, b: 0.5039, a: 1 });
    expect(tokens[1]).toMatchObject({ qualifiers: ['light'], value: { r: 1, g: 0, b: 0.5 } });
    expect(tokens[2].value).toMatchObject({ r: 1, g: 0, b: 0 });
    expect(tokens[3].value).toEqual({ type: 'alias', ref: 'systemBlueColor' });
    expect(tokens[4].value).toBeUndefined();
  });

  it('returns [] for malformed json', () => {
    expect(parseColorset({ path: 'a.colorset/Contents.json', content: '{ nope' })).toEqual([]);
    expect(parseColorset({ path: 'a.colorset/Contents.json', content: '[]' })).toEqual([]);
    expect(parseColorset({ path: 'a.colorset/Contents.json', content: '{"colors": 3}' })).toEqual([]);
    expect(parseColorset({ path: 'a.colorset/Contents.json', content: '{"colors": [null, 1, {"color": 2}]}' })).toEqual([]);
  });
});

const THEME: SourceFile = {
  path: 'Sources/DesignSystem/Theme.swift',
  content: `import SwiftUI
import UIKit

// static let commented = 99
/* static let blockCommented: CGFloat = 1 */
public enum Spacing {
    public static let xs: CGFloat = 4
    static let md = 16.0
    static let lg = CGFloat(24); static let xl: CGFloat = -1
    static var url = "http://example.com" // not a token
}

enum Radius { static let card: CGFloat = 12 }

extension Color {
    static let brandPrimary = Color(red: 31/255, green: 94/255, blue: 1.0, opacity: 1)
    static let brandSecondary = Color(.sRGB, red: 0.2, green: 0.4, blue: 0.6)
    static let hexInt = Color(hex: 0x1F5EFF)
    static let hexString = Color(hex: "#1F5EFF80")
    static let hexAlpha = Color(hex: 0x1F5EFF, opacity: 0.5)
    static let surface = Color("Surface")
    static let fromBundle = Color("Brand/Accent", bundle: .module)
    static let p3 = Color(displayP3Red: 0, green: 0, blue: 1, opacity: 1)
    static let gray = Color(white: 0.5)
    static let system = Color.blue
    static let multi = Color(
        red: 1,
        green: 0,
        blue: 0
    )
}

extension UIColor {
    static let legacy = UIColor(red: 1.0, green: 0.5, blue: 0.0, alpha: 0.25)
    static let named = UIColor(named: "Legacy")
    static let p3 = UIColor(displayP3Red: 1, green: 0, blue: 0, alpha: 1)
}

enum DS {
    enum Typography {
        static let body = Font.system(size: 17, weight: .regular)
        static let title: Font = .custom("Inter-Bold", size: 28)
    }
    enum Opacity {
        static let disabled: Double = 0.4
    }
    static let gap = Spacing.md
    static let doubled = Spacing.md * 2
    static let shared = ThemeManager()
}
`,
};

describe('parseSwiftTokens', () => {
  const tokens = parseSwiftTokens(THEME);
  const get = (name: string) => tokens.find((t) => t.name === name);

  it('skips comments and non-token statics', () => {
    expect(get('Spacing.commented')).toBeUndefined();
    expect(get('Spacing.blockCommented')).toBeUndefined();
    expect(get('Spacing.url')).toBeUndefined();
    expect(get('DS.shared')).toBeUndefined();
  });

  it('parses dimensions with enclosing names and lines', () => {
    expect(get('Spacing.xs')).toMatchObject({
      platform: 'ios',
      kind: 'dimension',
      source: 'swift',
      rawValue: '4',
      line: 7,
      value: { type: 'number', value: 4, unit: 'pt' },
    });
    expect(get('Spacing.md')?.value).toEqual({ type: 'number', value: 16, unit: 'pt' });
    expect(get('Spacing.lg')?.value).toEqual({ type: 'number', value: 24, unit: 'pt' });
    expect(get('Spacing.xl')?.value).toEqual({ type: 'number', value: -1, unit: 'pt' });
    expect(get('Radius.card')).toMatchObject({ line: 13, value: { value: 12 } });
  });

  it('parses SwiftUI colors', () => {
    expect(get('Color.brandPrimary')).toMatchObject({ kind: 'color', value: { type: 'color', r: 0.1216, g: 0.3686, b: 1, a: 1 } });
    expect(get('Color.brandSecondary')?.value).toMatchObject({ r: 0.2, g: 0.4, b: 0.6, a: 1 });
    expect(get('Color.hexInt')?.value).toMatchObject({ r: 0.1216, g: 0.3686, b: 1, a: 1 });
    expect(get('Color.hexString')?.value).toMatchObject({ a: 0.502 });
    expect(get('Color.hexAlpha')?.value).toMatchObject({ a: 0.5 });
    expect(get('Color.surface')).toMatchObject({ kind: 'color', value: { type: 'alias', ref: 'Surface' } });
    expect(get('Color.fromBundle')?.value).toEqual({ type: 'alias', ref: 'Brand/Accent' });
    expect(get('Color.p3')?.value).toMatchObject({ type: 'color', b: 1 });
    expect(get('Color.gray')?.value).toMatchObject({ r: 0.5, g: 0.5, b: 0.5 });
    expect(get('Color.system')).toMatchObject({ kind: 'color', value: { type: 'alias', ref: 'Color.blue' } });
    expect(get('Color.multi')).toMatchObject({ line: 26, value: { r: 1, g: 0, b: 0 } });
  });

  it('parses UIKit colors', () => {
    expect(get('UIColor.legacy')?.value).toMatchObject({ r: 1, g: 0.5, b: 0, a: 0.25 });
    expect(get('UIColor.named')?.value).toEqual({ type: 'alias', ref: 'Legacy' });
    expect(get('UIColor.p3')?.value).toMatchObject({ type: 'color' });
  });

  it('parses typography, opacity and references', () => {
    expect(get('DS.Typography.body')).toMatchObject({ kind: 'typography', value: undefined });
    expect(get('DS.Typography.title')?.kind).toBe('typography');
    expect(get('DS.Opacity.disabled')).toMatchObject({ kind: 'opacity', value: { type: 'number', value: 0.4, unit: 'none' } });
    expect(get('DS.gap')).toMatchObject({ kind: 'other', value: { type: 'alias', ref: 'Spacing.md' } });
    expect(get('DS.doubled')).toBeUndefined();
  });

  it('never throws on garbage', () => {
    expect(parseSwiftTokens({ path: 'x.swift', content: 'enum { static let = ' })).toEqual([]);
    expect(parseSwiftTokens({ path: 'x.swift', content: 'static let top = 3\n"unterminated' })).toHaveLength(1);
    expect(parseSwiftTokens({ path: 'x.swift', content: '' })).toEqual([]);
  });
});
