// Dev / story scene: Figma components (Button, TextField, Chip, Card) as ComponentSnapshots, inspected with the
// real snapshotToSpec against MOCK_CATALOG. Button lacks a Pressed state for Tertiary to show "missing".
import { effectiveFigmaSelection, selectFigmaProps } from '../../core/compare/select';
import type { ComponentSnapshot, NodeSnapshot, PaintSnapshot, VariantSnapshot } from '../../core/figma/snapshot';
import { mapStateValue, snapshotToSpec } from '../../core/figma/snapshotToSpec';
import type { ModeTarget } from '../../shared/messages';
import type { FigmaComponentSpec, FigmaSpecProp, SpecState, VariableCatalog, VariantSelection } from '../../shared/spec';
import type { FigmaComponentSummary } from '../../shared/types';
import { withBindings } from './mockBindings';
import type { MockBinding } from './mockBindings';
import { MOCK_CATALOG, vid } from './mockCatalog';

export const MOCK_FILE_KEY = 'DEVFILEKEY';

const summary = (key: string, name: string, nodeId: string, set = true): FigmaComponentSummary => ({
  key, name, nodeId, fileKey: MOCK_FILE_KEY, ...(set ? { setName: name } : {}),
});

export const MOCK_COMPONENTS: readonly FigmaComponentSummary[] = [
  summary('set-button', 'Button', '10:0'),
  summary('set-textfield', 'TextField', '20:0'),
  summary('set-chip', 'Chip', '30:0'),
  summary('comp-card', 'Card', '40:0', false),
];

const rgba = (h: string) => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255, a: 1 });
const paint = (h: string, variable?: string): PaintSnapshot => ({ type: 'SOLID', color: rgba(h), opacity: 1, visible: true, ...(variable ? { variableId: vid(variable) } : {}) });
type Bound = NodeSnapshot['boundVariables'];
const bind = (fields: Readonly<Record<string, string>>): Bound => Object.fromEntries(Object.entries(fields).map(([f, n]) => [f, vid(n)])) as Bound;

function node(id: string, name: string, extra: Partial<NodeSnapshot>): NodeSnapshot {
  return { id, name, type: 'FRAME', visible: true, fills: [], strokes: [], boundVariables: {}, children: [], ...extra };
}

function label(id: string, color: PaintSnapshot, size = 15, weight = 600): NodeSnapshot {
  return node(`${id}-label`, 'Label', {
    type: 'TEXT', fills: [color],
    text: { fontFamily: 'Inter', fontStyle: weight >= 600 ? 'Semi Bold' : 'Regular', fontWeight: weight, fontSize: size, lineHeightPx: 20 },
    boundVariables: weight >= 600 ? bind({ fontSize: 'type/size/label', fontWeight: 'type/weight/strong' }) : bind({ fontSize: 'type/size/label' }),
  });
}

const BUTTON_SIZES = { Small: [36, 12, 'button/height-sm'], Medium: [44, 16, 'button/height'], Large: [48, 20, 'button/height-lg'] } as const;
type ButtonSize = keyof typeof BUTTON_SIZES;

function buttonFill(style: string, state: string): PaintSnapshot[] {
  if (style === 'Primary') return [state === 'Pressed' ? paint('#1747CC', 'brand/primary-pressed') : paint('#1F5EFF', 'brand/primary')];
  return style === 'Secondary' ? [paint('#FFFFFF', 'surface/default')] : [];
}

function buttonVariant(id: string, style: string, size: ButtonSize, state: string): VariantSnapshot {
  const [height, pad, heightVar] = BUTTON_SIZES[size];
  const text = style === 'Primary' ? paint('#FFFFFF', 'text/on-brand') : style === 'Secondary' ? paint('#18181B', 'text/default') : paint('#1F5EFF', 'brand/primary');
  const root = node(id, `Variant=${style}, Size=${size}, State=${state}`, {
    type: 'COMPONENT', width: height * 2.6, height, cornerRadius: 8, layoutMode: 'HORIZONTAL',
    paddingLeft: pad, paddingRight: pad, paddingTop: 10, paddingBottom: 10, itemSpacing: 8, opacity: state === 'Disabled' ? 0.4 : 1,
    fills: buttonFill(style, state),
    strokes: style === 'Secondary' ? [paint('#E4E4E7', 'border/default')] : [], strokeWeight: 1,
    boundVariables: bind({ height: heightVar, cornerRadius: 'button/radius', ...(size === 'Medium' ? { paddingLeft: 'button/padding-x', paddingRight: 'button/padding-x' } : {}), ...(state === 'Disabled' ? { opacity: 'opacity/disabled' } : {}) }),
    children: [label(id, text)],
  });
  return { selection: { Variant: style, Size: size, State: state }, root };
}

function buttonSnapshot(): ComponentSnapshot {
  const styles = ['Primary', 'Secondary', 'Tertiary'];
  const sizes: ButtonSize[] = ['Small', 'Medium', 'Large'];
  const states = ['Default', 'Pressed', 'Disabled'];
  const variants = styles.flatMap((style, a) => sizes.flatMap((size, b) =>
    states.filter((st) => !(style === 'Tertiary' && st === 'Pressed')).map((st, c) => buttonVariant(`10:${a}${b}${c + 1}`, style, size, st))));
  return {
    component: MOCK_COMPONENTS[0],
    variantProps: [
      { name: 'Variant', values: styles, defaultValue: 'Primary' },
      { name: 'Size', values: sizes, defaultValue: 'Medium' },
      { name: 'State', values: states, defaultValue: 'Default' },
    ],
    otherProps: ['Has icon', 'Label'],
    variants,
  };
}

function fieldVariant(id: string, state: string): VariantSnapshot {
  const focused = state === 'Focused';
  const root = node(id, `State=${state}`, {
    type: 'COMPONENT', width: 280, height: 44, cornerRadius: 8, layoutMode: 'HORIZONTAL', paddingLeft: 12, paddingRight: 12, paddingTop: 10, paddingBottom: 10,
    fills: [paint('#FFFFFF', 'surface/default')], strokes: [focused ? paint('#1F5EFF', 'brand/primary') : paint('#E4E4E7', 'border/default')], strokeWeight: focused ? 2 : 1,
    boundVariables: bind({ height: 'field/height' }),
    children: [label(id, paint('#18181B', 'text/default'), 15, 400)],
  });
  return { selection: { State: state }, root };
}

function chipVariant(id: string, kind: string, state: string): VariantSnapshot {
  const selected = state === 'Selected';
  const root = node(id, `Variant=${kind}, State=${state}`, {
    type: 'COMPONENT', width: 88, height: 32, cornerRadius: 16, layoutMode: 'HORIZONTAL', paddingLeft: 12, paddingRight: 12, paddingTop: 6, paddingBottom: 6, itemSpacing: 4,
    fills: [selected ? paint('#1F5EFF', 'brand/primary') : paint('#FFFFFF', 'surface/default')], strokes: selected ? [] : [paint('#E4E4E7', 'border/default')], strokeWeight: 1,
    boundVariables: bind({ cornerRadius: 'chip/radius' }),
    children: [label(id, selected ? paint('#FFFFFF', 'text/on-brand') : paint('#18181B', 'text/default'), 14, 500)],
  });
  return { selection: { Variant: kind, State: state }, root };
}

function snapshots(): Readonly<Record<string, ComponentSnapshot>> {
  const card = node('40:0', 'Card', {
    type: 'COMPONENT', width: 320, height: 180, cornerRadius: 12, layoutMode: 'VERTICAL', paddingLeft: 16, paddingRight: 16, paddingTop: 16, paddingBottom: 16, itemSpacing: 8,
    fills: [paint('#FFFFFF', 'surface/default')], strokes: [paint('#E4E4E7', 'border/default')], strokeWeight: 1,
    children: [label('40:0', paint('#18181B', 'text/default'), 17, 600)],
  });
  return {
    '10:0': buttonSnapshot(),
    '20:0': { component: MOCK_COMPONENTS[1], variantProps: [{ name: 'State', values: ['Default', 'Focused'], defaultValue: 'Default' }], otherProps: ['Placeholder'], variants: [fieldVariant('20:1', 'Default'), fieldVariant('20:2', 'Focused')] },
    '30:0': {
      component: MOCK_COMPONENTS[2],
      variantProps: [{ name: 'Variant', values: ['Filter', 'Input'], defaultValue: 'Filter' }, { name: 'State', values: ['Default', 'Selected'], defaultValue: 'Default' }],
      otherProps: ['Leading icon'],
      variants: ['Filter', 'Input'].flatMap((k, i) => ['Default', 'Selected'].map((s, j) => chipVariant(`30:${i}${j}`, k, s))),
    },
    '40:0': { component: MOCK_COMPONENTS[3], variantProps: [], otherProps: [], variants: [{ selection: {}, root: card }] },
  };
}

export const MOCK_SNAPSHOTS = snapshots();

/** A Figma file for the mock bridge. */
export interface MockScene {
  readonly fileName: string;
  readonly catalog: VariableCatalog;
  readonly components: readonly FigmaComponentSummary[];
  /** By node id. */
  readonly snapshots: Readonly<Record<string, ComponentSnapshot>>;
}

export const MOCK_SCENE: MockScene = { fileName: 'Acme DS · Brand Tokens', catalog: MOCK_CATALOG, components: MOCK_COMPONENTS, snapshots: MOCK_SNAPSHOTS };

export function mockInspect(
  nodeId: string, target: ModeTarget, catalog: VariableCatalog = MOCK_CATALOG, bindings: readonly MockBinding[] = [], snapshotsById: MockScene['snapshots'] = MOCK_SNAPSHOTS,
): FigmaComponentSpec {
  const snapshot = snapshotsById[nodeId];
  if (!snapshot) throw new Error(`Node ${nodeId} is not a component in this file.`);
  return snapshotToSpec(withBindings(snapshot, bindings), catalog, target);
}

/** Props to draw for a render request: the variant (state prop split off) resolved in the target. */
export function mockRenderProps(
  nodeId: string, variant: VariantSelection | undefined, target: ModeTarget, catalog: VariableCatalog = MOCK_CATALOG, bindings: readonly MockBinding[] = [],
  snapshotsById: MockScene['snapshots'] = MOCK_SNAPSHOTS,
): { props: FigmaSpecProp[]; state: SpecState; label: string } {
  const spec = mockInspect(nodeId, target, catalog, bindings, snapshotsById);
  const stateEntry = Object.entries(variant ?? {}).find(([k]) => k.toLowerCase() === 'state');
  const state = (stateEntry && mapStateValue(stateEntry[1])) || 'default';
  const rest = Object.fromEntries(Object.entries(variant ?? {}).filter(([k]) => k.toLowerCase() !== 'state'));
  const selection = effectiveFigmaSelection(spec, rest);
  const props = [...selectFigmaProps(spec.props, selection).values()];
  return { props, state, label: spec.component.setName ?? spec.component.name };
}
