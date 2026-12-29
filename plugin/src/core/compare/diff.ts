// Property-by-property comparison of a code component spec with a Figma component spec (screen 4).
import type {
  CompareThresholds,
  ComponentSpec,
  FigmaComponentSpec,
  FigmaSpecProp,
  PropertyDiff,
  SpecProp,
  SpecState,
  VariantMapping,
  VariantSelection,
} from '../../shared/spec';
import { DEFAULT_THRESHOLDS } from '../../shared/spec';
import { toPx } from '../units/dimension';
import { figmaSelectionFor } from '../match/variants';
import { diffLabel, fieldRank, stateRank, statusRank } from './labels';
import { effectiveFigmaSelection, selectCodeProps, selectFigmaProps } from './select';
import { compareValues, type CompareContext, type ValueComparison } from './values';

export interface CompareOptions {
  readonly codeVariant: VariantSelection;
  readonly variantMap: readonly VariantMapping[];
  readonly thresholds?: CompareThresholds;
  /** Only compare these states. Default: every state present on either side. */
  readonly states?: readonly SpecState[];
}

export interface DiffCounts {
  readonly match: number;
  readonly near: number;
  readonly mismatch: number;
  readonly missing: number;
}

/** Sorted "k=v" pairs joined by ",", e.g. "size=md,style=primary". */
export function variantKey(selection: VariantSelection): string {
  return Object.entries(selection)
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join(',');
}

function fontSizeOf(props: ReadonlyMap<string, SpecProp | FigmaSpecProp>, state: SpecState): number | undefined {
  const p = props.get(`font-size|${state}`) ?? props.get('font-size|default');
  return p?.value?.type === 'number' ? toPx({ value: p.value.value, unit: p.value.unit }) : undefined;
}

function compareBoth(code: SpecProp, figma: FigmaSpecProp, ctx: CompareContext): ValueComparison {
  if (code.value === undefined && figma.value === undefined) return { status: 'match' };
  if (code.value === undefined || figma.value === undefined) return { status: 'mismatch' };
  return compareValues(code.field, code.value, figma.value, ctx);
}

interface Row {
  readonly code?: SpecProp;
  readonly figma?: FigmaSpecProp;
}

function statusOf(row: Row, ctx: CompareContext): ValueComparison | { status: PropertyDiff['status'] } {
  if (row.code === undefined) return { status: 'missing-in-code' };
  if (row.figma === undefined) return { status: 'missing-in-figma' };
  const cmp = compareBoth(row.code, row.figma, ctx);
  const valueOk = cmp.status === 'match' || cmp.status === 'near';
  const unbound = valueOk && row.figma.variable === undefined && row.code.tokenRef !== undefined;
  return unbound ? { ...cmp, status: 'unbound' } : cmp;
}

function byOrder(a: PropertyDiff, b: PropertyDiff): number {
  return (
    statusRank(a.status) - statusRank(b.status) ||
    fieldRank(a.field) - fieldRank(b.field) ||
    stateRank(a.state) - stateRank(b.state)
  );
}

function buildContext(
  code: ComponentSpec,
  codeProps: ReadonlyMap<string, SpecProp>,
  figmaProps: ReadonlyMap<string, FigmaSpecProp>,
  thresholds: CompareThresholds,
): (state: SpecState) => CompareContext {
  return (state) => ({
    platform: code.platform,
    thresholds,
    codeFontSize: fontSizeOf(codeProps, state),
    figmaFontSize: fontSizeOf(figmaProps, state),
  });
}

/** Compares the code variant with the matching Figma variant. Rows are sorted by severity, then field order. */
export function compareSpecs(code: ComponentSpec, figma: FigmaComponentSpec, opts: CompareOptions): PropertyDiff[] {
  const states = opts.states === undefined ? undefined : new Set(opts.states);
  const keep = (p: SpecProp | FigmaSpecProp): boolean => states === undefined || states.has(p.state);
  const codeProps = selectCodeProps(code.props.filter(keep), opts.codeVariant);
  const figmaSel = effectiveFigmaSelection(figma, figmaSelectionFor(opts.codeVariant, opts.variantMap));
  const figmaProps = selectFigmaProps(figma.props.filter(keep), figmaSel);
  const ctxFor = buildContext(code, codeProps, figmaProps, opts.thresholds ?? DEFAULT_THRESHOLDS);
  const vKey = variantKey(opts.codeVariant);
  const variant = Object.keys(opts.codeVariant).length > 0 ? { variant: { ...opts.codeVariant } } : {};
  const keys = [...new Set([...codeProps.keys(), ...figmaProps.keys()])];
  return keys
    .map((key): PropertyDiff => {
      const row: Row = { code: codeProps.get(key), figma: figmaProps.get(key) };
      const { field, state } = (row.code ?? row.figma) as SpecProp | FigmaSpecProp;
      const result = statusOf(row, ctxFor(state));
      const delta = 'delta' in result && result.delta !== undefined ? { delta: result.delta } : {};
      return {
        id: `${field}|${state}|${vKey}`,
        field,
        state,
        ...variant,
        label: diffLabel(field, state),
        ...(row.code ? { code: row.code } : {}),
        ...(row.figma ? { figma: row.figma } : {}),
        ...delta,
        status: result.status,
      };
    })
    .sort(byOrder);
}

/** Counts for the summary chips and the report: unbound rows count as near, both missing kinds as missing. */
export function summarizeDiffs(diffs: readonly PropertyDiff[]): DiffCounts {
  return diffs.reduce<DiffCounts>(
    (acc, d) => {
      if (d.status === 'match') return { ...acc, match: acc.match + 1 };
      if (d.status === 'near' || d.status === 'unbound') return { ...acc, near: acc.near + 1 };
      if (d.status === 'mismatch') return { ...acc, mismatch: acc.mismatch + 1 };
      return { ...acc, missing: acc.missing + 1 };
    },
    { match: 0, near: 0, mismatch: 0, missing: 0 },
  );
}
