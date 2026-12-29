// Binds a variable to a node property (scalar fields, fills/strokes, text styles on the first text layer).
import type { ChangeOp } from '../../shared/spec';
import { bindPlan } from './fields';
import type { BindPlan, ScalarNodeField, TextNodeField } from './fields';
import { requireVariable } from './variableOps';

type BindOp = Extract<ChangeOp, { op: 'bind' }>;

const PLACEHOLDER_PAINT: SolidPaint = { type: 'SOLID', color: { r: 0, g: 0, b: 0 } };

async function requireNode(id: string): Promise<SceneNode> {
  const node = await figma.getNodeByIdAsync(id);
  if (!node || node.type === 'DOCUMENT' || node.type === 'PAGE') throw new Error(`Layer ${id} was not found. It may have been deleted.`);
  return node;
}

function firstText(node: SceneNode): TextNode {
  if (node.type === 'TEXT') return node;
  const found = 'findOne' in node ? node.findOne((n) => n.type === 'TEXT') : null;
  if (!found || found.type !== 'TEXT') throw new Error(`"${node.name}" has no text layer to bind.`);
  return found;
}

function bindScalars(node: SceneNode, fields: readonly ScalarNodeField[], variable: Variable): void {
  const missing = fields.find((f) => !(f in node));
  if (missing !== undefined || !('setBoundVariable' in node)) {
    throw new Error(`"${node.name}" has no ${missing ?? 'bindable'} property.`);
  }
  fields.forEach((f) => node.setBoundVariable(f, variable));
}

function bindPaint(node: SceneNode, target: 'fills' | 'strokes', variable: Variable): void {
  if (!(target in node)) throw new Error(`"${node.name}" has no ${target}.`);
  const paintNode = node as SceneNode & MinimalFillsMixin & MinimalStrokesMixin;
  const current = paintNode[target];
  if (typeof current === 'symbol') throw new Error(`"${node.name}" has mixed ${target}; bind them by hand.`);
  const first = current[0] ?? PLACEHOLDER_PAINT;
  if (first.type !== 'SOLID') throw new Error(`The first ${target === 'fills' ? 'fill' : 'stroke'} of "${node.name}" is not a solid colour.`);
  const bound = figma.variables.setBoundVariableForPaint(first, 'color', variable);
  const next = [bound, ...current.slice(1)];
  if (target === 'fills') paintNode.fills = next;
  else paintNode.strokes = next;
}

async function loadFontsOf(text: TextNode): Promise<void> {
  const fonts = typeof text.fontName === 'symbol' ? text.getRangeAllFontNames(0, text.characters.length) : [text.fontName];
  await Promise.all(fonts.map((f) => figma.loadFontAsync(f)));
}

async function bindText(node: SceneNode, field: TextNodeField, variable: Variable): Promise<void> {
  const text = firstText(node);
  await loadFontsOf(text);
  text.setBoundVariable(field, variable);
}

async function runPlan(plan: BindPlan, node: SceneNode, variable: Variable): Promise<void> {
  switch (plan.kind) {
    case 'scalar':
      return bindScalars(node, plan.fields, variable);
    case 'paint':
      return bindPaint(node, plan.target, variable);
    case 'text-paint':
      return bindPaint(firstText(node), 'fills', variable);
    case 'text':
      return bindText(node, plan.field, variable);
  }
}

export async function bindVariable(op: BindOp): Promise<undefined> {
  const node = await requireNode(op.nodeId);
  const variable = await requireVariable(op.variableId);
  const plan = bindPlan(op.field, { corners: 'topLeftRadius' in node, sideStrokes: 'strokeTopWeight' in node });
  await runPlan(plan, node, variable);
  return undefined;
}
