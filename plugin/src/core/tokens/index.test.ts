import { describe, expect, it } from 'vitest';
import type { SourceFile } from '../../shared/types';
import { extractTokens, tokenParserFor } from './index';

const ANDROID: SourceFile[] = [
  {
    path: 'app/src/main/res/values/colors.xml',
    content: '<resources><color name="primary">#1F5EFF</color><color name="button_bg">@color/primary</color></resources>',
  },
  { path: 'app/src/main/res/values-night/colors.xml', content: '<resources><color name="primary">#8AB4FF</color></resources>' },
  { path: 'app/src/main/res/values/dimens.xml', content: '<resources><dimen name="gap">8dp</dimen></resources>' },
  { path: 'app/src/main/res/layout/activity_main.xml', content: '<LinearLayout/>' },
  { path: 'app/build.gradle', content: 'android {}' },
];

const IOS: SourceFile[] = [
  {
    path: 'App/Assets.xcassets/Brand.colorset/Contents.json',
    content: JSON.stringify({ colors: [{ idiom: 'universal', color: { 'color-space': 'srgb', components: { red: '1', green: '0', blue: '0', alpha: '1' } } }] }),
  },
  { path: 'App/Assets.xcassets/Broken.colorset/Contents.json', content: '{ nope' },
  { path: 'App/Theme.swift', content: 'enum Spacing { static let md: CGFloat = 16 }' },
  { path: 'App/Bad.swift', content: undefined as unknown as string },
];

const WEB: SourceFile[] = [
  { path: 'src/index.css', content: ':root { --brand: #1f5eff; }\n@theme { --color-accent: red; }' },
  { path: 'src/Button.module.css', content: '.btn { --pad: 4px; }' },
  { path: 'src/_vars.scss', content: '$gap: 8px;' },
  { path: 'src/broken.css', content: ':root { --a: 1px;' },
  { path: 'tailwind.config.ts', content: "export default { theme: { extend: { colors: { brand: '#1f5eff' } } } }" },
  { path: 'src/App.tsx', content: 'export const App = () => null' },
];

describe('tokenParserFor', () => {
  it('dispatches by platform and path', () => {
    expect(tokenParserFor('ios', 'A.colorset/Contents.json')).not.toBeNull();
    expect(tokenParserFor('ios', 'Foo.json')).toBeNull();
    expect(tokenParserFor('android', 'res/values-sw600dp/dimens.xml')).not.toBeNull();
    expect(tokenParserFor('android', 'res/layout/main.xml')).toBeNull();
    expect(tokenParserFor('android', 'Theme.swift')).toBeNull();
    expect(tokenParserFor('web', 'tailwind.config.cjs')).not.toBeNull();
    expect(tokenParserFor('web', 'styles/main.sass')).not.toBeNull();
    expect(tokenParserFor('web', 'res/values/colors.xml')).toBeNull();
  });
});

describe('extractTokens', () => {
  it('extracts and resolves android tokens', () => {
    const res = extractTokens('android', ANDROID);
    expect(res.tokens).toHaveLength(4);
    const alias = res.tokens.find((t) => t.name === 'button_bg');
    expect(alias?.value).toMatchObject({ type: 'color', r: 0.1216 });
    expect(res.tokenFiles).toEqual([
      { path: 'app/src/main/res/values/colors.xml', format: 'android-colors', count: 2 },
      { path: 'app/src/main/res/values-night/colors.xml', format: 'android-colors', count: 1 },
      { path: 'app/src/main/res/values/dimens.xml', format: 'android-dimens', count: 1 },
    ]);
    expect(res.issues).toEqual([]);
  });

  it('extracts ios tokens and catches per-file failures', () => {
    const res = extractTokens('ios', IOS);
    expect(res.tokens.map((t) => t.name)).toEqual(['Brand', 'Spacing.md']);
    expect(res.issues).toHaveLength(2);
    expect(res.issues[0]).toMatchObject({ file: 'App/Assets.xcassets/Broken.colorset/Contents.json', severity: 'warning' });
    expect(res.issues[1]).toMatchObject({ file: 'App/Bad.swift', severity: 'error' });
  });

  it('extracts web tokens and summarises formats per file', () => {
    const res = extractTokens('web', WEB);
    expect(res.tokens.map((t) => t.name)).toEqual(['--brand', '--color-accent', '--pad', '$gap', 'brand']);
    expect(res.tokenFiles).toEqual([
      { path: 'src/index.css', format: 'css-vars', count: 1 },
      { path: 'src/index.css', format: 'tailwind-v4-theme', count: 1 },
      { path: 'src/Button.module.css', format: 'css-vars', count: 1 },
      { path: 'src/_vars.scss', format: 'scss-vars', count: 1 },
      { path: 'tailwind.config.ts', format: 'tailwind-v3-config', count: 1 },
    ]);
    expect(res.issues).toHaveLength(1);
    expect(res.issues[0].file).toBe('src/broken.css');
  });

  it('handles an empty file list', () => {
    expect(extractTokens('web', [])).toEqual({ tokens: [], tokenFiles: [], issues: [] });
  });
});
