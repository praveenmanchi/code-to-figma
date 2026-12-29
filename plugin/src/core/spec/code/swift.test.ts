import { describe, expect, it } from 'vitest';
import { extractSpec } from './index';
import { createSwiftSource, findCalls, innerCall, matchParen, parseArgs, splitTopLevel } from './swiftSource';
import { swiftColor, swiftDimension, swiftFont } from './swiftValues';
import { createTokenLookup } from './tokenLookup';
import { color, comp, dim, find, hexOf, numOf, strOf, tok } from './testUtils';

const tokens = [
  tok('Spacing.md', 'ios', dim(16, 'pt')),
  tok('Radius.lg', 'ios', dim(16, 'pt')),
  tok('Primary', 'ios', color(0.1216, 0.3686, 1)),
  tok('Primary', 'ios', color(0.4, 0.56, 1), ['dark']),
  tok('Color.brandPrimary', 'ios', { type: 'alias', ref: 'Primary' }),
  tok('Color.line', 'ios', color(0, 0, 0, 0.1)),
  tok('UIColor.ink', 'ios', color(0.1, 0.1, 0.1)),
];
const lookup = createTokenLookup(tokens);

function swiftui(body: string, extra = ''): ReturnType<typeof extractSpec> {
  const content = `import SwiftUI\n${extra}\nstruct Thing: View {\n  var body: some View {\n${body}\n  }\n}\n`;
  return extractSpec(comp('Thing', 'ios', 'swiftui', 'Thing.swift'), { path: 'Thing.swift', content }, tokens);
}

describe('swiftSource', () => {
  it('scopes to the type body and falls back to the whole file', () => {
    const src = createSwiftSource('let a = 1\nstruct X { let b = 2 }', 'X');
    expect(src.text.slice(src.start, src.end)).toBe(' let b = 2 ');
    const whole = createSwiftSource('let a = 1', 'Missing');
    expect([whole.start, whole.end]).toEqual([0, 9]);
  });

  it('finds calls, skips nested ones and unbalanced ones', () => {
    const src = createSwiftSource('struct X { var v: some View { Text("a)").overlay(Text("b").font(.body)).font(.title).font( } }', 'X');
    const calls = findCalls(src, new Set(['overlay', 'font']));
    expect(calls.map((c) => c.name)).toEqual(['overlay', 'font']);
    expect(calls[1].args).toBe('.title');
    expect(matchParen('(()', 0)).toBe(-1);
  });

  it('splits arguments with labels, strings and brackets', () => {
    expect(splitTopLevel('a, f(b, c), "x,\\"y", [d, e]')).toEqual(['a', 'f(b, c)', '"x,\\"y"', '[d, e]']);
    expect(parseArgs('height: 48, .infinity')).toEqual([{ label: 'height', value: '48' }, { value: '.infinity' }]);
    expect(innerCall('RoundedRectangle(cornerRadius: 4).stroke(x)', 'stroke')).toBe('x');
    expect(innerCall('nothing', 'stroke')).toBeUndefined();
    expect(innerCall('stroke(', 'stroke')).toBeUndefined();
  });
});

describe('swiftValues', () => {
  it('dimensions: literals, casts, tokens, unknown paths and expressions', () => {
    expect(swiftDimension('CGFloat(12.5)', lookup).value).toEqual({ type: 'number', value: 12.5, unit: 'px' });
    expect(swiftDimension('.md', lookup)).toEqual({ tokenRef: 'md' });
    expect(swiftDimension('Spacing.md', lookup)).toEqual({ tokenRef: 'Spacing.md', value: { type: 'number', value: 16, unit: 'px' } });
    expect(swiftDimension('Spacing.md * 2', lookup)).toEqual({});
  });

  it('colours: literals, assets, aliases, components, hex, opacity, unknown', () => {
    expect(swiftColor('.clear', lookup).value).toMatchObject({ a: 0 });
    expect(swiftColor('Color.black', lookup).value).toMatchObject({ r: 0, a: 1 });
    expect(swiftColor('Color("Primary")', lookup)).toMatchObject({ tokenRef: 'Primary', value: { r: 0.1216 } });
    expect(swiftColor('UIColor(named: "Primary")?.cgColor', lookup).tokenRef).toBe('Primary');
    expect(swiftColor('.brandPrimary.opacity(0.5)', lookup)).toMatchObject({ tokenRef: 'Color.brandPrimary', value: { b: 1, a: 0.5 } });
    expect(swiftColor('.ink', lookup).tokenRef).toBe('UIColor.ink');
    expect(swiftColor('Color(red: 1, green: 0.5, blue: 0, opacity: 0.25)', lookup).value).toEqual({ type: 'color', r: 1, g: 0.5, b: 0, a: 0.25 });
    expect(swiftColor('UIColor(red: 1, green: 0, blue: 0, alpha: 1)', lookup).value).toMatchObject({ r: 1, a: 1 });
    expect(swiftColor('Color(hex: 0x1F5EFF)', lookup).value).toMatchObject({ r: 0.1216 });
    expect(swiftColor('Color(hex: "#FFFFFF")', lookup).value).toMatchObject({ r: 1, g: 1 });
    expect(swiftColor('Color(hex: "nope")', lookup).value).toBeUndefined();
    expect(swiftColor('Color(red: x, green: 0, blue: 0)', lookup)).toEqual({});
    expect(swiftColor('Color.mystery', lookup)).toEqual({ tokenRef: 'Color.mystery' });
    expect(swiftColor('.blue', lookup)).toEqual({});
    expect(swiftColor('Color(uiColor: .white)', lookup).value).toMatchObject({ r: 1 });
    expect(swiftColor('gradient(stops)', lookup)).toEqual({});
  });

  it('fonts: system, chained weights, custom, UIKit and text styles', () => {
    expect(swiftFont('.system(size: 15)', lookup)).toMatchObject({ size: { value: { value: 15 } }, weight: 400, family: 'SF Pro' });
    expect(swiftFont('.system(.body)', lookup)).toMatchObject({ family: 'SF Pro' });
    expect(swiftFont('Font.system(size: 15).weight(.bold)', lookup)?.weight).toBe(700);
    expect(swiftFont('.custom("Inter", size: 16)', lookup)).toMatchObject({ family: 'Inter', size: { value: { value: 16 } }, confidence: 1 });
    expect(swiftFont('.custom(name)', lookup)).toBeUndefined();
    expect(swiftFont('UIFont(name: "Inter-Bold", size: Spacing.md)', lookup)).toMatchObject({ family: 'Inter-Bold', size: { tokenRef: 'Spacing.md' } });
    expect(swiftFont('UIFont.systemFont(ofSize: 13, weight: .medium)', lookup)).toMatchObject({ weight: 500, size: { value: { value: 13 } } });
    expect(swiftFont('.boldSystemFont(ofSize: 14)', lookup)).toMatchObject({ weight: 700 });
    expect(swiftFont('.headline', lookup)).toMatchObject({ size: { value: { value: 17 } }, weight: 600, confidence: 0.9 });
    expect(swiftFont('Font.title.bold()', lookup)).toMatchObject({ size: { value: { value: 28 } }, weight: 700 });
    expect(swiftFont('.caption2.weight(.semibold)', lookup)?.weight).toBe(600);
    expect(swiftFont('UIFont.preferredFont(forTextStyle: .footnote)', lookup)?.size?.value).toMatchObject({ value: 13 });
    expect(swiftFont('Typography.button', lookup)).toBeUndefined();
  });
});

describe('SwiftUI extraction', () => {
  it('reads frame, padding variants and radius sources', () => {
    const s = swiftui('Text("x").frame(width: 120, height: Spacing.md, minHeight: 44, maxWidth: .infinity).padding(.vertical, 8).padding([.leading, .trailing], 12).cornerRadius(Radius.lg)');
    expect([numOf(find(s, 'width')), numOf(find(s, 'height')), numOf(find(s, 'min-height'))]).toEqual([120, 16, 44]);
    expect(find(s, 'height')?.tokenRef).toBe('Spacing.md');
    expect([numOf(find(s, 'padding-y')), numOf(find(s, 'padding-x'))]).toEqual([8, 12]);
    expect(find(s, 'radius')).toMatchObject({ tokenRef: 'Radius.lg', value: { value: 16 }, raw: '.cornerRadius(Radius.lg)' });
  });

  it('default and single-edge padding get lower confidence; EdgeInsets and plain lengths work', () => {
    expect(find(swiftui('Text("x").padding()'), 'padding-x')).toMatchObject({ value: { value: 16 }, confidence: 0.6 });
    expect(find(swiftui('Text("x").padding(.horizontal)'), 'padding-x')?.confidence).toBe(0.6);
    expect(find(swiftui('Text("x").padding(.leading, 4)'), 'padding-x')).toMatchObject({ value: { value: 4 }, confidence: 0.5 });
    expect(find(swiftui('Text("x").padding(.top, 4)'), 'padding-y')?.confidence).toBe(0.5);
    const inset = swiftui('Text("x").padding(EdgeInsets(top: 6, leading: 10, bottom: 6, trailing: 10))');
    expect([numOf(find(inset, 'padding-x')), numOf(find(inset, 'padding-y'))]).toEqual([10, 6]);
    const all = swiftui('Text("x").padding(.all, 3)');
    expect([numOf(find(all, 'padding-x')), numOf(find(all, 'padding-y'))]).toEqual([3, 3]);
    const plain = swiftui('Text("x").padding(Spacing.md)');
    expect(find(plain, 'padding-y')?.tokenRef).toBe('Spacing.md');
    expect(swiftui('Text("x").padding(.zIndex, 3)').props).toEqual([]);
  });

  it('clip shapes: rounded rectangle, .rect, capsule without height, circle with height', () => {
    expect(numOf(find(swiftui('Text("x").clipShape(RoundedRectangle(cornerRadius: 10, style: .continuous))'), 'radius'))).toBe(10);
    expect(numOf(find(swiftui('Text("x").clipShape(.rect(cornerRadius: 6))'), 'radius'))).toBe(6);
    const capsule = find(swiftui('Text("x").clipShape(Capsule())'), 'radius');
    expect(capsule?.value).toBeUndefined();
    expect(numOf(find(swiftui('Text("x").frame(height: 40).clipShape(Circle())'), 'radius'))).toBe(20);
    expect(swiftui('Text("x").clipShape(Ellipse())').props).toEqual([]);
    expect(swiftui('Text("x").clipShape()').props).toEqual([]);
  });

  it('backgrounds: colour, shape fill, in: shape; foreground and tokens', () => {
    const fill = swiftui('Text("x").background(RoundedRectangle(cornerRadius: 8).fill(Color.brandPrimary))');
    expect(hexOf(find(fill, 'background'))).toBe('#1F5EFF');
    expect(numOf(find(fill, 'radius'))).toBe(8);
    const inShape = swiftui('Text("x").frame(height: 30).background(Color.white, in: Capsule())');
    expect(hexOf(find(inShape, 'background'))).toBe('#FFFFFF');
    expect(numOf(find(inShape, 'radius'))).toBe(15);
    expect(swiftui('Text("x").background(alignment: .top)').props).toEqual([]);
    expect(swiftui('Text("x").background(LinearGradient(colors: []))').props).toEqual([]);
    const fg = swiftui('Text("x").foregroundStyle(Color.brandPrimary)');
    expect(find(fg, 'foreground')).toMatchObject({ tokenRef: 'Color.brandPrimary', value: { r: 0.1216 } });
    expect(swiftui('Text("x").foregroundColor(.blue)').props).toEqual([]);
    expect(swiftui('Text("x").foregroundStyle()').props).toEqual([]);
  });

  it('fonts, weights and opacity', () => {
    const s = swiftui('Text("x").font(.custom("Inter", size: 14)).fontWeight(.medium).opacity(0.5)');
    expect(strOf(find(s, 'font-family'))).toBe('Inter');
    expect(numOf(find(s, 'font-size'))).toBe(14);
    expect(numOf(find(s, 'font-weight'))).toBe(500);
    expect(find(s, 'opacity')?.value).toEqual({ type: 'number', value: 0.5, unit: 'none' });
    expect(swiftui('Text("x").fontWeight(.wide).opacity(isOn ? 1 : 0).font(Typography.body).font()').props).toEqual([]);
  });

  it('borders from overlay stroke and .border', () => {
    const s = swiftui('Text("x").overlay(RoundedRectangle(cornerRadius: 8).stroke(Color.line, lineWidth: 2))');
    expect(find(s, 'border-color')).toMatchObject({ tokenRef: 'Color.line', value: { a: 0.1 } });
    expect(numOf(find(s, 'border-width'))).toBe(2);
    const defaulted = swiftui('Text("x").overlay(Capsule().strokeBorder(Color.black))');
    expect(find(defaulted, 'border-width')).toMatchObject({ value: { value: 1 }, confidence: 0.8 });
    expect(swiftui('Text("x").overlay(Image("i"))').props).toEqual([]);
    const border = swiftui('Text("x").border(Color.black, width: 3)');
    expect([hexOf(find(border, 'border-color')), numOf(find(border, 'border-width'))]).toEqual(['#000000', 3]);
  });

  it('last occurrence wins for the same field', () => {
    const s = swiftui('HStack { Image("i").frame(height: 16) }.frame(height: 48)');
    expect(numOf(find(s, 'height'))).toBe(48);
    expect(s.props.filter((p) => p.field === 'height')).toHaveLength(1);
  });

  it('variant props from nested and referenced enums', () => {
    const s = swiftui(
      'Text("x")',
      'enum Tone: String { case info = "i", warning\n case `default` }\nenum Unused { case a }',
    ).variantProps;
    expect(s).toEqual([]);
    const content = `enum Tone { case info, warning(Color) }\nenum Unused { case a }\nstruct Thing: View {\n  enum Size: CaseIterable { case sm, lg }\n  var tone: Tone = .warning\n  var size = Size.lg\n  let other: Size\n  var body: some View { Text("x") }\n}`;
    const spec = extractSpec(comp('Thing', 'ios', 'swiftui', 'T.swift'), { path: 'T.swift', content }, tokens);
    expect(spec.variantProps).toEqual([
      { name: 'tone', values: ['info', 'warning'], defaultValue: 'warning' },
      { name: 'size', values: ['sm', 'lg'], defaultValue: 'lg' },
    ]);
  });

  it('variant default must be a known case; whole-file fallback ignores unreferenced enums', () => {
    const content = `enum Kind { case a, b }\nstruct Other {}\nvar kind: Kind = .zzz`;
    const spec = extractSpec(comp('Missing', 'ios', 'swiftui', 'K.swift'), { path: 'K.swift', content }, tokens);
    expect(spec.variantProps).toEqual([{ name: 'kind', values: ['a', 'b'] }]);
  });
});
