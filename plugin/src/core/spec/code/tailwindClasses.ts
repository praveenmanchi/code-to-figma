// One Tailwind class (with state prefixes) → property drafts.
import type { SpecField, SpecState, VariantSelection } from '../../../shared/spec';
import { num, px, type PropDraft } from './props';
import {
  arbitrary,
  cssValue,
  themeColor,
  themeFontFamily,
  themeFontSize,
  themeFontWeight,
  themeRadius,
  themeSpacing,
  type ThemeValue,
} from './tailwindTheme';
import type { TokenLookup } from './tokenLookup';

export interface ClassContext {
  readonly line: number;
  readonly state: SpecState;
  readonly variant?: VariantSelection;
  readonly confidence?: number;
}

interface Parsed {
  readonly state?: SpecState;
  readonly utility: string;
}

const STATE_PREFIXES: Readonly<Record<string, SpecState>> = {
  hover: 'hover',
  active: 'pressed',
  focus: 'focused',
  'focus-visible': 'focused',
  'focus-within': 'focused',
  disabled: 'disabled',
  'aria-disabled': 'disabled',
  'data-[disabled]': 'disabled',
  'aria-selected': 'selected',
  'aria-checked': 'selected',
  'aria-pressed': 'selected',
  'data-[state=on]': 'selected',
  'data-[state=active]': 'selected',
  'data-[state=checked]': 'selected',
  'data-[selected]': 'selected',
  'data-[selected=true]': 'selected',
};

const TEXT_KEYWORDS = /^(?:left|center|right|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip|inherit|current)$/;
const BG_KEYWORDS = /^(?:fixed|local|scroll|repeat.*|no-repeat|cover|contain|auto|center|top|bottom|left.*|right.*|none|clip-.*|origin-.*|gradient-.*|linear-.*|radial-.*|conic-.*|blend-.*|inherit|current)$/;
const BORDER_KEYWORDS = /^(?:solid|dashed|dotted|double|hidden|none|collapse|separate|spacing.*|[xytrblse]|[xytrblse]-.*)$/;
const WIDTH_RE = /^\d+$/;

function splitPrefixes(cls: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of cls) {
    if (ch === '[' || ch === '(') depth += 1;
    else if (ch === ']' || ch === ')') depth -= 1;
    if (ch === ':' && depth === 0) {
      parts.push(current);
      current = '';
    } else current += ch;
  }
  return [...parts, current];
}

/** Splits prefixes; returns undefined for classes under unsupported prefixes (dark:, md:, group-hover:, …). */
export function parseClass(cls: string): Parsed | undefined {
  const parts = splitPrefixes(cls.trim());
  const utility = (parts.pop() ?? '').replace(/^!|!$/g, '');
  if (!utility || utility.startsWith('-')) return undefined;
  const states = parts.map((p) => STATE_PREFIXES[p]);
  if (states.some((s) => s === undefined) || states.length > 1) return undefined;
  return states.length === 1 ? { state: states[0], utility } : { utility };
}

function draft(field: SpecField, raw: string, ctx: ClassContext, state: SpecState, v: ThemeValue | undefined): PropDraft {
  return {
    field,
    raw,
    line: ctx.line,
    ...(state !== 'default' ? { state } : {}),
    ...(ctx.variant && Object.keys(ctx.variant).length > 0 ? { variant: ctx.variant } : {}),
    ...(ctx.confidence !== undefined ? { confidence: ctx.confidence } : {}),
    ...(v?.value ? { value: v.value } : {}),
    ...(v?.tokenRef ? { tokenRef: v.tokenRef } : {}),
  };
}

type Emit = (field: SpecField, v: ThemeValue | undefined) => PropDraft;
type Matcher = (u: string, lookup: TokenLookup, emit: Emit, pill: () => PropDraft) => PropDraft[] | undefined;

const SIZE_FAMILIES: ReadonlyArray<readonly [string, readonly SpecField[]]> = [
  ['min-h-', ['min-height']],
  ['size-', ['width', 'height']],
  ['h-', ['height']],
  ['w-', ['width']],
  ['px-', ['padding-x']],
  ['py-', ['padding-y']],
  ['p-', ['padding-x', 'padding-y']],
  ['gap-', ['gap']],
];

const sizes: Matcher = (u, lookup, emit) => {
  const fam = SIZE_FAMILIES.find(([p]) => u.startsWith(p));
  if (!fam) return undefined;
  const v = themeSpacing(u.slice(fam[0].length), lookup);
  return v ? fam[1].map((f) => emit(f, v)) : [];
};

const rounded: Matcher = (u, lookup, emit, pill) => {
  const m = /^rounded(?:-(.+))?$/.exec(u);
  if (!m || /^[trblse]{1,2}(?:-|$)/.test(m[1] ?? '')) return m ? [] : undefined;
  const v = themeRadius(m[1] ?? '', lookup);
  if (v === 'pill') return [pill()];
  return v ? [emit('radius', v)] : [];
};

const background: Matcher = (u, lookup, emit) => {
  if (!u.startsWith('bg-')) return undefined;
  const name = u.slice(3);
  if (BG_KEYWORDS.test(name)) return [];
  return [emit('background', themeColor(name, lookup) ?? { tokenRef: undefined })];
};

const text: Matcher = (u, lookup, emit) => {
  if (!u.startsWith('text-')) return undefined;
  const name = u.slice(5);
  if (TEXT_KEYWORDS.test(name)) return [];
  const [sizeName, leading] = name.split('/');
  const size = arbitrary(sizeName) === undefined ? themeFontSize(sizeName, lookup) : undefined;
  if (size) {
    const lh = leading !== undefined ? themeSpacing(leading, lookup) : undefined;
    return [emit('font-size', size), ...(lh ? [emit('line-height', lh)] : [])];
  }
  const arb = arbitrary(name);
  if (arb !== undefined) {
    const dim = cssValue(arb, lookup, 'dim');
    if (dim.value) return [emit('font-size', dim)];
  }
  return [emit('foreground', themeColor(name, lookup))];
};

const font: Matcher = (u, lookup, emit) => {
  if (!u.startsWith('font-')) return undefined;
  const name = u.slice(5);
  const weight = themeFontWeight(name, lookup);
  if (weight) return [emit('font-weight', weight)];
  const arb = arbitrary(name);
  if (arb !== undefined && /^\d+$/.test(arb)) return [emit('font-weight', { value: num(Number(arb)) })];
  const family = themeFontFamily(name, lookup);
  return family ? [emit('font-family', family)] : [];
};

const leading: Matcher = (u, lookup, emit) => {
  if (!u.startsWith('leading-')) return undefined;
  const v = themeSpacing(u.slice(8), lookup);
  return v ? [emit('line-height', v)] : [];
};

const opacity: Matcher = (u, _lookup, emit) => {
  const m = /^opacity-(\d+|\[[\d.]+\])$/.exec(u);
  if (!m) return u.startsWith('opacity-') ? [] : undefined;
  const raw = m[1].replace(/^\[|\]$/g, '');
  const value = m[1].startsWith('[') ? Number(raw) : Number(raw) / 100;
  return [emit('opacity', { value: num(value) })];
};

const border: Matcher = (u, lookup, emit) => {
  const m = /^border(?:-(.+))?$/.exec(u);
  if (!m) return undefined;
  const rest = m[1];
  if (rest === undefined) return [emit('border-width', { value: px(1) })];
  if (WIDTH_RE.test(rest)) return [emit('border-width', { value: px(Number(rest)) })];
  if (BORDER_KEYWORDS.test(rest)) return [];
  const arb = arbitrary(rest);
  if (arb !== undefined) {
    const dim = cssValue(arb, lookup, 'dim');
    if (dim.value) return [emit('border-width', dim)];
  }
  return [emit('border-color', themeColor(rest, lookup))];
};

const MATCHERS: readonly Matcher[] = [sizes, rounded, background, text, font, leading, opacity, border];

/** Drafts for one class; [] when the class is not a comparable utility. */
export function classToDrafts(cls: string, ctx: ClassContext, lookup: TokenLookup): PropDraft[] {
  const parsed = parseClass(cls);
  if (!parsed) return [];
  const state = parsed.state ?? ctx.state;
  const emit: Emit = (field, v) => draft(field, cls, ctx, state, v);
  const pill = (): PropDraft => ({ ...draft('radius', cls, ctx, state, undefined), pill: true });
  for (const m of MATCHERS) {
    const out = m(parsed.utility, lookup, emit, pill);
    if (out) return out;
  }
  return [];
}

/** True when the class looks like a Tailwind utility this module understands (used to skip CSS lookups). */
export function isKnownUtility(cls: string): boolean {
  const parsed = parseClass(cls);
  return parsed !== undefined && /^(?:min-h|size|h|w|px|py|p|gap|rounded|bg|text|font|leading|opacity|border)(?:-|$)/.test(parsed.utility);
}
