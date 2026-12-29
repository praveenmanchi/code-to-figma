import { describe, expect, it } from 'vitest';
import { discoverAndroidComponents } from './androidXml';

const LAYOUT = `<?xml version="1.0" encoding="utf-8"?>
<!-- android:textColor="@color/commented_out" -->
<com.google.android.material.card.MaterialCardView
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    app:cardBackgroundColor="@color/surface"
    app:cardCornerRadius="@dimen/radius_lg"
    style="@style/Widget.Acme.Card">

    <TextView
        android:id="@+id/title"
        android:textColor="?attr/colorOnSurface"
        android:textAppearance="?textAppearanceTitleMedium"
        android:padding="@dimen/spacing_md"
        android:background="@android:color/transparent"
        android:tint="?android:attr/textColorPrimary"
        android:textColor2="@color/surface" />
</com.google.android.material.card.MaterialCardView>
`;

const SELECTOR_IN_LAYOUT = `<?xml version="1.0" encoding="utf-8"?>
<selector xmlns:android="http://schemas.android.com/apk/res/android">
    <item android:state_pressed="true" android:color="@color/brand_pressed"/>
    <item android:state_enabled="false" android:color="@color/brand_disabled"/>
    <item android:color="@color/brand"/>
</selector>
`;

const STYLES = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.Acme" parent="Theme.Material3.DayNight">
        <item name="colorPrimary">@color/brand</item>
    </style>

    <style name="Widget.Acme.Button" parent="Widget.Material3.Button">
        <item name="backgroundTint">@color/brand</item>
        <item name="cornerRadius">@dimen/radius_md</item>
    </style>
    <style name="Widget.Acme.Button.Outlined" parent="@style/Widget.Material3.Button.OutlinedButton">
        <item name="strokeColor">?attr/colorOutline</item>
    </style>
    <style name="Widget.Acme.TextInputLayout.Filled" parent="Widget.Material3.TextInputLayout.FilledBox"/>
    <style name="Widget.Chip" />
</resources>
`;

describe('discoverAndroidComponents', () => {
  it('creates one component per layout file with token refs', () => {
    const result = discoverAndroidComponents({ path: 'app/src/main/res/layout/item_product_card.xml', content: LAYOUT });
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      name: 'item_product_card',
      key: 'productcard',
      platform: 'android',
      stack: 'android-xml',
      line: 3,
      variantHints: [],
    });
    expect(result[0].tokenRefs).toEqual([
      '@color/surface',
      '@dimen/radius_lg',
      '@style/Widget.Acme.Card',
      '?attr/colorOnSurface',
      '?attr/textAppearanceTitleMedium',
      '@dimen/spacing_md',
      '?android:attr/textColorPrimary',
    ]);
  });

  it('supports qualified layout folders and lists selector states as hints', () => {
    const [c] = discoverAndroidComponents({ path: 'res/layout-sw600dp/btn_primary.xml', content: SELECTOR_IN_LAYOUT });
    expect(c.key).toBe('button');
    expect(c.line).toBe(2);
    expect(c.variantHints).toEqual(['state_pressed', 'state_enabled']);
    expect(c.tokenRefs).toEqual(['@color/brand_pressed', '@color/brand_disabled', '@color/brand']);
  });

  it('groups Widget.* styles in values files into components with variants', () => {
    const result = discoverAndroidComponents({ path: 'core/ui/src/main/res/values/styles.xml', content: STYLES });
    expect(result.map((c) => [c.name, c.key, c.line])).toEqual([
      ['Button', 'button', 7],
      ['TextInputLayout', 'textfield', 14],
      ['Chip', 'chip', 15],
    ]);
    expect(result[0].variantHints).toEqual(['Outlined']);
    expect(result[0].tokenRefs).toEqual([
      '@style/Widget.Material3.Button',
      '@color/brand',
      '@dimen/radius_md',
      '@style/Widget.Material3.Button.OutlinedButton',
      '?attr/colorOutline',
    ]);
    expect(result[1].variantHints).toEqual(['Filled']);
    expect(result[1].tokenRefs).toEqual(['@style/Widget.Material3.TextInputLayout.FilledBox']);
    expect(result[2].tokenRefs).toEqual([]);
  });

  it('ignores non-layout/non-values files and malformed content', () => {
    expect(discoverAndroidComponents({ path: 'res/drawable/bg.xml', content: SELECTOR_IN_LAYOUT })).toEqual([]);
    expect(discoverAndroidComponents({ path: 'AndroidManifest.xml', content: '<manifest/>' })).toEqual([]);
    expect(discoverAndroidComponents({ path: 'res/values/colors.xml', content: '<resources><color name="a">#fff' })).toEqual([]);
    const [empty] = discoverAndroidComponents({ path: 'res/layout/empty.xml', content: '' });
    expect(empty).toMatchObject({ name: 'empty', line: 1, tokenRefs: [] });
    expect(discoverAndroidComponents({ path: 'res/values/styles.xml', content: '<style name="Widget.Acme.Card" parent="x"' })).toEqual([]);
  });
});
