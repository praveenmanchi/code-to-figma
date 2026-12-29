import { describe, expect, it } from 'vitest';
import type { CodeToken, SourceFile } from '../../shared/types';
import { androidQualifiers, parseAndroidValues, resolveAndroidAliases } from './android';

const COLORS: SourceFile = {
  path: 'app/src/main/res/values/colors.xml',
  content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <!-- Brand -->
    <color name="brand_primary">#1F5EFF</color>
    <color name="brand_primary_translucent">#801F5EFF</color>
    <color name="surface">#FFF</color>
    <color name="button_background">@color/brand_primary</color>
    <color name="button_pressed">@color/button_background</color>
    <color name="on_surface">@android:color/black</color>
    <color name="themed">?attr/colorPrimary</color>
    <color name="broken">not-a-color</color>
    <color>#000000</color>
    <item name="scrim" type="color">#66000000</item>
    <string name="app_name">Acme</string>
    <string-array name="planets"><item>Mercury</item></string-array>
    <integer name="max_lines">3</integer>
</resources>`,
};

const NIGHT: SourceFile = {
  path: 'app/src/main/res/values-night-v31/colors.xml',
  content: `<resources>
  <color name="surface">#121212</color>
  <color name="button_background">@color/brand_primary_dark</color>
  <color name="brand_primary_dark">#8AB4FF</color>
</resources>`,
};

const DIMENS: SourceFile = {
  path: 'app/src/main/res/values-sw600dp/dimens.xml',
  content: `<resources>
    <dimen name="spacing_md">16dp</dimen>
    <dimen name="text_body">14sp</dimen>
    <dimen name="hairline">0.5px</dimen>
    <dimen name="card_padding">@dimen/spacing_md</dimen>
    <dimen name="weird">wide</dimen>
    <item name="ratio" type="dimen" format="float">0.75</item>
    <item name="icon_size" type="dimen">24dip</item>
</resources>`,
};

const STYLES: SourceFile = {
  path: 'res/values/styles.xml',
  content: `<resources>
    <style name="Widget.Acme.Button" parent="Widget.MaterialComponents.Button">
        <item name="android:textColor">@color/brand_primary</item>
    </style>
    <style name="Widget.Acme.Button.Outlined"/>
    <style name="AppTheme"/>
</resources>`,
};

function byName(tokens: readonly CodeToken[], name: string): CodeToken | undefined {
  return tokens.find((t) => t.name === name);
}

describe('androidQualifiers', () => {
  it('extracts folder qualifiers', () => {
    expect(androidQualifiers('res/values/colors.xml')).toEqual([]);
    expect(androidQualifiers('res/values-night-v31/colors.xml')).toEqual(['night', 'v31']);
    expect(androidQualifiers('colors.xml')).toEqual([]);
  });
});

describe('parseAndroidValues', () => {
  it('parses colors, aliases and items', () => {
    const tokens = parseAndroidValues(COLORS);
    expect(tokens.map((t) => t.name)).toEqual([
      'brand_primary',
      'brand_primary_translucent',
      'surface',
      'button_background',
      'button_pressed',
      'on_surface',
      'themed',
      'broken',
      'scrim',
    ]);
    const primary = byName(tokens, 'brand_primary');
    expect(primary).toMatchObject({
      platform: 'android',
      kind: 'color',
      rawValue: '#1F5EFF',
      line: 4,
      qualifiers: [],
      source: 'android-colors',
      file: COLORS.path,
    });
    expect(primary?.value).toEqual({ type: 'color', r: 0.1216, g: 0.3686, b: 1, a: 1 });
    expect(byName(tokens, 'brand_primary_translucent')?.value).toMatchObject({ a: 0.502 });
    expect(byName(tokens, 'button_background')?.value).toEqual({ type: 'alias', ref: '@color/brand_primary' });
    expect(byName(tokens, 'themed')?.value).toBeUndefined();
    expect(byName(tokens, 'broken')?.value).toBeUndefined();
    expect(byName(tokens, 'scrim')?.value).toMatchObject({ type: 'color', a: 0.4 });
  });

  it('parses dimens with qualifiers', () => {
    const tokens = parseAndroidValues(DIMENS);
    expect(byName(tokens, 'spacing_md')).toMatchObject({
      kind: 'dimension',
      source: 'android-dimens',
      qualifiers: ['sw600dp'],
      value: { type: 'number', value: 16, unit: 'dp' },
    });
    expect(byName(tokens, 'text_body')?.value).toEqual({ type: 'number', value: 14, unit: 'sp' });
    expect(byName(tokens, 'hairline')?.value).toEqual({ type: 'number', value: 0.5, unit: 'px' });
    expect(byName(tokens, 'card_padding')?.value).toEqual({ type: 'alias', ref: '@dimen/spacing_md' });
    expect(byName(tokens, 'weird')?.value).toBeUndefined();
    expect(byName(tokens, 'ratio')?.value).toEqual({ type: 'number', value: 0.75, unit: 'none' });
    expect(byName(tokens, 'icon_size')?.value).toEqual({ type: 'number', value: 24, unit: 'dp' });
  });

  it('parses styles as other tokens', () => {
    const tokens = parseAndroidValues(STYLES);
    expect(tokens).toHaveLength(3);
    expect(tokens[0]).toMatchObject({
      name: 'Widget.Acme.Button',
      kind: 'other',
      source: 'android-styles',
      rawValue: 'Widget.MaterialComponents.Button',
      value: { type: 'string', value: 'Widget.MaterialComponents.Button' },
    });
    expect(tokens[1]).toMatchObject({ rawValue: 'Widget.Acme.Button', value: { type: 'string' } });
    expect(tokens[2]).toMatchObject({ rawValue: '', value: undefined });
  });

  it('returns [] for non-resource or malformed xml', () => {
    expect(parseAndroidValues({ path: 'res/values/x.xml', content: '<selector/>' })).toEqual([]);
    expect(parseAndroidValues({ path: 'res/values/x.xml', content: '' })).toEqual([]);
    expect(parseAndroidValues({ path: 'res/values/x.xml', content: '<<<>>>' })).toEqual([]);
  });
});

describe('resolveAndroidAliases', () => {
  const all = [...parseAndroidValues(COLORS), ...parseAndroidValues(NIGHT), ...parseAndroidValues(DIMENS)];
  const resolved = resolveAndroidAliases(all);

  it('resolves alias chains preferring same qualifiers', () => {
    const def = resolved.find((t) => t.name === 'button_pressed');
    expect(def?.value).toEqual({ type: 'color', r: 0.1216, g: 0.3686, b: 1, a: 1 });
    expect(def?.rawValue).toBe('@color/button_background');
    const night = resolved.find((t) => t.name === 'button_background' && t.qualifiers.includes('night'));
    expect(night?.value).toMatchObject({ type: 'color', r: 0.5412 });
  });

  it('resolves framework colors and dimens across qualifiers', () => {
    expect(resolved.find((t) => t.name === 'on_surface')?.value).toEqual({ type: 'color', r: 0, g: 0, b: 0, a: 1 });
    expect(resolved.find((t) => t.name === 'card_padding')?.value).toEqual({ type: 'number', value: 16, unit: 'dp' });
  });

  it('is cycle-safe and leaves unresolved aliases untouched', () => {
    const base: CodeToken = {
      name: 'a',
      platform: 'android',
      kind: 'color',
      rawValue: '@color/b',
      value: { type: 'alias', ref: '@color/b' },
      file: 'res/values/c.xml',
      line: 1,
      qualifiers: [],
      source: 'android-colors',
    };
    const b: CodeToken = { ...base, name: 'b', rawValue: '@color/a', value: { type: 'alias', ref: '@color/a' } };
    const missing: CodeToken = { ...base, name: 'm', value: { type: 'alias', ref: '@color/nope' } };
    const weird: CodeToken = { ...base, name: 'w', value: { type: 'alias', ref: '?attr/x' } };
    const input = [base, b, missing, weird];
    const out = resolveAndroidAliases(input);
    expect(out).toEqual(input);
    expect(out[0]).toBe(base);
  });

  it('does not mutate inputs', () => {
    const copy = JSON.parse(JSON.stringify(all)) as CodeToken[];
    resolveAndroidAliases(all);
    expect(all).toEqual(copy);
  });
});
