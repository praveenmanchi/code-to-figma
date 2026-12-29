// What a value write needs to know about the target file: its colour profile and which variables hold opacity.
import { toColorProfile } from '../../core/figma/colorProfile';
import type { ChangeOp, ColorProfile } from '../../shared/spec';

/** Per-op write options. */
export interface WriteOptions {
  /** Document colour profile: sRGB change-set colours are converted to P3 in a Display-P3 file. */
  readonly colorProfile?: ColorProfile;
  /** The value goes into a variable bound to layer opacity (0–100 scale, see core/figma/opacityScale). */
  readonly opacity: boolean;
}

/** Ids (real or temp) of variables the change set binds to layer opacity (shared with the REST path). */
export { opacityBoundIds } from '../../core/figma/opacityScale';

/** Variable id (real or temp) an op writes values into, if any. */
function writtenVariable(op: ChangeOp): string | undefined {
  if (op.op === 'create-variable') return op.tempId;
  if (op.op === 'set-override' || op.op === 'set-value') return op.variableId;
  return undefined;
}

/** Write options for one op, decided on the op as written (before temp ids are replaced). */
export function writeOptionsFor(op: ChangeOp, opacityIds: ReadonlySet<string>, colorProfile: ColorProfile | undefined): WriteOptions {
  const id = writtenVariable(op);
  return { ...(colorProfile !== undefined ? { colorProfile } : {}), opacity: id !== undefined && opacityIds.has(id) };
}

/** figma.root.documentColorProfile, or undefined when the API does not expose it. */
export function documentColorProfile(): ColorProfile | undefined {
  return toColorProfile((figma.root as { readonly documentColorProfile?: unknown }).documentColorProfile);
}
