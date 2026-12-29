import { describe, expect, it } from 'vitest';
import {
  deltaE2000,
  displayP3ToSrgb,
  oklchToSrgb,
  parseAndroidColor,
  parseCssColor,
  toHex,
  type RGBA,
} from './color';

function expectColor(actual: RGBA | null, expected: RGBA, digits = 3): void {
  expect(actual).not.toBeNull();
  const c = actual as RGBA;
  expect(c.r).toBeCloseTo(expected.r, digits);
  expect(c.g).toBeCloseTo(expected.g, digits);
  expect(c.b).toBeCloseTo(expected.b, digits);
  expect(c.a).toBeCloseTo(expected.a, digits);
}

const RED: RGBA = { r: 1, g: 0, b: 0, a: 1 };

describe('parseCssColor — hex', () => {
  it.each([
    ['#1F5EFF', { r: 0x1f / 255, g: 0x5e / 255, b: 1, a: 1 }],
    ['#1f5eff', { r: 0x1f / 255, g: 0x5e / 255, b: 1, a: 1 }],
    ['#f00', RED],
    ['#f008', { r: 1, g: 0, b: 0, a: 0x88 / 255 }],
    ['#1F5EFF80', { r: 0x1f / 255, g: 0x5e / 255, b: 1, a: 0x80 / 255 }],
    ['  #FFFFFF ', { r: 1, g: 1, b: 1, a: 1 }],
  ])('parses %s', (input, expected) => {
    expectColor(parseCssColor(input), expected);
  });

  it.each(['#', '#12', '#12345', '#1234567', '#GGGGGG', '123456', '#1F5EFF8'])('rejects %s', (input) => {
    expect(parseCssColor(input)).toBeNull();
  });
});

describe('parseCssColor — rgb()', () => {
  it.each([
    ['rgb(255, 0, 0)', RED],
    ['rgb(255 0 0)', RED],
    ['RGB(255,0,0)', RED],
    ['rgba(255, 0, 0, 0.5)', { ...RED, a: 0.5 }],
    ['rgba(255 0 0 / 50%)', { ...RED, a: 0.5 }],
    ['rgb(255 0 0 / .25)', { ...RED, a: 0.25 }],
    ['rgb(100%, 0%, 0%)', RED],
    ['rgb(31 94 255)', { r: 31 / 255, g: 94 / 255, b: 1, a: 1 }],
    ['rgb(300 -20 0)', RED],
    ['rgba(255,0,0,2)', RED],
    ['rgb(none 0 0)', { r: 0, g: 0, b: 0, a: 1 }],
    ['rgb(127.5 0 0)', { r: 0.5, g: 0, b: 0, a: 1 }],
  ])('parses %s', (input, expected) => {
    expectColor(parseCssColor(input), expected);
  });

  it.each(['rgb()', 'rgb(1, 2)', 'rgb(1 2 3 4 5)', 'rgb(a, b, c)', 'rgb(1, 2, 3', 'rgb(1,2,3)x', 'rgb(1 2 3 / )'])(
    'rejects %s',
    (input) => {
      expect(parseCssColor(input)).toBeNull();
    },
  );
});

describe('parseCssColor — hsl()', () => {
  it.each([
    ['hsl(0, 100%, 50%)', RED],
    ['hsl(120 100% 50%)', { r: 0, g: 1, b: 0, a: 1 }],
    ['hsl(240deg 100% 50%)', { r: 0, g: 0, b: 1, a: 1 }],
    ['hsl(0.5turn 100% 50%)', { r: 0, g: 1, b: 1, a: 1 }],
    ['hsl(3.14159265rad 100% 50%)', { r: 0, g: 1, b: 1, a: 1 }],
    ['hsl(200grad 100% 50%)', { r: 0, g: 1, b: 1, a: 1 }],
    ['hsla(0, 100%, 50%, 0.5)', { ...RED, a: 0.5 }],
    ['hsl(0 100% 50% / 20%)', { ...RED, a: 0.2 }],
    ['hsl(-120 100% 50%)', { r: 0, g: 0, b: 1, a: 1 }],
    ['hsl(0 0% 100%)', { r: 1, g: 1, b: 1, a: 1 }],
    ['hsl(217 100% 56%)', { r: 0.12, g: 0.4573, b: 1, a: 1 }],
    ['hsl(60 100% 25%)', { r: 0.5, g: 0.5, b: 0, a: 1 }],
    ['hsl(300 100% 75%)', { r: 1, g: 0.5, b: 1, a: 1 }],
  ])('parses %s', (input, expected) => {
    expectColor(parseCssColor(input), expected);
  });

  it.each(['hsl(0 100 50%)', 'hsl(0)', 'hsl(xdeg 1% 1%)'])('rejects %s', (input) => {
    expect(parseCssColor(input)).toBeNull();
  });
});

describe('parseCssColor — oklch()', () => {
  it('parses pure red', () => {
    expectColor(parseCssColor('oklch(62.8% 0.2577 29.23)'), RED, 2);
  });

  it('accepts unitless lightness, alpha and hue units', () => {
    expectColor(parseCssColor('oklch(0.628 0.2577 29.23deg / 0.5)'), { ...RED, a: 0.5 }, 2);
  });

  it('accepts percentage chroma (100% = 0.4)', () => {
    expectColor(parseCssColor('oklch(62.8% 64.425% 29.23)'), RED, 2);
  });

  it('parses white and black', () => {
    expectColor(parseCssColor('oklch(100% 0 0)'), { r: 1, g: 1, b: 1, a: 1 });
    expectColor(parseCssColor('oklch(0% 0 0)'), { r: 0, g: 0, b: 0, a: 1 });
  });

  it('rejects malformed oklch', () => {
    expect(parseCssColor('oklch(0.5 0.1)')).toBeNull();
    expect(parseCssColor('oklch(0.5, 0.1, 20)')).toBeNull();
  });
});

describe('parseCssColor — keywords and junk', () => {
  it('parses supported named colors case-insensitively', () => {
    expectColor(parseCssColor('transparent'), { r: 0, g: 0, b: 0, a: 0 });
    expectColor(parseCssColor('White'), { r: 1, g: 1, b: 1, a: 1 });
    expectColor(parseCssColor('BLACK'), { r: 0, g: 0, b: 0, a: 1 });
  });

  it.each(['', 'rebeccapurple-ish', 'var(--brand)', 'color(display-p3 1 0 0)', 'lab(50 0 0)'])(
    'returns null for %j',
    (input) => {
      expect(parseCssColor(input)).toBeNull();
    },
  );

  it('returns null for non-string input without throwing', () => {
    expect(parseCssColor(null as unknown as string)).toBeNull();
  });
});

describe('parseAndroidColor', () => {
  it.each([
    ['#F00', RED],
    ['#8F00', { ...RED, a: 0x88 / 255 }],
    ['#FF0000', RED],
    ['#80FF0000', { ...RED, a: 0x80 / 255 }],
    ['#001F5EFF', { r: 0x1f / 255, g: 0x5e / 255, b: 1, a: 0 }],
    [' #ff1f5eff ', { r: 0x1f / 255, g: 0x5e / 255, b: 1, a: 1 }],
  ])('parses %s with alpha first', (input, expected) => {
    expectColor(parseAndroidColor(input), expected);
  });

  it.each(['', 'FF0000', '#12345', '@color/primary', '?attr/colorPrimary', '#XYZ'])('rejects %j', (input) => {
    expect(parseAndroidColor(input)).toBeNull();
  });

  it('returns null for non-string input', () => {
    expect(parseAndroidColor(7 as unknown as string)).toBeNull();
  });
});

describe('displayP3ToSrgb', () => {
  it('maps the sRGB red primary expressed in P3 back to sRGB red', () => {
    expectColor(displayP3ToSrgb({ r: 0.9175, g: 0.2003, b: 0.1386, a: 1 }), RED, 2);
  });

  it('keeps neutral grays unchanged and preserves alpha', () => {
    expectColor(displayP3ToSrgb({ r: 0.5, g: 0.5, b: 0.5, a: 0.3 }), { r: 0.5, g: 0.5, b: 0.5, a: 0.3 });
  });

  it('clips out-of-gamut P3 red into 0..1', () => {
    const out = displayP3ToSrgb({ r: 1, g: 0, b: 0, a: 1 });
    expectColor(out, RED, 3);
  });

  it('clamps out-of-range input channels and does not mutate input', () => {
    const input = Object.freeze({ r: 2, g: -1, b: 0.5, a: 5 });
    const out = displayP3ToSrgb(input);
    for (const v of [out.r, out.g, out.b, out.a]) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });
});

describe('oklchToSrgb', () => {
  it('converts the sRGB primaries', () => {
    expect(toHex(oklchToSrgb(0.62796, 0.25768, 29.2339))).toBe('#FF0000');
    expect(toHex(oklchToSrgb(0.86644, 0.29483, 142.4953))).toBe('#00FF00');
    expect(toHex(oklchToSrgb(0.45201, 0.31321, 264.052))).toBe('#0000FF');
  });

  it('defaults alpha to 1 and accepts explicit alpha', () => {
    expect(oklchToSrgb(0.5, 0, 0).a).toBe(1);
    expect(oklchToSrgb(0.5, 0, 0, 0.4).a).toBeCloseTo(0.4);
  });

  it('gamut-maps out-of-gamut colours by reducing chroma (stays in 0..1, keeps hue family)', () => {
    const c = oklchToSrgb(0.9, 0.4, 150);
    for (const v of [c.r, c.g, c.b]) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
    expect(c.g).toBeGreaterThan(c.r);
    expect(c.g).toBeGreaterThan(c.b);
  });

  it('returns white / black for out-of-range lightness', () => {
    expectColor(oklchToSrgb(1.2, 0.3, 40), { r: 1, g: 1, b: 1, a: 1 });
    expectColor(oklchToSrgb(-0.1, 0.3, 40), { r: 0, g: 0, b: 0, a: 1 });
  });

  it('handles non-finite input safely', () => {
    const c = oklchToSrgb(Number.NaN, Number.NaN, Number.NaN, Number.NaN);
    expect(c).toEqual({ r: 0, g: 0, b: 0, a: 1 });
  });
});

describe('toHex', () => {
  it('formats uppercase #RRGGBB', () => {
    expect(toHex({ r: 0x1f / 255, g: 0x5e / 255, b: 1, a: 1 })).toBe('#1F5EFF');
  });

  it('appends alpha when requested', () => {
    expect(toHex({ r: 1, g: 0, b: 0, a: 0.5 }, true)).toBe('#FF000080');
    expect(toHex({ r: 1, g: 0, b: 0, a: 1 }, true)).toBe('#FF0000FF');
  });

  it('clamps out-of-range and NaN channels', () => {
    expect(toHex({ r: 2, g: -1, b: Number.NaN, a: 1 })).toBe('#FF0000');
  });
});

describe('deltaE2000', () => {
  it('is zero for identical colours', () => {
    expect(deltaE2000(RED, RED)).toBe(0);
  });

  it('is ~100 between black and white', () => {
    expect(deltaE2000({ r: 0, g: 0, b: 0, a: 1 }, { r: 1, g: 1, b: 1, a: 1 })).toBeCloseTo(100, 1);
  });

  it('is small for near-identical brand blues and symmetric', () => {
    const a = parseCssColor('#1F5EFF') as RGBA;
    const b = parseCssColor('#1F5FFF') as RGBA;
    const d = deltaE2000(a, b);
    expect(d).toBeGreaterThan(0);
    expect(d).toBeLessThan(1);
    expect(deltaE2000(b, a)).toBeCloseTo(d, 10);
  });

  it('ignores alpha', () => {
    expect(deltaE2000(RED, { ...RED, a: 0 })).toBe(0);
  });
});
