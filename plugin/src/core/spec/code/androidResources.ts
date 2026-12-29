// Android resource resolution: @dimen / @color refs, colour state lists (res/color), shape drawables and styles.
import type { SpecState, SpecValue } from '../../../shared/spec';
import type { SourceFile } from '../../../shared/types';
import { parseAndroidColor } from '../../units/color';
import { parseDimension, toPx } from '../../units/dimension';
import { parseXml, type XmlElement } from '../../tokens/xml';
import { colorOf, px, scaleAlpha, toSpecColor, toSpecDimension } from './props';
import type { TokenLookup } from './tokenLookup';

export interface AndroidCtx {
  readonly lookup: TokenLookup;
  readonly files: readonly SourceFile[];
}

export interface Resolved {
  readonly value?: SpecValue;
  readonly tokenRef?: string;
}

export interface StateValue extends Resolved {
  readonly state: SpecState;
  readonly raw: string;
  readonly file: string;
  readonly line: number;
}

export interface StyleItem {
  readonly attr: string;
  readonly value: string;
  readonly file: string;
  readonly line: number;
}

const REF_RE = /^@(?:\+?android:)?(color|dimen|drawable|style|font)\/([\w.]+)$/;
const MAX_STYLE_DEPTH = 6;
const ANDROID_PREFIX_RE = /^(?:android|app|tools):/;

export function localName(attr: string): string {
  return attr.replace(ANDROID_PREFIX_RE, '');
}

export function parseRef(raw: string): { type: string; name: string } | undefined {
  const m = REF_RE.exec(raw.trim());
  return m ? { type: m[1], name: m[2] } : undefined;
}

export function isThemeAttr(raw: string): boolean {
  return raw.trim().startsWith('?');
}

/** res/<type>/<name>.xml in the default configuration (falls back to non-night qualified dirs). */
export function findResFile(files: readonly SourceFile[], type: string, name: string): SourceFile | undefined {
  const exact = new RegExp(`(?:^|/)res/${type}/${name.replace(/\./g, '\\.')}\\.xml$`);
  const qualified = new RegExp(`(?:^|/)res/${type}-(?![^/]*night)[^/]+/${name.replace(/\./g, '\\.')}\\.xml$`);
  return files.find((f) => exact.test(f.path)) ?? files.find((f) => qualified.test(f.path));
}

export function resolveDimension(raw: string, ctx: AndroidCtx): Resolved {
  const ref = parseRef(raw);
  if (ref?.type === 'dimen') return { tokenRef: `@dimen/${ref.name}`, value: toSpecDimension(ctx.lookup.get(ref.name)?.value) };
  if (isThemeAttr(raw)) return { tokenRef: raw.trim() };
  const d = parseDimension(raw.trim());
  return d && d.unit !== '%' ? { value: px(toPx(d)) } : {};
}

/** Single colour (selectors are expanded by colorStates). */
export function resolveColor(raw: string, ctx: AndroidCtx): Resolved {
  const ref = parseRef(raw);
  if (ref?.type === 'color') return { tokenRef: `@color/${ref.name}`, value: toSpecColor(ctx.lookup.get(ref.name)?.value) };
  if (isThemeAttr(raw)) return { tokenRef: raw.trim() };
  const c = parseAndroidColor(raw.trim());
  return c ? { value: colorOf(c) } : {};
}

export function selectorItemState(attrs: Readonly<Record<string, string>>): SpecState | undefined {
  const is = (k: string, v: string): boolean => attrs[`android:${k}`] === v || attrs[`app:${k}`] === v;
  if (is('state_enabled', 'false')) return 'disabled';
  if (is('state_pressed', 'true')) return 'pressed';
  if (is('state_selected', 'true') || is('state_checked', 'true') || is('state_activated', 'true')) return 'selected';
  if (is('state_focused', 'true')) return 'focused';
  if (is('state_hovered', 'true')) return 'hover';
  const positive = Object.entries(attrs).some(([k, v]) => /:state_/.test(k) && v === 'true');
  return positive ? undefined : 'default';
}

function itemAlpha(attrs: Readonly<Record<string, string>>): number {
  const raw = attrs['android:alpha'] ?? attrs['app:alpha'];
  const n = raw !== undefined ? Number(raw) : NaN;
  return Number.isFinite(n) ? n : 1;
}

function selectorItems(file: SourceFile): readonly XmlElement[] {
  const root = parseXml(file.content);
  return root?.name === 'selector' ? root.children.filter((c) => c.name === 'item') : [];
}

/** Expands a colour state list (`@color/x` → res/color/x.xml). First matching item wins per state. */
export function colorStates(raw: string, ctx: AndroidCtx): StateValue[] | undefined {
  const ref = parseRef(raw);
  const file = ref?.type === 'color' ? findResFile(ctx.files, 'color', ref.name) : undefined;
  if (!file) return undefined;
  const out: StateValue[] = [];
  for (const item of selectorItems(file)) {
    const state = selectorItemState(item.attrs);
    const colorRaw = item.attrs['android:color'];
    if (!state || colorRaw === undefined || out.some((s) => s.state === state)) continue;
    const r = resolveColor(colorRaw, ctx);
    out.push({ state, raw: colorRaw, file: file.path, line: item.line, tokenRef: r.tokenRef, value: scaleAlpha(r.value, itemAlpha(item.attrs)) });
  }
  return out.length > 0 ? out : undefined;
}

/** Root element of a drawable resource, or undefined. */
export function drawableRoot(raw: string, ctx: AndroidCtx): { root: XmlElement; file: SourceFile } | undefined {
  const ref = parseRef(raw);
  const file = ref?.type === 'drawable' ? findResFile(ctx.files, 'drawable', ref.name) : undefined;
  const root = file ? parseXml(file.content) : null;
  return file && root ? { root, file } : undefined;
}

function styleElements(files: readonly SourceFile[]): Array<{ el: XmlElement; file: SourceFile }> {
  const out: Array<{ el: XmlElement; file: SourceFile }> = [];
  for (const file of files) {
    if (!/(?:^|\/)res\/values(?:-(?![^/]*night)[^/]+)?\/[^/]+\.xml$/.test(file.path) || !file.content.includes('<style')) continue;
    const root = parseXml(file.content);
    for (const el of root?.children ?? []) if (el.name === 'style') out.push({ el, file });
  }
  return out;
}

export function findStyle(files: readonly SourceFile[], name: string): { el: XmlElement; file: SourceFile } | undefined {
  return styleElements(files).find((s) => s.el.attrs.name === name);
}

/** Style items, parents first (so later items, and the layout's own attributes, win). */
export function styleItems(files: readonly SourceFile[], name: string, depth = 0): StyleItem[] {
  const style = depth < MAX_STYLE_DEPTH ? findStyle(files, name) : undefined;
  if (!style) return [];
  const explicit = style.el.attrs.parent?.replace(/^@(?:android:)?style\//, '');
  const parent = explicit ?? (name.includes('.') ? name.slice(0, name.lastIndexOf('.')) : undefined);
  const inherited = parent && parent !== name ? styleItems(files, parent, depth + 1) : [];
  const own = style.el.children
    .filter((c) => c.name === 'item' && c.attrs.name)
    .map((c) => ({ attr: c.attrs.name, value: c.text, file: style.file.path, line: c.line }));
  return [...inherited, ...own];
}
