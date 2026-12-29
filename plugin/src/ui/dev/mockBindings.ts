// Layer bindings made by a change set in the dev mock: binds a variable on the snapshot node the op names.
import type { BoundField, ComponentSnapshot, NodeSnapshot, PaintSnapshot } from '../../core/figma/snapshot';
import type { ApplyResult, ChangeOp, ChangeSet, SpecField } from '../../shared/spec';

/** A bind op with its variable id resolved to the real one. */
export type MockBinding = Extract<ChangeOp, { op: 'bind' }>;

type PaintSpecField = Extract<SpecField, 'background' | 'foreground' | 'border-color'>;

const BOUND_FIELDS: Readonly<Record<Exclude<SpecField, PaintSpecField>, readonly BoundField[]>> = {
  height: ['height'],
  width: ['width'],
  'min-height': ['minHeight'],
  radius: ['cornerRadius'],
  'padding-x': ['paddingLeft', 'paddingRight'],
  'padding-y': ['paddingTop', 'paddingBottom'],
  gap: ['itemSpacing'],
  opacity: ['opacity'],
  'border-width': ['strokeWeight'],
  'font-family': ['fontFamily'],
  'font-size': ['fontSize'],
  'font-weight': ['fontWeight'],
  'line-height': ['lineHeight'],
};
const TEXT_FIELDS: ReadonlySet<SpecField> = new Set<SpecField>(['foreground', 'font-family', 'font-size', 'font-weight', 'line-height']);
const PLACEHOLDER: PaintSnapshot = { type: 'SOLID', color: { r: 0, g: 0, b: 0, a: 1 }, opacity: 1, visible: true };

const boundPaints = (paints: readonly PaintSnapshot[], variableId: string): PaintSnapshot[] => [{ ...(paints[0] ?? PLACEHOLDER), variableId }, ...paints.slice(1)];

function bindNode(node: NodeSnapshot, { field, variableId }: MockBinding): NodeSnapshot {
  if (field === 'background' || field === 'foreground') return { ...node, fills: boundPaints(node.fills, variableId) };
  if (field === 'border-color') return { ...node, strokes: boundPaints(node.strokes, variableId) };
  return { ...node, boundVariables: { ...node.boundVariables, ...Object.fromEntries(BOUND_FIELDS[field].map((f) => [f, variableId])) } };
}

function firstTextId(node: NodeSnapshot): string | undefined {
  return node.type === 'TEXT' ? node.id : node.children.map(firstTextId).find((id) => id !== undefined);
}

function updateNode(node: NodeSnapshot, id: string | undefined, update: (n: NodeSnapshot) => NodeSnapshot): NodeSnapshot {
  if (node.id === id) return update(node);
  return node.children.length === 0 ? node : { ...node, children: node.children.map((c) => updateNode(c, id, update)) };
}

/** Text properties go to the first text layer of the named node, like the real apply. */
function bindIn(node: NodeSnapshot, binding: MockBinding): NodeSnapshot {
  if (node.id === binding.nodeId) {
    const id = TEXT_FIELDS.has(binding.field) ? firstTextId(node) : node.id;
    return updateNode(node, id, (n) => bindNode(n, binding));
  }
  return node.children.length === 0 ? node : { ...node, children: node.children.map((c) => bindIn(c, binding)) };
}

export function withBindings(snapshot: ComponentSnapshot, bindings: readonly MockBinding[]): ComponentSnapshot {
  if (bindings.length === 0) return snapshot;
  return { ...snapshot, variants: snapshot.variants.map((v) => ({ ...v, root: bindings.reduce(bindIn, v.root) })) };
}

export function bindingsOf(cs: ChangeSet, result: Pick<ApplyResult, 'createdIds'>): MockBinding[] {
  return cs.ops.flatMap((op) => (op.op === 'bind' ? [{ ...op, variableId: result.createdIds[op.variableId] ?? op.variableId }] : []));
}
