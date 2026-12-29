// End-to-end: loads the acme fixtures from disk through the real indexer and checks the extracted specs.
import { describe, expect, it } from 'vitest';
import type { ComponentSpec, SpecField, SpecProp, SpecState } from '../../../shared/spec';
import type { Platform, PlatformIndex, SourceFile } from '../../../shared/types';
import { buildPlatformIndex } from '../../indexer';
import { toHex } from '../../units/color';

// The project ships no @types/node, so node:fs is loaded through an untyped specifier and narrowed.
interface DirEntry {
  readonly name: string;
  isDirectory(): boolean;
}
interface NodeFs {
  readdirSync(path: URL, opts: { withFileTypes: true }): DirEntry[];
  readFileSync(path: URL, encoding: 'utf8'): string;
}
const NODE_FS: string = 'node:fs';
const fs = (await import(/* @vite-ignore */ NODE_FS)) as NodeFs;
const FIXTURES = new URL('../../../../fixtures/', import.meta.url);

function readDir(root: URL, prefix = ''): SourceFile[] {
  return fs.readdirSync(new URL(prefix, root), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory()
      ? readDir(root, `${prefix}${e.name}/`)
      : [{ path: `${prefix}${e.name}`, content: fs.readFileSync(new URL(`${prefix}${e.name}`, root), 'utf8') }],
  );
}

function index(platform: Platform, dir: string): PlatformIndex {
  return buildPlatformIndex(platform, readDir(new URL(`${dir}/`, FIXTURES)), dir);
}

function spec(idx: PlatformIndex, name: string): ComponentSpec {
  const c = idx.components.find((x) => x.name === name);
  if (!c?.spec) throw new Error(`no spec for ${name}`);
  return c.spec;
}

function prop(s: ComponentSpec, field: SpecField, state: SpecState = 'default', variant?: Record<string, string>): SpecProp {
  const key = JSON.stringify(variant ?? {});
  const p = s.props.find((x) => x.field === field && x.state === state && JSON.stringify(x.variant ?? {}) === key);
  if (!p) throw new Error(`missing ${field}/${state}/${key} in ${s.componentName}`);
  return p;
}

function px(p: SpecProp): number | undefined {
  return p.value?.type === 'number' ? p.value.value : undefined;
}

function hex(p: SpecProp, alpha = false): string | undefined {
  return p.value?.type === 'color' ? toHex(p.value, alpha) : undefined;
}

describe('fixtures: iOS', () => {
  const ios = index('ios', 'acme-ios');

  it('AcmeButton (SwiftUI)', () => {
    const s = spec(ios, 'AcmeButton');
    expect(px(prop(s, 'height'))).toBe(48);
    expect(prop(s, 'radius')).toMatchObject({ tokenRef: 'Radius.md', value: { type: 'number', value: 12, unit: 'px' } });
    expect(prop(s, 'padding-x')).toMatchObject({ tokenRef: 'Spacing.lg', value: { value: 20 } });
    expect(prop(s, 'background').tokenRef).toBe('Color.brandPrimary');
    expect(hex(prop(s, 'background'))).toBe('#1F5EFF');
    expect(px(prop(s, 'font-size'))).toBe(17);
    expect(px(prop(s, 'font-weight'))).toBe(600);
    expect(prop(s, 'font-family')).toMatchObject({ value: { type: 'string', value: 'SF Pro' }, confidence: 0.9 });
    expect(hex(prop(s, 'foreground'))).toBe('#FFFFFF');
    expect(prop(s, 'height')).toMatchObject({ file: 'Sources/DesignSystem/Components/AcmeButton.swift', line: 14 });
    expect(s.variantProps).toEqual([
      { name: 'style', values: ['primary', 'secondary', 'tertiary'], defaultValue: 'primary' },
      { name: 'size', values: ['sm', 'md', 'lg'], defaultValue: 'md' },
    ]);
  });

  it('Chip: Capsule radius = height / 2, unresolved asset colour keeps its ref', () => {
    const s = spec(ios, 'Chip');
    expect(prop(s, 'radius')).toMatchObject({ value: { value: 16 }, confidence: 0.8 });
    expect(prop(s, 'background')).toMatchObject({ tokenRef: 'Surface' });
    expect(prop(s, 'background').value).toBeUndefined();
    expect(s.variantProps).toEqual([{ name: 'variant', values: ['filter', 'input', 'selected'] }]);
  });

  it('TextFieldView (UIKit)', () => {
    const s = spec(ios, 'TextFieldView');
    expect(px(prop(s, 'radius'))).toBe(8);
    expect(px(prop(s, 'height'))).toBe(44);
    expect(prop(s, 'background').tokenRef).toBe('Surface');
  });
});

describe('fixtures: Android', () => {
  const android = index('android', 'acme-android');

  it('btn_primary', () => {
    const s = spec(android, 'btn_primary');
    expect(prop(s, 'height')).toMatchObject({ tokenRef: '@dimen/button_height', value: { value: 48 } });
    expect(px(prop(s, 'min-height'))).toBe(48);
    expect(prop(s, 'padding-x')).toMatchObject({ tokenRef: '@dimen/space_lg', value: { value: 20 } });
    expect(prop(s, 'radius')).toMatchObject({ value: { value: 12 }, file: 'designsystem/src/main/res/layout/btn_primary.xml' });
    expect(hex(prop(s, 'background'))).toBe('#1F5EFF');
    expect(prop(s, 'background')).toMatchObject({ tokenRef: '@color/primary', file: 'designsystem/src/main/res/color/button_bg.xml', line: 5 });
    expect(hex(prop(s, 'background', 'pressed'))).toBe('#1748CC');
    expect(hex(prop(s, 'background', 'disabled'), true)).toBe('#1F5EFF61');
    expect(hex(prop(s, 'foreground'))).toBe('#FFFFFF');
  });

  it('chip keeps ?attr refs unresolved, text_field references a missing drawable', () => {
    const chip = spec(android, 'chip');
    expect(prop(chip, 'foreground')).toMatchObject({ raw: '?attr/colorOnSurface', tokenRef: '?attr/colorOnSurface' });
    expect(prop(chip, 'foreground').value).toBeUndefined();
    const field = spec(android, 'text_field');
    expect(px(prop(field, 'height'))).toBe(56);
    expect(prop(field, 'background')).toMatchObject({ tokenRef: '@drawable/field_bg' });
    expect(hex(prop(field, 'foreground'))).toBe('#18181B');
  });

  it('style resource component reads its items', () => {
    const s = spec(android, 'Button');
    expect(px(prop(s, 'min-height'))).toBe(48);
    expect(px(prop(s, 'radius'))).toBe(12);
  });
});

describe('fixtures: web', () => {
  const web = index('web', 'acme-web');

  it('Button (cva)', () => {
    const s = spec(web, 'Button');
    expect(prop(s, 'background', 'default', { variant: 'primary' })).toMatchObject({ raw: 'bg-brand-primary', tokenRef: '--color-brand-primary' });
    expect(hex(prop(s, 'background', 'default', { variant: 'primary' }))).toBe('#1F5EFF');
    expect(px(prop(s, 'height', 'default', { size: 'md' }))).toBe(44);
    expect(prop(s, 'radius', 'default', { size: 'md' })).toMatchObject({ tokenRef: '--radius-lg', value: { value: 12 } });
    expect(px(prop(s, 'height', 'default', { size: 'sm' }))).toBe(36);
    expect(px(prop(s, 'radius', 'default', { size: 'sm' }))).toBe(6);
    expect(px(prop(s, 'font-weight'))).toBe(600);
    expect(px(prop(s, 'border-width', 'default', { variant: 'secondary' }))).toBe(1);
    expect(s.variantProps).toEqual([
      { name: 'variant', values: ['primary', 'secondary', 'tertiary'], defaultValue: 'primary' },
      { name: 'size', values: ['sm', 'md', 'lg'], defaultValue: 'md' },
    ]);
  });

  it('Chip: selected conditional → selected state, rounded-full → height / 2', () => {
    const s = spec(web, 'Chip');
    expect(hex(prop(s, 'background', 'selected'))).toBe('#1F5EFF');
    expect(hex(prop(s, 'background'))).toBe('#FFFFFF');
    expect(px(prop(s, 'radius'))).toBe(16);
  });

  it('Input: arbitrary var() background', () => {
    const s = spec(web, 'Input');
    expect(prop(s, 'background')).toMatchObject({ tokenRef: '--color-surface' });
    expect(hex(prop(s, 'background'))).toBe('#FFFFFF');
    expect(px(prop(s, 'height'))).toBe(44);
  });
});
