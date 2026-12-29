// Android entry point: layout root attributes (plus its style's items, lower priority), or a style resource itself.
import type { SpecField } from '../../../shared/spec';
import type { DiscoveredComponent, SourceFile } from '../../../shared/types';
import { parseXml } from '../../tokens/xml';
import { drawableDrafts } from './androidDrawable';
import {
  colorStates,
  findStyle,
  isThemeAttr,
  localName,
  parseRef,
  resolveColor,
  resolveDimension,
  styleItems,
  type AndroidCtx,
  type Resolved,
  type StyleItem,
} from './androidResources';
import { num, str, type ExtractResult, type PropDraft } from './props';
import type { TokenLookup } from './tokenLookup';

type Kind = 'dim' | 'color' | 'number' | 'weight' | 'family';

interface AttrRule {
  readonly fields: readonly SpecField[];
  readonly kind: Kind;
  readonly confidence?: number;
}

const ATTRS: Readonly<Record<string, AttrRule>> = {
  layout_height: { fields: ['height'], kind: 'dim' },
  layout_width: { fields: ['width'], kind: 'dim' },
  minHeight: { fields: ['min-height'], kind: 'dim' },
  padding: { fields: ['padding-x', 'padding-y'], kind: 'dim' },
  paddingHorizontal: { fields: ['padding-x'], kind: 'dim' },
  paddingVertical: { fields: ['padding-y'], kind: 'dim' },
  paddingStart: { fields: ['padding-x'], kind: 'dim', confidence: 0.8 },
  paddingEnd: { fields: ['padding-x'], kind: 'dim', confidence: 0.8 },
  paddingLeft: { fields: ['padding-x'], kind: 'dim', confidence: 0.8 },
  paddingRight: { fields: ['padding-x'], kind: 'dim', confidence: 0.8 },
  paddingTop: { fields: ['padding-y'], kind: 'dim', confidence: 0.8 },
  paddingBottom: { fields: ['padding-y'], kind: 'dim', confidence: 0.8 },
  cornerRadius: { fields: ['radius'], kind: 'dim' },
  background: { fields: ['background'], kind: 'color' },
  backgroundTint: { fields: ['background'], kind: 'color' },
  textColor: { fields: ['foreground'], kind: 'color' },
  textSize: { fields: ['font-size'], kind: 'dim' },
  lineHeight: { fields: ['line-height'], kind: 'dim' },
  fontFamily: { fields: ['font-family'], kind: 'family' },
  textStyle: { fields: ['font-weight'], kind: 'weight' },
  textFontWeight: { fields: ['font-weight'], kind: 'number' },
  strokeColor: { fields: ['border-color'], kind: 'color' },
  strokeWidth: { fields: ['border-width'], kind: 'dim' },
  alpha: { fields: ['opacity'], kind: 'number' },
};

/** Lower rank is applied first, so backgroundTint beats background when both are set. */
const RANK: Readonly<Record<string, number>> = { background: 0, backgroundTint: 1 };
const SKIPPED_DIMS = /^(?:match_parent|wrap_content|fill_parent)$/;

function withResolved(base: PropDraft, r: Resolved): PropDraft {
  return { ...base, ...(r.value ? { value: r.value } : {}), ...(r.tokenRef ? { tokenRef: r.tokenRef } : {}) };
}

function scalar(rule: AttrRule, item: StyleItem): Resolved {
  const v = item.value.trim();
  if (rule.kind === 'weight') return /bold/.test(v) ? { value: num(700) } : v === 'normal' ? { value: num(400) } : {};
  if (rule.kind === 'family') {
    const ref = parseRef(v);
    return ref ? { tokenRef: v, value: str(ref.name) } : isThemeAttr(v) ? { tokenRef: v } : { value: str(v) };
  }
  const n = Number(v);
  return Number.isFinite(n) && v !== '' ? { value: num(n) } : isThemeAttr(v) ? { tokenRef: v } : {};
}

function colorDrafts(field: SpecField, item: StyleItem, base: PropDraft, ctx: AndroidCtx): PropDraft[] {
  const states = colorStates(item.value, ctx);
  if (states) {
    return states.map((s) => withResolved({ ...base, raw: s.raw, file: s.file, line: s.line, ...(s.state === 'default' ? {} : { state: s.state }) }, s));
  }
  if (parseRef(item.value)?.type === 'drawable') {
    const shape = drawableDrafts(item.value, ctx);
    return shape.length > 0 ? shape : [withResolved(base, { tokenRef: item.value.trim() })];
  }
  return [withResolved({ ...base, field }, resolveColor(item.value, ctx))];
}

function itemDrafts(item: StyleItem, ctx: AndroidCtx): PropDraft[] {
  const rule = ATTRS[localName(item.attr)];
  if (!rule) return [];
  if (rule.kind === 'dim' && SKIPPED_DIMS.test(item.value.trim())) return [];
  return rule.fields.flatMap((field) => {
    const base: PropDraft = { field, raw: item.value, line: item.line, file: item.file, ...(rule.confidence ? { confidence: rule.confidence } : {}) };
    if (rule.kind === 'color') return colorDrafts(field, item, base, ctx);
    if (rule.kind === 'dim') return [withResolved(base, resolveDimension(item.value, ctx))];
    const r = scalar(rule, item);
    return r.value || r.tokenRef ? [withResolved(base, r)] : [];
  });
}

function rank(item: StyleItem): number {
  return RANK[localName(item.attr)] ?? 0;
}

/** Line of `attr=` at or after the element's opening line. */
function attrLine(lines: readonly string[], fromLine: number, attr: string): number {
  for (let i = Math.max(0, fromLine - 1); i < lines.length; i += 1) if (lines[i].includes(`${attr}=`)) return i + 1;
  return fromLine;
}

function layoutItems(file: SourceFile, files: readonly SourceFile[]): StyleItem[] {
  const root = parseXml(file.content);
  if (!root) return [];
  const lines = file.content.split('\n');
  const own = Object.entries(root.attrs)
    .filter(([k]) => k !== 'style' && !k.startsWith('xmlns'))
    .map(([attr, value]) => ({ attr, value, file: file.path, line: attrLine(lines, root.line, attr) }));
  const styleName = root.attrs.style?.replace(/^@(?:android:)?style\//, '');
  const inherited = styleName ? styleItems(files, styleName) : [];
  return [...inherited, ...[...own].sort((a, b) => rank(a) - rank(b))];
}

function styleComponentItems(component: DiscoveredComponent, files: readonly SourceFile[]): StyleItem[] {
  const exact = findStyle(files, component.name);
  if (exact) return styleItems(files, component.name);
  const candidates = files.filter((f) => f.path === component.file).flatMap((f) => {
    const root = parseXml(f.content);
    return (root?.children ?? []).filter((el) => el.name === 'style' && (el.attrs.name ?? '').endsWith(`.${component.name}`));
  });
  const closest = [...candidates].sort((a, b) => Math.abs(a.line - component.line) - Math.abs(b.line - component.line))[0];
  return closest ? styleItems(files, closest.attrs.name) : [];
}

export function extractAndroidSpec(
  component: DiscoveredComponent,
  file: SourceFile,
  lookup: TokenLookup,
  allFiles: readonly SourceFile[],
): ExtractResult {
  const files = allFiles.some((f) => f.path === file.path) ? allFiles : [file, ...allFiles];
  const ctx: AndroidCtx = { lookup, files };
  const isValues = /(?:^|\/)res\/values[^/]*\//.test(file.path);
  const items = isValues ? styleComponentItems(component, files) : layoutItems(file, files);
  return { variantProps: [], drafts: items.flatMap((item) => itemDrafts(item, ctx)) };
}
