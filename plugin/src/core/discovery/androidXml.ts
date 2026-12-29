import type { DiscoveredComponent, SourceFile } from '../../shared/types';
import { normalizeComponentName } from './group';
import { blankRange, createLineLookup, unique } from './text';

const LAYOUT_PATH_RE = /(?:^|\/)res\/layout[^/]*\/([^/]+)\.xml$/;
const VALUES_PATH_RE = /(?:^|\/)res\/values[^/]*\/[^/]+\.xml$/;
const RESOURCE_REF_RE = /@(color|dimen|style)\/([\w.]+)/g;
const ATTR_REF_RE = /(["'>])\s*\?((?:android:)?(?:attr\/)?[A-Za-z][\w.]*)/g;
const STATE_RE = /\bandroid:(state_\w+)\s*=/g;
const STYLE_RE = /<style\b([^>]*?)(?:\/>|>([\s\S]*?)<\/style>)/g;

interface PositionedRef {
  readonly index: number;
  readonly ref: string;
}

interface StyleGroup {
  readonly name: string;
  readonly index: number;
  readonly variants: readonly string[];
  readonly refs: readonly string[];
}

function blankXmlComments(src: string): string {
  const buf = src.split('');
  let from = 0;
  while (from < src.length) {
    const start = src.indexOf('<!--', from);
    if (start === -1) break;
    const close = src.indexOf('-->', start + 4);
    const end = close === -1 ? src.length : close + 3;
    blankRange(buf, start, end);
    from = end;
  }
  return buf.join('');
}

function normalizeAttrRef(value: string): string {
  if (value.startsWith('android:')) {
    const rest = value.slice('android:'.length);
    return rest.startsWith('attr/') ? `?android:${rest}` : `?android:attr/${rest}`;
  }
  return value.startsWith('attr/') ? `?${value}` : `?attr/${value}`;
}

function collectRefs(text: string): string[] {
  const refs: PositionedRef[] = [];
  for (const m of text.matchAll(RESOURCE_REF_RE)) refs.push({ index: m.index ?? 0, ref: `@${m[1]}/${m[2]}` });
  for (const m of text.matchAll(ATTR_REF_RE)) refs.push({ index: m.index ?? 0, ref: normalizeAttrRef(m[2]) });
  return unique(refs.sort((a, b) => a.index - b.index).map((r) => r.ref));
}

function rootElementOffset(code: string): number {
  const m = /<(?![?!])/.exec(code);
  return m ? m.index : 0;
}

function layoutComponent(file: SourceFile, stem: string): DiscoveredComponent {
  const code = blankXmlComments(file.content);
  return {
    name: stem,
    key: normalizeComponentName(stem),
    platform: 'android',
    stack: 'android-xml',
    file: file.path,
    line: createLineLookup(code)(rootElementOffset(code)),
    variantHints: unique([...code.matchAll(STATE_RE)].map((m) => m[1])),
    tokenRefs: collectRefs(code),
  };
}

function attrValue(attrs: string, name: string): string | null {
  const m = new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`).exec(attrs);
  return m ? m[1] : null;
}

function parseWidgetStyle(m: RegExpMatchArray): StyleGroup | null {
  const styleName = attrValue(m[1], 'name');
  if (!styleName || !styleName.startsWith('Widget.')) return null;
  const segs = styleName.split('.').slice(1).filter((s) => s.length > 0);
  if (segs.length === 0) return null;
  const name = segs.length >= 2 ? segs[1] : segs[0];
  const variant = segs.length > 2 ? segs.slice(2).join('.') : '';
  const parent = attrValue(m[1], 'parent');
  const parentRef = parent ? [parent.startsWith('@style/') ? parent : `@style/${parent}`] : [];
  return {
    name,
    index: m.index ?? 0,
    variants: variant ? [variant] : [],
    refs: [...parentRef, ...collectRefs(m[2] ?? '')],
  };
}

function mergeStyles(styles: readonly StyleGroup[]): StyleGroup[] {
  const byName = new Map<string, StyleGroup>();
  for (const s of styles) {
    const prev = byName.get(s.name);
    byName.set(
      s.name,
      prev
        ? { ...prev, variants: [...prev.variants, ...s.variants], refs: [...prev.refs, ...s.refs] }
        : s,
    );
  }
  return [...byName.values()];
}

function styleComponents(file: SourceFile): DiscoveredComponent[] {
  const code = blankXmlComments(file.content);
  const lineAt = createLineLookup(code);
  const parsed = [...code.matchAll(STYLE_RE)]
    .map(parseWidgetStyle)
    .filter((s): s is StyleGroup => s !== null);
  return mergeStyles(parsed).map((s) => ({
    name: s.name,
    key: normalizeComponentName(s.name),
    platform: 'android' as const,
    stack: 'android-xml' as const,
    file: file.path,
    line: lineAt(s.index),
    variantHints: unique(s.variants),
    tokenRefs: unique(s.refs),
  }));
}

/** Finds Android components: one per res/layout*.xml file, plus Widget.* styles in res/values*. Never throws. */
export function discoverAndroidComponents(file: SourceFile): DiscoveredComponent[] {
  const layout = LAYOUT_PATH_RE.exec(file.path);
  if (layout) return [layoutComponent(file, layout[1])];
  if (VALUES_PATH_RE.test(file.path)) return styleComponents(file);
  return [];
}
