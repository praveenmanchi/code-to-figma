// Variable writes for a change set: extensions, new variables, overrides, base values, code syntax.
import { srgbToDocument } from '../../core/figma/colorProfile';
import { isOpacityVariable, opacityToVariable } from '../../core/figma/opacityScale';
import type { ChangeOp, VariableValue as SpecVariableValue } from '../../shared/spec';
import { extendCollection } from '../handlers/library';
import type { WriteOptions } from './writeContext';

type Op<K extends ChangeOp['op']> = Extract<ChangeOp, { op: K }>;
type ModeLike = { readonly modeId: string; readonly name: string; readonly parentModeId?: string };

export async function requireVariable(id: string): Promise<Variable> {
  const variable = await figma.variables.getVariableByIdAsync(id);
  if (!variable) throw new Error(`Variable ${id} was not found. It may have been deleted.`);
  return variable;
}

export async function requireCollection(id: string): Promise<VariableCollection> {
  const collection = await figma.variables.getVariableCollectionByIdAsync(id);
  if (!collection) throw new Error(`Collection ${id} was not found. It may have been deleted.`);
  return collection;
}

const PLAIN: WriteOptions = { opacity: false };

/**
 * Converts a change-set value into a Figma variable value (aliases point at a live variable).
 * Colours are sRGB in change sets and go into the document profile; opacity values are 0–1 in change sets
 * and 0–100 in opacity variables (see core/figma/opacityScale).
 */
export async function toFigmaValue(value: SpecVariableValue, opts: WriteOptions = PLAIN): Promise<VariableValue> {
  switch (value.type) {
    case 'color':
      return srgbToDocument({ r: value.r, g: value.g, b: value.b, a: value.a }, opts.colorProfile);
    case 'alias':
      return figma.variables.createVariableAlias(await requireVariable(value.id));
    case 'number':
      return opts.opacity ? opacityToVariable(value.value) : value.value;
    default:
      return value.value;
  }
}

/** Adds the variable's own opacity scope to the op-level hint. */
const withScope = (opts: WriteOptions, resolvedType: string, scopes: readonly string[]): WriteOptions =>
  ({ ...opts, opacity: opts.opacity || isOpacityVariable(resolvedType, scopes) });

export async function createExtension(op: Op<'create-extension'>): Promise<string> {
  const parent = await requireCollection(op.parentCollectionId);
  return (await extendCollection(parent, op.name)).id;
}

export async function createVariable(op: Op<'create-variable'>, opts: WriteOptions = PLAIN): Promise<string> {
  const collection = await requireCollection(op.collectionId);
  const modeIds = new Set(collection.modes.map((m) => m.modeId));
  const unknownMode = Object.keys(op.values).find((m) => !modeIds.has(m));
  if (unknownMode !== undefined) throw new Error(`Mode ${unknownMode} is not in ${collection.name}.`);
  const variable = figma.variables.createVariable(op.name, collection, op.resolvedType);
  const write = withScope(opts, op.resolvedType, op.scopes);
  try {
    if (op.scopes.length > 0) variable.scopes = op.scopes as VariableScope[];
    for (const [modeId, value] of Object.entries(op.values)) {
      variable.setValueForMode(modeId, await toFigmaValue(value, write));
    }
  } catch (error: unknown) {
    variable.remove();
    throw error;
  }
  return variable.id;
}

/** Extension mode id for each parent (brand) mode id, in order. Throws when one has no extension mode. */
export function extensionModesFor(collection: { readonly name: string; readonly modes: readonly ModeLike[] }, parentModeIds: readonly string[]): string[] {
  return parentModeIds.map((parentId) => {
    const mode = collection.modes.find((m) => m.parentModeId === parentId);
    if (!mode) throw new Error(`${collection.name} has no mode for brand mode ${parentId}.`);
    return mode.modeId;
  });
}

export async function setOverride(op: Op<'set-override'>, opts: WriteOptions = PLAIN): Promise<undefined> {
  const collection = await requireCollection(op.collectionId);
  const modes: readonly ModeLike[] = collection.modes;
  if (!modes.some((m) => m.parentModeId !== undefined)) {
    throw new Error(`${collection.name} is not an extended collection, so it cannot hold overrides.`);
  }
  const extModes = extensionModesFor({ name: collection.name, modes }, op.parentModeIds);
  const variable = await requireVariable(op.variableId);
  const value = await toFigmaValue(op.value, withScope(opts, variable.resolvedType, variable.scopes));
  extModes.forEach((modeId) => variable.setValueForMode(modeId, value));
  return undefined;
}

export async function setValue(op: Op<'set-value'>, opts: WriteOptions = PLAIN): Promise<undefined> {
  const variable = await requireVariable(op.variableId);
  const collection = await requireCollection(variable.variableCollectionId);
  const unknownMode = op.modeIds.find((m) => !collection.modes.some((cm) => cm.modeId === m));
  if (unknownMode !== undefined) throw new Error(`Mode ${unknownMode} is not in ${collection.name}.`);
  const value = await toFigmaValue(op.value, withScope(opts, variable.resolvedType, variable.scopes));
  op.modeIds.forEach((modeId) => variable.setValueForMode(modeId, value));
  return undefined;
}

export async function setCodeSyntax(op: Op<'set-code-syntax'>): Promise<undefined> {
  const variable = await requireVariable(op.variableId);
  variable.setVariableCodeSyntax(op.platform, op.value);
  return undefined;
}
