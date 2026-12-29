import { describe, expect, it } from 'vitest';
import type { SourceFile } from '../../../shared/types';
import { colorStates, findResFile, resolveColor, resolveDimension, styleItems } from './androidResources';
import { extractSpec } from './index';
import { createTokenLookup } from './tokenLookup';
import { color, comp, dim, find, hexOf, numOf, strOf, tok } from './testUtils';

const tokens = [
  tok('primary', 'android', color(0.1216, 0.3686, 1)),
  tok('primary', 'android', color(0.4, 0.56, 1), ['night']),
  tok('ink', 'android', color(0, 0, 0)),
  tok('space', 'android', dim(8, 'dp')),
  tok('text_body', 'android', dim(16, 'sp')),
];
const lookup = createTokenLookup(tokens);
const NS = 'xmlns:android="http://schemas.android.com/apk/res/android" xmlns:app="http://schemas.android.com/apk/res-auto"';

function layout(name: string, attrs: string, extra: readonly SourceFile[] = []): ReturnType<typeof extractSpec> {
  const file = { path: `res/layout/${name}.xml`, content: `<?xml version="1.0"?>\n<Button ${NS}\n    ${attrs.split(' ').join('\n    ')} />` };
  return extractSpec(comp(name, 'android', 'android-xml', file.path, 2), file, tokens, [file, ...extra]);
}

describe('androidResources', () => {
  const ctx = { lookup, files: [] as SourceFile[] };

  it('resolves dimensions and colours from refs, literals and theme attrs', () => {
    expect(resolveDimension('@dimen/space', ctx)).toEqual({ tokenRef: '@dimen/space', value: { type: 'number', value: 8, unit: 'px' } });
    expect(resolveDimension('1.5rem', ctx).value).toMatchObject({ value: 24 });
    expect(resolveDimension('50%', ctx)).toEqual({});
    expect(resolveDimension('?attr/actionBarSize', ctx)).toEqual({ tokenRef: '?attr/actionBarSize' });
    expect(resolveColor('@android:color/white', ctx).tokenRef).toBe('@color/white');
    expect(resolveColor('#80FF0000', ctx).value).toMatchObject({ r: 1, a: 0.502 });
    expect(resolveColor('nonsense', ctx)).toEqual({});
  });

  it('finds default resources first, falls back to qualified non-night ones', () => {
    const files = [
      { path: 'res/drawable-night/bg.xml', content: '' },
      { path: 'res/drawable-v21/bg.xml', content: '' },
    ];
    expect(findResFile(files, 'drawable', 'bg')?.path).toBe('res/drawable-v21/bg.xml');
    expect(findResFile([{ path: 'res/drawable/bg.xml', content: '' }, ...files], 'drawable', 'bg')?.path).toBe('res/drawable/bg.xml');
  });

  it('returns undefined for missing or empty selectors', () => {
    expect(colorStates('@color/none', ctx)).toBeUndefined();
    const files = [{ path: 'res/color/empty.xml', content: '<selector><item android:state_pressed="false" /></selector>' }];
    expect(colorStates('@color/empty', { lookup, files })).toBeUndefined();
  });

  it('style chains include implicit and explicit parents, guarded against cycles', () => {
    const files = [
      {
        path: 'res/values/styles.xml',
        content: `<resources>
  <style name="Base"><item name="android:minHeight">40dp</item></style>
  <style name="Base.Button"><item name="cornerRadius">4dp</item></style>
  <style name="Loop" parent="@style/Loop2" />
  <style name="Loop2" parent="Loop" />
</resources>`,
      },
    ];
    expect(styleItems(files, 'Base.Button').map((i) => i.attr)).toEqual(['android:minHeight', 'cornerRadius']);
    expect(styleItems(files, 'Loop')).toEqual([]);
    expect(styleItems(files, 'Missing')).toEqual([]);
  });
});

describe('Android layout extraction', () => {
  it('literal dims, padding forms, text attributes, alpha', () => {
    const s = layout(
      'card',
      'android:layout_width="match_parent" android:layout_height="40dp" android:paddingStart="6dp" android:paddingVertical="@dimen/space" android:textSize="@dimen/text_body" android:fontFamily="@font/inter" android:textStyle="bold|italic" android:alpha="0.5" app:strokeColor="@color/ink" app:strokeWidth="1dp" tools:ignore="x"',
    );
    expect(find(s, 'width')).toBeUndefined();
    expect(find(s, 'height')).toMatchObject({ value: { value: 40 }, line: 4 });
    expect(find(s, 'padding-x')).toMatchObject({ value: { value: 6 }, confidence: 0.8 });
    expect(find(s, 'padding-y')?.tokenRef).toBe('@dimen/space');
    expect(numOf(find(s, 'font-size'))).toBe(16);
    expect(find(s, 'font-family')).toMatchObject({ tokenRef: '@font/inter', value: { value: 'inter' } });
    expect(numOf(find(s, 'font-weight'))).toBe(700);
    expect(numOf(find(s, 'opacity'))).toBe(0.5);
    expect(hexOf(find(s, 'border-color'))).toBe('#000000');
    expect(numOf(find(s, 'border-width'))).toBe(1);
  });

  it('literal font family, normal weight, padding shorthand, unknown values', () => {
    const s = layout('x', 'android:fontFamily="sans-serif-medium" android:textStyle="normal" android:padding="4dp" android:alpha="?attr/disabledAlpha" android:textColor="?android:attr/textColorPrimary"');
    expect(strOf(find(s, 'font-family'))).toBe('sans-serif-medium');
    expect(numOf(find(s, 'font-weight'))).toBe(400);
    expect([numOf(find(s, 'padding-x')), numOf(find(s, 'padding-y'))]).toEqual([4, 4]);
    expect(find(s, 'opacity')).toMatchObject({ tokenRef: '?attr/disabledAlpha' });
    expect(find(s, 'foreground')?.value).toBeUndefined();
    expect(find(layout('w', 'android:textFontWeight="?attr/weight"'), 'font-weight')?.tokenRef).toBe('?attr/weight');
    const t = layout('y', 'android:textStyle="italic" android:fontFamily="?attr/fontFamily" android:alpha="half"');
    expect(t.props.map((p) => p.field)).toEqual(['font-family']);
  });

  it('backgroundTint wins over background regardless of attribute order', () => {
    const s = layout('b', 'app:backgroundTint="@color/primary" android:background="@color/ink"');
    expect(hexOf(find(s, 'background'))).toBe('#1F5EFF');
  });

  it('expands colour selectors with alpha, ignores night, keeps first item per state', () => {
    const selector = {
      path: 'res/color/fg.xml',
      content: `<selector ${NS}>
  <item android:state_selected="true" android:color="@color/ink" android:alpha="0.5" />
  <item android:state_checked="true" android:color="#FF0000" />
  <item android:state_focused="true" android:color="#00FF00" />
  <item android:state_hovered="true" android:color="#0000FF" />
  <item android:state_pressed="false" android:color="@color/primary" />
  <item android:color="#FFFFFF" />
</selector>`,
    };
    const s = layout('sel', 'android:textColor="@color/fg"', [selector, { path: 'res/color-night/fg.xml', content: '<selector />' }]);
    expect(hexOf(find(s, 'foreground', 'selected'), true)).toBe('#00000080');
    expect(hexOf(find(s, 'foreground', 'focused'))).toBe('#00FF00');
    expect(hexOf(find(s, 'foreground', 'hover'))).toBe('#0000FF');
    expect(find(s, 'foreground')).toMatchObject({ tokenRef: '@color/primary', file: 'res/color/fg.xml', line: 6 });
  });

  it('reads shape drawables and selectors of shapes', () => {
    const shape = {
      path: 'res/drawable/field_bg.xml',
      content: `<shape ${NS}><solid android:color="@color/ink" /><corners android:radius="8dp" /><stroke android:width="2dp" android:color="#FF0000" /><padding android:left="1dp" /></shape>`,
    };
    const field = layout('f', 'android:background="@drawable/field_bg"', [shape]);
    expect(hexOf(find(field, 'background'))).toBe('#000000');
    expect(find(field, 'radius')).toMatchObject({ value: { value: 8 }, file: 'res/drawable/field_bg.xml' });
    expect([numOf(find(field, 'border-width')), hexOf(find(field, 'border-color'))]).toEqual([2, '#FF0000']);

    const sel = {
      path: 'res/drawable/btn_bg.xml',
      content: `<selector ${NS}>
  <item android:state_pressed="true"><shape><solid android:color="#111111" /></shape></item>
  <item android:state_pressed="true" android:drawable="@drawable/field_bg" />
  <item android:state_enabled="false" android:drawable="@drawable/field_bg" />
  <item><bitmap /></item>
  <item android:drawable="@drawable/loop" />
</selector>`,
    };
    const loop = { path: 'res/drawable/loop.xml', content: '<layer-list />' };
    const s = layout('s', 'android:background="@drawable/btn_bg"', [sel, shape, loop]);
    expect(hexOf(find(s, 'background', 'pressed'))).toBe('#111111');
    expect(numOf(find(s, 'radius', 'disabled'))).toBe(8);
    expect(find(s, 'background')).toBeUndefined();
  });

  it('style items are lower priority than layout attributes', () => {
    const styles = {
      path: 'res/values/styles.xml',
      content: `<resources><style name="W.Btn"><item name="cornerRadius">4dp</item><item name="android:minHeight">@dimen/space</item></style></resources>`,
    };
    const s = layout('st', 'style="@style/W.Btn" app:cornerRadius="12dp"', [styles]);
    expect(find(s, 'radius')).toMatchObject({ value: { value: 12 }, file: 'res/layout/st.xml' });
    expect(find(s, 'min-height')).toMatchObject({ tokenRef: '@dimen/space', file: 'res/values/styles.xml', line: 1 });
  });

  it('style resource components match by suffix nearest the line, or exact name', () => {
    const file = {
      path: 'res/values/styles.xml',
      content: `<resources>\n<style name="A.Button"><item name="cornerRadius">2dp</item></style>\n<style name="B.Button"><item name="cornerRadius">6dp</item></style>\n<style name="Chip"><item name="cornerRadius">9dp</item></style>\n</resources>`,
    };
    const b = extractSpec(comp('Button', 'android', 'android-xml', file.path, 3), file, tokens, [file]);
    expect(numOf(find(b, 'radius'))).toBe(6);
    const chip = extractSpec(comp('Chip', 'android', 'android-xml', file.path, 4), file, tokens);
    expect(numOf(find(chip, 'radius'))).toBe(9);
    const none = extractSpec(comp('Nope', 'android', 'android-xml', file.path, 4), file, tokens);
    expect(none.props).toEqual([]);
  });

  it('unparseable layouts yield no props', () => {
    const file = { path: 'res/layout/bad.xml', content: 'not xml' };
    expect(extractSpec(comp('bad', 'android', 'android-xml', file.path), file, tokens).props).toEqual([]);
  });
});
