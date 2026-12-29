// Plain CSS / CSS Modules: declarations of `.className` rules (with :hover / :active / … states) → drafts.
import postcss, { type Declaration, type Root } from 'postcss';
import { parse as parseScss } from 'postcss-scss';
import type { SpecField, SpecState, VariantSelection } from '../../../shared/spec';
import type { SourceFile } from '../../../shared/types';
import { num, str, type PropDraft } from './props';
import { cssValue, type ThemeValue } from './tailwindTheme';
import type { TokenLookup } from './tokenLookup';

export interface CssContext {
  readonly state: SpecState;
  readonly variant?: VariantSelection;
}

const PSEUDO_STATES: Readonly<Record<string, SpecState>> = {
  ':hover': 'hover',
  ':active': 'pressed',
  ':focus': 'focused',
  ':focus-visible': 'focused',
  ':disabled': 'disabled',
  '[disabled]': 'disabled',
  '[aria-disabled="true"]': 'disabled',
  '[aria-selected="true"]': 'selected',
  '[aria-pressed="true"]': 'selected',
  '[data-state="on"]': 'selected',
  '[data-state="active"]': 'selected',
  ':checked': 'selected',
};

const rootCache = new WeakMap<SourceFile, Root | null>();

function parseRoot(file: SourceFile): Root | null {
  if (rootCache.has(file)) return rootCache.get(file) ?? null;
  let root: Root | null;
  try {
    root = /\.(?:scss|sass)$/i.test(file.path) ? parseScss(file.content, { from: file.path }) : postcss.parse(file.content, { from: file.path });
  } catch {
    root = null;
  }
  rootCache.set(file, root);
  return root;
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** State of a selector targeting exactly `.cls` (plus state pseudo-classes); undefined when it does not apply. */
export function selectorState(selector: string, cls: string): SpecState | undefined {
  const m = new RegExp(`^\\.${escapeRe(cls)}((?::[\\w-]+|\\[[^\\]]+\\])*)$`).exec(selector.trim().replace(/'/g, '"'));
  if (!m) return undefined;
  const parts = m[1].match(/:[\w-]+|\[[^\]]+\]/g) ?? [];
  if (parts.length === 0) return 'default';
  if (parts.length > 1) return undefined;
  return PSEUDO_STATES[parts[0] ?? ""];
}

function firstFamily(v: string): string {
  return v.split(',')[0].trim().replace(/^["']|["']$/g, '');
}

function weight(v: string): ThemeValue {
  const n = Number(v);
  if (Number.isFinite(n)) return { value: num(n) };
  return v === 'bold' ? { value: num(700) } : v === 'normal' ? { value: num(400) } : {};
}

function borderShorthand(v: string, lookup: TokenLookup): Array<[SpecField, ThemeValue]> {
  const out: Array<[SpecField, ThemeValue]> = [];
  for (const part of v.match(/var\([^)]*\)|\S+\([^)]*\)|\S+/g) ?? []) {
    const dim = cssValue(part, lookup, 'dim');
    const col = cssValue(part, lookup, 'color');
    if (dim.value) out.push(['border-width', dim]);
    else if (col.value || col.tokenRef) out.push(['border-color', col]);
  }
  return out;
}

function paddingBox(v: string, lookup: TokenLookup): Array<[SpecField, ThemeValue]> {
  const parts = v.split(/\s+(?![^(]*\))/);
  return [
    ['padding-y', cssValue(parts[0], lookup, 'dim')],
    ['padding-x', cssValue(parts[1] ?? parts[0], lookup, 'dim')],
  ];
}

/** Declaration → (field, value) pairs. */
export function declarationValues(prop: string, v: string, lookup: TokenLookup): Array<[SpecField, ThemeValue]> {
  const dim = (f: SpecField): Array<[SpecField, ThemeValue]> => [[f, cssValue(v, lookup, 'dim')]];
  const col = (f: SpecField): Array<[SpecField, ThemeValue]> => [[f, cssValue(v, lookup, 'color')]];
  switch (prop) {
    case 'background': case 'background-color': return col('background');
    case 'color': return col('foreground');
    case 'border-color': return col('border-color');
    case 'border-radius': return [['radius', cssValue(v.split(/\s+/)[0], lookup, 'dim')]];
    case 'height': case 'width': case 'gap': case 'font-size': case 'line-height': return dim(prop);
    case 'min-height': return dim('min-height');
    case 'border-width': return dim('border-width');
    case 'padding': return paddingBox(v, lookup);
    case 'padding-inline': case 'padding-left': case 'padding-right': return dim('padding-x');
    case 'padding-block': case 'padding-top': case 'padding-bottom': return dim('padding-y');
    case 'font-weight': return [['font-weight', weight(v)]];
    case 'font-family': return [['font-family', { value: str(firstFamily(v)) }]];
    case 'opacity': return Number.isFinite(Number(v)) ? [['opacity', { value: num(Number(v)) }]] : [];
    case 'border': return borderShorthand(v, lookup);
    default: return [];
  }
}

function declDrafts(decl: Declaration, file: string, state: SpecState, ctx: CssContext, lookup: TokenLookup): PropDraft[] {
  return declarationValues(decl.prop.toLowerCase(), decl.value.trim(), lookup)
    .filter(([, v]) => v.value !== undefined || v.tokenRef !== undefined)
    .map(([field, v]) => ({
      field,
      raw: `${decl.prop}: ${decl.value}`,
      line: decl.source?.start?.line ?? 1,
      file,
      ...(state !== 'default' ? { state } : {}),
      ...(ctx.variant ? { variant: ctx.variant } : {}),
      ...(v.value ? { value: v.value } : {}),
      ...(v.tokenRef ? { tokenRef: v.tokenRef } : {}),
    }));
}

/** Drafts from every rule in `css` whose selector targets `.className`. Never throws. */
export function cssClassDrafts(css: SourceFile, className: string, ctx: CssContext, lookup: TokenLookup): PropDraft[] {
  const root = parseRoot(css);
  if (!root) return [];
  const out: PropDraft[] = [];
  root.walkRules((rule) => {
    const states = rule.selectors.map((s) => selectorState(s, className)).filter((s): s is SpecState => s !== undefined);
    if (states.length === 0) return;
    const state = states[0] === 'default' ? ctx.state : states[0];
    rule.each((node) => {
      if (node.type === 'decl') out.push(...declDrafts(node, css.path, state, ctx, lookup));
    });
  });
  return out;
}
