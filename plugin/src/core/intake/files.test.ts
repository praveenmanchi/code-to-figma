import { describe, expect, it } from 'vitest';
import { strToU8, zipSync, type Zippable } from 'fflate';
import { DEFAULT_MAX_TOTAL_BYTES, IGNORED_DIRS, isIgnoredPath, isRelevantFile, readFileList, readZip } from './files';

const SWIFT_BUTTON = `import SwiftUI

struct AcmeButton: View {
    enum Style { case primary, secondary }
    var body: some View {
        Text("Tap").foregroundColor(Color.brandPrimary)
    }
}
`;

const COLORSET = JSON.stringify({
  colors: [{ idiom: 'universal', color: { 'color-space': 'srgb', components: { red: '0.122', green: '0.369', blue: '1.000', alpha: '1.000' } } }],
  info: { author: 'xcode', version: 1 },
});

const ANDROID_COLORS = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="brand_primary">#FF1F5EFF</color>
</resources>
`;

describe('isRelevantFile', () => {
  it.each([
    'Sources/DesignSystem/AcmeButton.swift',
    'app/src/main/res/values/colors.xml',
    'Assets.xcassets/BrandPrimary.colorset/Contents.json',
    'tokens/design-tokens.json',
    'src/tokens.json',
    'src/theme/brand.tokens.json',
    'src/components/Button.tsx',
    'src/components/Button.jsx',
    'src/lib/cn.ts',
    'src/legacy/util.js',
    'src/styles/globals.css',
    'src/styles/_vars.scss',
    'src/styles/base.sass',
    'src/components/Button.module.css',
    'tailwind.config.js',
    'tailwind.config.cjs',
    'tailwind.config.mjs',
  ])('accepts %s', (p) => {
    expect(isRelevantFile(p)).toBe(true);
  });

  it.each([
    'package.json',
    'Assets.xcassets/Contents.json',
    'Assets.xcassets/AppIcon.appiconset/Contents.json',
    'README.md',
    'src/types/global.d.ts',
    'public/vendor.min.js',
    'node_modules/react/index.js',
    'ios/Pods/Alamofire/Source/Session.swift',
    'app/build/generated/R.xml',
    '.git/config.xml',
    'logo.png',
    '',
  ])('rejects %s', (p) => {
    expect(isRelevantFile(p)).toBe(false);
  });

  it('exposes the ignored directories', () => {
    expect(IGNORED_DIRS).toContain('node_modules');
    expect(IGNORED_DIRS).toContain('DerivedData');
    expect(isIgnoredPath('a/.gradle/x.xml')).toBe(true);
    expect(isIgnoredPath('a/src/x.xml')).toBe(false);
  });
});

function fakeFile(path: string, content: string, size = content.length): { path: string; size: number; text(): Promise<string> } {
  return { path, size, text: () => Promise.resolve(content) };
}

describe('readFileList', () => {
  it('strips the picked root folder and keeps relevant files sorted', async () => {
    const result = await readFileList([
      fakeFile('acme-ios/Sources/DesignSystem/Spacing.swift', 'enum Spacing { static let md: CGFloat = 16 }'),
      fakeFile('acme-ios/Sources/DesignSystem/AcmeButton.swift', SWIFT_BUTTON),
      fakeFile('acme-ios/README.md', '# Acme'),
      fakeFile('acme-ios/Pods/Lib/Lib.swift', 'import UIKit'),
    ]);
    expect(result.rootLabel).toBe('acme-ios');
    expect(result.files.map((f) => f.path)).toEqual([
      'Sources/DesignSystem/AcmeButton.swift',
      'Sources/DesignSystem/Spacing.swift',
    ]);
    expect(result.files[0].content).toBe(SWIFT_BUTTON);
    expect(result.skipped).toBe(2);
  });

  it('normalises Windows separators', async () => {
    const result = await readFileList([fakeFile('web\\src\\Button.tsx', 'export const Button = () => <button />;')]);
    expect(result.rootLabel).toBe('web');
    expect(result.files[0].path).toBe('src/Button.tsx');
  });

  it('uses "folder" when there is no common root', async () => {
    const result = await readFileList([fakeFile('a.css', ':root{}'), fakeFile('b/c.css', ':root{}')]);
    expect(result.rootLabel).toBe('folder');
    expect(result.files.map((f) => f.path)).toEqual(['a.css', 'b/c.css']);
  });

  it('skips oversized, unreadable, traversal and over-limit files', async () => {
    const unreadable = { path: 'w/src/bad.css', size: 10, text: (): Promise<string> => Promise.reject(new Error('EACCES')) };
    const result = await readFileList(
      [
        fakeFile('w/src/big.css', 'x', 2_000_000),
        unreadable,
        fakeFile('../w/escape.css', ':root{}'),
        fakeFile('w/src/a.css', ':root{}'),
        fakeFile('w/src/b.css', ':root{}'),
        fakeFile('w/src/c.css', ':root{}'),
      ],
      { maxFiles: 2 },
    );
    expect(result.files.map((f) => f.path)).toEqual(['src/a.css', 'src/b.css']);
    expect(result.skipped).toBe(4);
  });

  it('honours a custom maxFileBytes', async () => {
    const result = await readFileList([fakeFile('w/a.css', ':root{--x:1px}')], { maxFileBytes: 4 });
    expect(result.files).toEqual([]);
    expect(result.skipped).toBe(1);
  });

  it('does not mutate the input list', async () => {
    const input = Object.freeze([fakeFile('w/b.css', 'b'), fakeFile('w/a.css', 'a')]);
    await readFileList(input);
    expect(input.map((f) => f.path)).toEqual(['w/b.css', 'w/a.css']);
  });
});

function zip(entries: Zippable): Uint8Array {
  return zipSync(entries);
}

describe('readZip', () => {
  it('reads a GitHub-style archive and strips the top folder', () => {
    const bytes = zip({
      'acme-android-main/': {},
      'acme-android-main/app/src/main/res/values/colors.xml': strToU8(ANDROID_COLORS),
      'acme-android-main/app/build.gradle': strToU8('plugins {}'),
      'acme-android-main/app/build/intermediates/colors.xml': strToU8(ANDROID_COLORS),
      'acme-android-main/ios/Assets.xcassets/BrandPrimary.colorset/Contents.json': strToU8(COLORSET),
    });
    const result = readZip(bytes);
    expect(result.rootLabel).toBe('acme-android-main');
    expect(result.files.map((f) => f.path)).toEqual([
      'app/src/main/res/values/colors.xml',
      'ios/Assets.xcassets/BrandPrimary.colorset/Contents.json',
    ]);
    expect(result.files[0].content).toBe(ANDROID_COLORS);
    expect(result.skipped).toBe(2);
    expect(result.error).toBeUndefined();
  });

  it('uses "archive" when files sit at the top level and ignores macOS junk', () => {
    const bytes = zip({
      'Button.tsx': strToU8('export function Button() { return <button className="bg-brand" />; }'),
      'styles/globals.css': strToU8('@import "tailwindcss";'),
      '__MACOSX/._Button.tsx': strToU8('junk'),
      'styles/._globals.css': strToU8('junk'),
      'styles/.DS_Store': strToU8('junk'),
    });
    const result = readZip(bytes);
    expect(result.rootLabel).toBe('archive');
    expect(result.files.map((f) => f.path)).toEqual(['Button.tsx', 'styles/globals.css']);
    expect(result.skipped).toBe(0);
  });

  it('drops traversal entries and strips absolute paths', () => {
    const bytes = zip({
      '../../evil.swift': strToU8('import UIKit'),
      'pkg/../../evil2.swift': strToU8('import UIKit'),
      'pkg/Sources/Ok.swift': strToU8(SWIFT_BUTTON),
    });
    const result = readZip(bytes);
    expect(result.files.map((f) => f.path)).toEqual(['Sources/Ok.swift']);
    expect(result.rootLabel).toBe('pkg');
    expect(result.skipped).toBe(2);
  });

  it('skips oversized entries before inflating and caps file count', () => {
    const big = strToU8(`:root { --pad: ${'1px '.repeat(400)}; }`);
    const bytes = zip({
      'site/a.css': strToU8(':root{--a:1px}'),
      'site/b.css': strToU8(':root{--b:1px}'),
      'site/c.css': strToU8(':root{--c:1px}'),
      'site/big.css': big,
    });
    const result = readZip(bytes, { maxFileBytes: 1000, maxFiles: 2 });
    expect(result.files.map((f) => f.path)).toEqual(['a.css', 'b.css']);
    expect(result.skipped).toBe(2);
  });

  it('decodes invalid UTF-8 without throwing', () => {
    const bytes = zip({ 'x/a.css': new Uint8Array([0x3a, 0xff, 0xfe, 0x7b, 0x7d]) });
    const result = readZip(bytes);
    expect(result.files[0].content).toContain('\uFFFD');
  });

  it('returns an error instead of throwing on corrupt bytes', () => {
    const result = readZip(new Uint8Array([1, 2, 3, 4, 5]));
    expect(result.files).toEqual([]);
    expect(result.rootLabel).toBe('archive');
    expect(result.error).toMatch(/zip/i);
  });

  it('handles an empty archive', () => {
    const result = readZip(zip({}));
    expect(result).toEqual({ files: [], skipped: 0, rootLabel: 'archive' });
  });
});

describe('total decompressed budget (finding 30)', () => {
  it('stops inflating zip entries once maxTotalBytes is reached', () => {
    const big = 'a'.repeat(1000);
    const bytes = zip({ 'r/a.css': strToU8(big), 'r/b.css': strToU8(big), 'r/c.css': strToU8(big) });
    const result = readZip(bytes, { maxTotalBytes: 2500 });
    expect(result.files.map((f) => f.path)).toEqual(['a.css', 'b.css']);
    expect(result.skipped).toBe(1);
  });

  it('applies the same budget to picked folders', async () => {
    const big = 'a'.repeat(1000);
    const result = await readFileList([fakeFile('w/a.css', big), fakeFile('w/b.css', big), fakeFile('w/c.css', big)], { maxTotalBytes: 2500 });
    expect(result.files.map((f) => f.path)).toEqual(['a.css', 'b.css']);
    expect(result.skipped).toBe(1);
  });

  it('has a finite default budget', () => {
    expect(DEFAULT_MAX_TOTAL_BYTES).toBeLessThanOrEqual(128 * 1024 * 1024);
  });
});
