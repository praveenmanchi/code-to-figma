import { describe, expect, it } from 'vitest';
import type { SourceFile } from '../../shared/types';
import { detectPlatform, detectStacks } from './detect';

const f = (path: string, content = ''): SourceFile => ({ path, content });

const SWIFTUI = f(
  'Sources/DS/AcmeButton.swift',
  `import SwiftUI

public struct AcmeButton: View {
    public var body: some View { Text("Go") }
}
`,
);

const SWIFTUI_NO_IMPORT = f(
  'Sources/DS/Chip.swift',
  `struct Chip: Equatable, View {
    var body: some View { EmptyView() }
}
`,
);

const UIKIT = f(
  'Sources/Legacy/AcmeTextField.swift',
  `import UIKit

final class AcmeTextField: UITextField {
    override init(frame: CGRect) { super.init(frame: frame) }
}
`,
);

const UIKIT_VIEW_ONLY = f('Sources/Legacy/Card.swift', 'final class CardView: UIView {}');

const LAYOUT = f(
  'app/src/main/res/layout/view_primary_button.xml',
  `<com.google.android.material.button.MaterialButton xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="wrap_content"
    android:layout_height="48dp" />`,
);
const VALUES_NIGHT = f('app/src/main/res/values-night/colors.xml', '<resources><color name="bg">#000</color></resources>');
const MANIFEST = f('app/src/main/AndroidManifest.xml', '<manifest package="com.acme" />');

const REACT = f(
  'src/components/Button.tsx',
  `import { cva } from 'class-variance-authority';
export function Button({ children }: { children: React.ReactNode }) {
  return <button className="bg-brand-primary rounded-md">{children}</button>;
}
`,
);
const REACT_SELF_CLOSING = f('src/components/Icon.jsx', 'export const Icon = () => <svg width={16} />;');
const REACT_FRAGMENT = f('src/components/List.tsx', 'export const List = () => <>{items}</>;');
const TSX_NO_JSX = f('src/hooks/useToggle.tsx', 'export function useToggle() { return useState<boolean>(false); }');
const TS_UTIL = f('src/lib/cn.ts', 'export const cn = (...c: string[]) => c.join(" ");');

const TW_CONFIG = f('tailwind.config.ts', 'export default { theme: { extend: {} } }');
const TW_V4 = f('src/app/globals.css', '@import "tailwindcss";\n@theme { --color-brand: #1f5eff; }');
const TW_V3_DIRECTIVE = f('src/styles/base.css', '@tailwind base;\n@tailwind components;');
const PLAIN_CSS = f('src/styles/reset.css', '*, *::before { box-sizing: border-box; }');
const SCSS = f('src/styles/_tokens.scss', '$brand: #1f5eff;');
const SASS = f('src/styles/base.sass', '$brand: #1f5eff');
const CSS_MODULE = f('src/components/Card.module.css', '.root { padding: var(--space-4); }');
const SCSS_MODULE = f('src/components/Tag.module.scss', '.root { color: $brand; }');
const COLORSET = f('Assets.xcassets/Brand.colorset/Contents.json', '{}');

describe('detectStacks', () => {
  it('detects SwiftUI by import or View conformance', () => {
    expect(detectStacks([SWIFTUI])).toEqual(['swiftui']);
    expect(detectStacks([SWIFTUI_NO_IMPORT])).toEqual(['swiftui']);
  });

  it('detects UIKit and does not confuse UIView with View', () => {
    expect(detectStacks([UIKIT])).toEqual(['uikit']);
    expect(detectStacks([UIKIT_VIEW_ONLY])).toEqual([]);
  });

  it('detects Android XML from res/layout and res/values only', () => {
    expect(detectStacks([LAYOUT])).toEqual(['android-xml']);
    expect(detectStacks([VALUES_NIGHT])).toEqual(['android-xml']);
    expect(detectStacks([MANIFEST])).toEqual([]);
  });

  it('detects React only in tsx/jsx files that contain JSX', () => {
    expect(detectStacks([REACT])).toEqual(['react']);
    expect(detectStacks([REACT_SELF_CLOSING])).toEqual(['react']);
    expect(detectStacks([REACT_FRAGMENT])).toEqual(['react']);
    expect(detectStacks([TSX_NO_JSX, TS_UTIL])).toEqual([]);
  });

  it('detects Tailwind from config, v4 import or v3 directives', () => {
    expect(detectStacks([TW_CONFIG])).toEqual(['tailwind']);
    expect(detectStacks([TW_V4])).toEqual(['tailwind', 'css']);
    expect(detectStacks([TW_V3_DIRECTIVE])).toEqual(['tailwind', 'css']);
  });

  it('detects css, scss/sass and css modules', () => {
    expect(detectStacks([PLAIN_CSS])).toEqual(['css']);
    expect(detectStacks([SCSS])).toEqual(['scss']);
    expect(detectStacks([SASS])).toEqual(['scss']);
    expect(detectStacks([CSS_MODULE])).toEqual(['css-modules']);
    expect(detectStacks([SCSS_MODULE])).toEqual(['scss', 'css-modules']);
  });

  it('returns stacks in canonical order without duplicates', () => {
    const stacks = detectStacks([CSS_MODULE, REACT, PLAIN_CSS, UIKIT, SWIFTUI, TW_CONFIG, LAYOUT, SCSS, REACT_FRAGMENT]);
    expect(stacks).toEqual(['swiftui', 'uikit', 'android-xml', 'react', 'tailwind', 'css', 'scss', 'css-modules']);
  });

  it('returns [] for no files or irrelevant files', () => {
    expect(detectStacks([])).toEqual([]);
    expect(detectStacks([COLORSET])).toEqual([]);
  });
});

describe('detectPlatform', () => {
  it('votes iOS for Swift and colorsets', () => {
    expect(detectPlatform([SWIFTUI, UIKIT, COLORSET, PLAIN_CSS])).toBe('ios');
  });

  it('votes Android for res xml and manifests', () => {
    expect(detectPlatform([LAYOUT, VALUES_NIGHT, MANIFEST, SWIFTUI])).toBe('android');
  });

  it('votes web for tsx/ts/css/tailwind config', () => {
    expect(detectPlatform([REACT, TS_UTIL, TW_CONFIG, SCSS, SWIFTUI])).toBe('web');
  });

  it('returns null on ties or no signal', () => {
    expect(detectPlatform([SWIFTUI, REACT])).toBeNull();
    expect(detectPlatform([])).toBeNull();
    expect(detectPlatform([f('tokens.json'), f('pom.xml')])).toBeNull();
  });
});
