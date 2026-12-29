// SwiftUI view modifiers → property drafts.
import type { SpecField } from '../../../shared/spec';
import { num, px, str, type PropDraft } from './props';
import { argValue, findCalls, innerCall, parseArgs, type SwiftArg, type SwiftCall, type SwiftSource } from './swiftSource';
import { opacityValue, swiftColor, swiftDimension, swiftFont, weightOf, type FontResult, type ValueResult } from './swiftValues';
import type { TokenLookup } from './tokenLookup';

interface Ctx {
  readonly lookup: TokenLookup;
  readonly line: number;
  readonly raw: string;
}

type Handler = (args: readonly SwiftArg[], argsText: string, ctx: Ctx) => PropDraft[];

const DEFAULT_PADDING = 16;
const DEFAULT_PADDING_CONFIDENCE = 0.6;
const SINGLE_EDGE_CONFIDENCE = 0.5;

function draft(field: SpecField, r: ValueResult, ctx: Ctx, confidence?: number): PropDraft {
  return {
    field,
    raw: ctx.raw,
    line: ctx.line,
    ...(r.value ? { value: r.value } : {}),
    ...(r.tokenRef ? { tokenRef: r.tokenRef } : {}),
    ...(confidence !== undefined || r.confidence !== undefined ? { confidence: confidence ?? r.confidence } : {}),
  };
}

const FRAME_FIELDS: Readonly<Record<string, SpecField>> = { width: 'width', height: 'height', minHeight: 'min-height' };

const frame: Handler = (args, _t, ctx) =>
  args
    .filter((a) => a.label !== undefined && FRAME_FIELDS[a.label] !== undefined && !/infinity|nil/.test(a.value))
    .map((a) => draft(FRAME_FIELDS[a.label as string], swiftDimension(a.value, ctx.lookup), ctx));

type Axes = { readonly x: boolean; readonly y: boolean; readonly confidence?: number };

function edgeAxes(expr: string): Axes | undefined {
  const names = (expr.match(/\.(\w+)/g) ?? []).map((n) => n.slice(1));
  if (names.length === 0) return undefined;
  const has = (n: string): boolean => names.includes(n);
  if (has('all')) return { x: true, y: true };
  const x = has('horizontal') || (has('leading') && has('trailing'));
  const y = has('vertical') || (has('top') && has('bottom'));
  if (x || y) return { x, y };
  const single = { x: has('leading') || has('trailing'), y: has('top') || has('bottom') };
  return single.x || single.y ? { ...single, confidence: SINGLE_EDGE_CONFIDENCE } : undefined;
}

function insetsDrafts(text: string, ctx: Ctx): PropDraft[] {
  const args = parseArgs(text);
  const out: PropDraft[] = [];
  const x = argValue(args, 'leading') ?? argValue(args, 'left');
  const y = argValue(args, 'top');
  if (x !== undefined) out.push(draft('padding-x', swiftDimension(x, ctx.lookup), ctx));
  if (y !== undefined) out.push(draft('padding-y', swiftDimension(y, ctx.lookup), ctx));
  return out;
}

function axisDrafts(axes: Axes, r: ValueResult, ctx: Ctx, confidence?: number): PropDraft[] {
  const c = confidence ?? axes.confidence;
  return [
    ...(axes.x ? [draft('padding-x', r, ctx, c)] : []),
    ...(axes.y ? [draft('padding-y', r, ctx, c)] : []),
  ];
}

const padding: Handler = (args, _t, ctx) => {
  const defaultValue: ValueResult = { value: px(DEFAULT_PADDING) };
  if (args.length === 0) return axisDrafts({ x: true, y: true }, defaultValue, ctx, DEFAULT_PADDING_CONFIDENCE);
  const insets = innerCall(args[0].value, 'EdgeInsets');
  if (insets !== undefined) return insetsDrafts(insets, ctx);
  const axes = edgeAxes(args[0].value);
  if (!axes && /^[.[]\s*\.?[A-Za-z]/.test(args[0].value)) return [];
  if (!axes || /^[\d.]+$/.test(args[0].value)) return axisDrafts({ x: true, y: true }, swiftDimension(args[0].value, ctx.lookup), ctx);
  if (args.length < 2) return axisDrafts(axes, defaultValue, ctx, DEFAULT_PADDING_CONFIDENCE);
  return axisDrafts(axes, swiftDimension(args[1].value, ctx.lookup), ctx);
};

const cornerRadius: Handler = (args, _t, ctx) =>
  args.length > 0 ? [draft('radius', swiftDimension(args[0].value, ctx.lookup), ctx)] : [];

/** Radius of a shape expression: RoundedRectangle(cornerRadius:), .rect(cornerRadius:), Capsule(), Circle(). */
function shapeRadius(expr: string, ctx: Ctx): PropDraft | undefined {
  if (/\b(?:Capsule|Circle)\s*\(|^\.(?:capsule|circle)\b/.test(expr.trim())) {
    return { field: 'radius', raw: ctx.raw, line: ctx.line, pill: true };
  }
  const rr = innerCall(expr, 'RoundedRectangle') ?? innerCall(expr, 'rect');
  const radius = rr !== undefined ? argValue(parseArgs(rr), 'cornerRadius') : undefined;
  return radius !== undefined ? draft('radius', swiftDimension(radius, ctx.lookup), ctx) : undefined;
}

const clipShape: Handler = (args, _t, ctx) => {
  const d = args.length > 0 ? shapeRadius(args[0].value, ctx) : undefined;
  return d ? [d] : [];
};

const background: Handler = (args, _t, ctx) => {
  const first = args.find((a) => !a.label)?.value;
  if (!first) return [];
  const fill = innerCall(first, 'fill');
  const shape = shapeRadius(argValue(args, 'in') ?? (fill !== undefined ? first : ''), ctx);
  const color = swiftColor(fill ?? first, ctx.lookup);
  const colorDraft = color.value || color.tokenRef ? [draft('background', color, ctx)] : [];
  return [...colorDraft, ...(shape ? [shape] : [])];
};

const foreground: Handler = (args, _t, ctx) => {
  const color = args.length > 0 ? swiftColor(args[0].value, ctx.lookup) : {};
  return color.value || color.tokenRef ? [draft('foreground', color, ctx)] : [];
};

/** Font drafts shared with UIKit. */
export function fontDrafts(font: FontResult | undefined, raw: string, line: number): PropDraft[] {
  if (!font) return [];
  const base = { raw, line, confidence: font.confidence };
  const out: PropDraft[] = [];
  if (font.size) out.push({ ...base, field: 'font-size', ...font.size, confidence: font.confidence });
  if (font.weight !== undefined) out.push({ ...base, field: 'font-weight', value: num(font.weight) });
  if (font.family) out.push({ ...base, field: 'font-family', value: str(font.family) });
  return out;
}

const font: Handler = (args, _t, ctx) => (args.length > 0 ? fontDrafts(swiftFont(args[0].value, ctx.lookup), ctx.raw, ctx.line) : []);

const fontWeight: Handler = (args, _t, ctx) => {
  const w = weightOf(args[0]?.value);
  return w === undefined ? [] : [{ field: 'font-weight', raw: ctx.raw, line: ctx.line, value: num(w) }];
};

const opacity: Handler = (args, _t, ctx) => {
  const v = args.length > 0 ? opacityValue(args[0].value) : undefined;
  return v ? [{ field: 'opacity', raw: ctx.raw, line: ctx.line, value: v }] : [];
};

function borderDrafts(colorExpr: string | undefined, widthExpr: string | undefined, ctx: Ctx): PropDraft[] {
  const out: PropDraft[] = [];
  if (colorExpr) out.push(draft('border-color', swiftColor(colorExpr, ctx.lookup), ctx));
  if (widthExpr !== undefined) out.push(draft('border-width', swiftDimension(widthExpr, ctx.lookup), ctx));
  else out.push({ field: 'border-width', raw: ctx.raw, line: ctx.line, value: px(1), confidence: 0.8 });
  return out;
}

const overlay: Handler = (_args, text, ctx) => {
  const stroke = innerCall(text, 'strokeBorder') ?? innerCall(text, 'stroke');
  if (stroke === undefined) return [];
  const sArgs = parseArgs(stroke);
  return borderDrafts(sArgs.find((a) => !a.label)?.value, argValue(sArgs, 'lineWidth'), ctx);
};

const border: Handler = (args, _t, ctx) => borderDrafts(args.find((a) => !a.label)?.value, argValue(args, 'width'), ctx);

const HANDLERS: Readonly<Record<string, Handler>> = {
  frame,
  padding,
  cornerRadius,
  clipShape,
  background,
  foregroundColor: foreground,
  foregroundStyle: foreground,
  font,
  fontWeight,
  opacity,
  overlay,
  border,
};

const NAMES: ReadonlySet<string> = new Set(Object.keys(HANDLERS));

function rawOf(src: SwiftSource, call: SwiftCall): string {
  return src.text.slice(call.start, call.end).replace(/\s+/g, ' ').trim();
}

/** Every recognised modifier in the type body, in source order. */
export function swiftUiDrafts(src: SwiftSource, lookup: TokenLookup): PropDraft[] {
  return findCalls(src, NAMES).flatMap((call) => {
    const ctx: Ctx = { lookup, line: src.lineAt(call.start), raw: rawOf(src, call) };
    return HANDLERS[call.name](parseArgs(call.args), call.args, ctx);
  });
}
