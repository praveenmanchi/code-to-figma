// Dev-only sample Figma components that use the variables of demoCatalog.
import type { ComponentSnapshot, NodeSnapshot, PaintSnapshot, VariantSnapshot } from '../../core/figma/snapshot';
import type { FigmaComponentSummary } from '../../shared/types';
import { DEMO_CATALOG, demoColor, demoId } from './demoCatalog';
import { MOCK_FILE_KEY } from './mockScene';
import type { MockScene } from './mockScene';

const NAMES = ['Button', 'Chip', 'TextField', 'Card', 'Badge', 'Switch'] as const;
type Name = (typeof NAMES)[number];

const COMPONENTS: readonly FigmaComponentSummary[] = NAMES.map((name, i) => ({ key: `demo-${name}`, name, setName: name, nodeId: `${60 + i}:0`, fileKey: MOCK_FILE_KEY }));
const summaryOf = (name: Name): FigmaComponentSummary => COMPONENTS[NAMES.indexOf(name)];

const paint = (hex: string, variable?: string): PaintSnapshot => ({ type: 'SOLID', color: demoColor(hex), opacity: 1, visible: true, ...(variable ? { variableId: demoId(variable) } : {}) });
type Bound = NodeSnapshot['boundVariables'];
const bind = (fields: Readonly<Record<string, string>>): Bound => Object.fromEntries(Object.entries(fields).map(([field, name]) => [field, demoId(name)])) as Bound;

function box(id: string, name: string, extra: Partial<NodeSnapshot>): NodeSnapshot {
  return { id, name, type: 'COMPONENT', visible: true, fills: [], strokes: [], boundVariables: {}, children: [], layoutMode: 'HORIZONTAL', opacity: 1, ...extra };
}

function text(id: string, color: PaintSnapshot, fontSize: number, boundVariables: Bound = {}): NodeSnapshot {
  return { id: `${id}-text`, name: 'Label', type: 'TEXT', visible: true, fills: [color], strokes: [], boundVariables, children: [], text: { fontFamily: 'Inter', fontStyle: 'Semi Bold', fontWeight: 600, fontSize, lineHeightPx: 20 } };
}

const sidePadding = (n: number): Partial<NodeSnapshot> => ({ paddingLeft: n, paddingRight: n });

function button(id: string, style: string, size: string): VariantSnapshot {
  const [primary, medium] = [style === 'Primary', size === 'Medium'];
  const root = box(id, `Style=${style}, Size=${size}`, {
    width: 96, height: medium ? 40 : 32, cornerRadius: 8, ...sidePadding(medium ? 16 : 12),
    fills: [primary ? paint('#0066FF', 'button/background') : paint('#FFFFFF', 'white')],
    strokes: primary ? [] : [paint('#D4D4D4', 'gray/300')], strokeWeight: 1,
    boundVariables: bind({ cornerRadius: 'button/radius', ...(medium ? { height: 'button/height', paddingLeft: 'button/padding-x', paddingRight: 'button/padding-x' } : {}) }),
    children: [text(id, primary ? paint('#FFFFFF', 'button/label') : paint('#171717', 'gray/900'), 14, bind({ fontSize: 'button/font-size' }))],
  });
  return { selection: { Style: style, Size: size }, root };
}

const single = (name: Name, root: Omit<Partial<NodeSnapshot>, 'id'>): ComponentSnapshot => ({
  component: summaryOf(name), variantProps: [], otherProps: [], variants: [{ selection: {}, root: box(`${summaryOf(name).nodeId}-root`, name, root) }],
});

const DEMO_SNAPSHOTS: Readonly<Record<string, ComponentSnapshot>> = Object.fromEntries([
  {
    component: summaryOf('Button'),
    variantProps: [{ name: 'Style', values: ['Primary', 'Secondary'], defaultValue: 'Primary' }, { name: 'Size', values: ['Medium', 'Small'], defaultValue: 'Medium' }],
    otherProps: ['Label'],
    variants: ['Primary', 'Secondary'].flatMap((style, i) => ['Medium', 'Small'].map((size, j) => button(`60:${i}${j}`, style, size))),
  },
  single('Chip', { width: 80, height: 32, cornerRadius: 16, ...sidePadding(12), fills: [paint('#F3F3F3', 'gray/100')], boundVariables: bind({ height: 'chip/height', cornerRadius: 'chip/radius' }), children: [text('chip', paint('#171717', 'gray/900'), 14)] }),
  single('TextField', { width: 240, height: 44, cornerRadius: 8, ...sidePadding(12), fills: [paint('#FFFFFF', 'white')], strokes: [paint('#D4D4D4', 'gray/300')], strokeWeight: 1, boundVariables: bind({ height: 'field/height', cornerRadius: 'field/radius' }), children: [text('field', paint('#171717', 'gray/900'), 16)] }),
  single('Card', { width: 240, height: 120, cornerRadius: 12, ...sidePadding(16), fills: [paint('#FFFFFF')], strokes: [paint('#D4D4D4')], strokeWeight: 1, children: [text('card', paint('#171717'), 16)] }),
  single('Badge', { width: 56, height: 24, cornerRadius: 12, ...sidePadding(8), fills: [paint('#16803C')], children: [text('badge', paint('#FFFFFF'), 12)] }),
  single('Switch', { width: 52, height: 32, cornerRadius: 16, fills: [paint('#0066FF')], children: [] }),
].map((s) => [s.component.nodeId, s]));

export const DEMO_SCENE: MockScene = { fileName: 'Acme DS · Brand Tokens', catalog: DEMO_CATALOG, components: COMPONENTS, snapshots: DEMO_SNAPSHOTS };
