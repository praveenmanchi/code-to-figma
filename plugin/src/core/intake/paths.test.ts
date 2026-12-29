import { describe, expect, it } from 'vitest';
import { commonRoot, normalisePath, stripRoot } from './paths';

describe('normalisePath', () => {
  it('converts backslashes and strips leading slashes / ./', () => {
    expect(normalisePath('acme-ios\\Sources\\Button.swift')).toBe('acme-ios/Sources/Button.swift');
    expect(normalisePath('/abs/path/x.css')).toBe('abs/path/x.css');
    expect(normalisePath('./src//ui/x.tsx')).toBe('src/ui/x.tsx');
    expect(normalisePath('C:\\work\\app\\x.swift')).toBe('work/app/x.swift');
  });

  it('rejects traversal and empty paths', () => {
    expect(normalisePath('../etc/passwd')).toBeNull();
    expect(normalisePath('a/../../b.swift')).toBeNull();
    expect(normalisePath('')).toBeNull();
    expect(normalisePath('///')).toBeNull();
  });
});

describe('commonRoot / stripRoot', () => {
  it('finds the shared first segment', () => {
    expect(commonRoot(['acme/a.swift', 'acme/b/c.swift'])).toBe('acme');
  });

  it('returns null when segments differ, a file sits at the top, or no paths', () => {
    expect(commonRoot(['a/x.swift', 'b/y.swift'])).toBeNull();
    expect(commonRoot(['acme/x.swift', 'acme'])).toBeNull();
    expect(commonRoot([])).toBeNull();
  });

  it('strips the root prefix only when present', () => {
    expect(stripRoot('acme/b/c.swift', 'acme')).toBe('b/c.swift');
    expect(stripRoot('other/c.swift', 'acme')).toBe('other/c.swift');
    expect(stripRoot('c.swift', null)).toBe('c.swift');
  });
});
