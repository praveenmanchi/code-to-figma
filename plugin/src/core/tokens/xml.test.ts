import { describe, expect, it } from 'vitest';
import { decodeEntities, parseXml } from './xml';

const VALUES = `<?xml version="1.0" encoding="utf-8"?>
<!-- Brand palette -->
<resources xmlns:tools="http://schemas.android.com/tools">
    <color name="brand_primary">#FF1F5EFF</color>
    <dimen name="spacing_md">16dp</dimen>
    <item name="ratio" type="dimen" format="float">0.5</item>
    <string name="title"><![CDATA[Hello <b>world</b>]]></string>
    <style name="Widget.Acme.Button" parent="Widget.MaterialComponents.Button">
        <item name="android:textColor">@color/brand_primary</item>
    </style>
    <empty name='x'/>
</resources>`;

describe('parseXml', () => {
  it('parses nested elements with attributes and line numbers', () => {
    const root = parseXml(VALUES);
    expect(root?.name).toBe('resources');
    expect(root?.line).toBe(3);
    const names = root?.children.map((c) => c.name);
    expect(names).toEqual(['color', 'dimen', 'item', 'string', 'style', 'empty']);
    const color = root?.children[0];
    expect(color?.attrs.name).toBe('brand_primary');
    expect(color?.text).toBe('#FF1F5EFF');
    expect(color?.line).toBe(4);
    expect(root?.children[2]?.attrs.type).toBe('dimen');
    expect(root?.children[3]?.text).toBe('Hello <b>world</b>');
    const style = root?.children[4];
    expect(style?.attrs.parent).toBe('Widget.MaterialComponents.Button');
    expect(style?.children[0]?.attrs.name).toBe('android:textColor');
    expect(style?.children[0]?.text).toBe('@color/brand_primary');
    expect(style?.children[0]?.line).toBe(9);
    expect(root?.children[5]?.attrs.name).toBe('x');
    expect(root?.children[5]?.children).toEqual([]);
  });

  it('decodes entities in text and attributes', () => {
    const root = parseXml('<r a="&lt;&amp;&quot;&apos;&gt;">A &#65; &#x42; &unknown;</r>');
    expect(root?.attrs.a).toBe('<&"\'>');
    expect(root?.text).toBe('A A B &unknown;');
  });

  it('tolerates doctype, unclosed and mismatched tags', () => {
    const root = parseXml('<!DOCTYPE resources><resources><color name="a">#fff</dimen><color name="b">#000');
    expect(root?.name).toBe('resources');
    expect(root?.children.map((c) => c.attrs.name)).toEqual(['a', 'b']);
  });

  it('returns null for empty or non-xml input', () => {
    expect(parseXml('')).toBeNull();
    expect(parseXml('just text')).toBeNull();
    expect(parseXml('<!-- only a comment -->')).toBeNull();
  });

  it('handles unterminated comments and tags', () => {
    expect(parseXml('<r><!-- never closed')?.name).toBe('r');
    expect(parseXml('<r><c name="x"')?.children).toEqual([]);
  });

  it('decodeEntities ignores invalid code points', () => {
    expect(decodeEntities('&#xZZ;')).toBe('&#xZZ;');
    expect(decodeEntities('&#99999999;')).toBe('&#99999999;');
  });
});
