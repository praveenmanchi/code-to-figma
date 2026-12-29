import { describe, expect, it } from 'vitest';
import { blankSwiftNoise } from './swiftLexer';
import { createLineLookup, findMatchingBrace } from './text';

describe('blankSwiftNoise', () => {
  it('keeps length and newlines while blanking comments', () => {
    const src = 'let a = 1 // struct Fake: View {\n/* outer /* nested */ still */ let b = 2\n';
    const out = blankSwiftNoise(src);
    expect(out).toHaveLength(src.length);
    expect(out).not.toContain('Fake');
    expect(out).not.toContain('still');
    expect(out).toContain('let b = 2');
    expect(out.split('\n')).toHaveLength(src.split('\n').length);
  });

  it('blanks string contents but keeps quotes so offsets map to the source', () => {
    const src = 'Color("brandPrimary") + "struct X: View {}"';
    const out = blankSwiftNoise(src);
    expect(out.startsWith('Color("')).toBe(true);
    const open = out.indexOf('"');
    const close = out.indexOf('"', open + 1);
    expect(src.slice(open + 1, close)).toBe('brandPrimary');
    expect(out).not.toContain('View');
  });

  it('handles escapes, interpolation, multi-line and raw strings', () => {
    const src = [
      'let a = "say \\"hi\\" \\(name + ")")" ; let ok = 1',
      'let m = """',
      'struct Hidden: View {}',
      '"""',
      'let r = #"raw "quoted" struct R: View"#; let after = 2',
    ].join('\n');
    const out = blankSwiftNoise(src);
    expect(out).toContain('let ok = 1');
    expect(out).not.toContain('Hidden');
    expect(out).not.toContain('struct R');
    expect(out).toContain('let after = 2');
    expect(out.split('\n')).toHaveLength(5);
  });

  it('survives unterminated strings and comments', () => {
    expect(blankSwiftNoise('let a = "oops').length).toBe(13);
    expect(blankSwiftNoise('/* never closed').trim()).toBe('');
    expect(blankSwiftNoise('let s = "\\(unterminated').length).toBe(23);
  });
});

describe('text helpers', () => {
  it('maps offsets to 1-based lines', () => {
    const lineAt = createLineLookup('a\nbb\n\nccc');
    expect(lineAt(0)).toBe(1);
    expect(lineAt(2)).toBe(2);
    expect(lineAt(5)).toBe(3);
    expect(lineAt(6)).toBe(4);
    expect(lineAt(999)).toBe(4);
  });

  it('finds matching braces or falls back to the end', () => {
    const code = 'a { b { c } d } e';
    expect(findMatchingBrace(code, 2)).toBe(14);
    expect(findMatchingBrace('{ {', 0)).toBe(2);
  });
});
