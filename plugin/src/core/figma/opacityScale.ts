// Opacity scale at the Figma variable boundary.
//
// Rule: a FLOAT variable bound to layer opacity holds a 0–100 percentage (50 means 50 %), while node.opacity
// (Plugin API and REST) is a 0–1 fraction. Specs, compare and change sets always use 0–1; convert only where a
// value is read from, or written to, such a variable.
import type { ChangeOp } from '../../shared/spec';

export const OPACITY_VARIABLE_SCALE = 100;

/** Variable value (0–100) → spec opacity (0–1). */
export const opacityFromVariable = (value: number): number => value / OPACITY_VARIABLE_SCALE;

/** Spec opacity (0–1) → variable value (0–100). */
export const opacityToVariable = (value: number): number => value * OPACITY_VARIABLE_SCALE;

/** True for a FLOAT variable scoped to layer opacity. */
export function isOpacityVariable(resolvedType: string, scopes: readonly string[]): boolean {
  return resolvedType === 'FLOAT' && scopes.includes('OPACITY');
}

/**
 * Ids (real or temp) of variables a change set treats as layer opacity: it binds them to it, or a value write is marked
 * with the field (an override on a layer that is bound already comes without a bind op).
 */
export function opacityBoundIds(ops: readonly ChangeOp[]): ReadonlySet<string> {
  return new Set(ops.flatMap((op) => ('field' in op && op.field === 'opacity' ? [op.variableId] : [])));
}

interface VariableShape {
  readonly resolvedType: string;
  readonly scopes: readonly string[];
}

/**
 * The single write rule (Plugin API apply and REST): a value goes in on the 0–100 scale when the change set uses the
 * variable for layer opacity (opacityBoundIds), or the variable itself is a FLOAT scoped to OPACITY.
 */
export function writesOpacityScale(variableId: string, boundIds: ReadonlySet<string>, variable: VariableShape | undefined): boolean {
  return boundIds.has(variableId) || (variable !== undefined && isOpacityVariable(variable.resolvedType, variable.scopes));
}
