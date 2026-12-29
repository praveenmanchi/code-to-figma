// Applies a ChangeSet in order as its own undo step. Failed ops (and ops that depend on them) are skipped, not fatal.
import type { ApplyResult, ChangeSet } from '../../shared/spec';
import { executeOp, friendlyOpError } from '../apply/execute';
import { declaredTempIds, isCreateOp, missingDependency, substituteIds } from '../apply/ids';
import { parseChangeSet } from '../apply/validate';
import { documentColorProfile, opacityBoundIds, writeOptionsFor } from '../apply/writeContext';
import type { ColorProfile } from '../../shared/spec';

type Skipped = ApplyResult['skipped'][number];

interface RunState {
  readonly applied: number;
  readonly skipped: readonly Skipped[];
  readonly createdIds: Readonly<Record<string, string>>;
}

interface RunContext {
  readonly declared: ReadonlySet<string>;
  readonly opacityIds: ReadonlySet<string>;
  readonly colorProfile: ColorProfile | undefined;
}

/** New modes are named: their temp ids mean nothing to the user. */
function dependencyReason(changeSet: ChangeSet, missing: string): string {
  const mode = changeSet.ops.find((op) => op.op === 'create-mode' && op.tempId === missing);
  const what = mode?.op === 'create-mode' ? `the new mode “${mode.name}”` : missing;
  return `Skipped: it depends on ${what}, which was not created.`;
}

async function runOp(state: RunState, changeSet: ChangeSet, index: number, ctx: RunContext): Promise<RunState> {
  const op = changeSet.ops[index];
  const declared = ctx.declared;
  const missing = missingDependency(op, state.createdIds, declared);
  if (missing !== undefined) {
    return { ...state, skipped: [...state.skipped, { index, reason: dependencyReason(changeSet, missing) }] };
  }
  try {
    const realId = await executeOp(substituteIds(op, state.createdIds), writeOptionsFor(op, ctx.opacityIds, ctx.colorProfile));
    const tempId = isCreateOp(op) ? op.tempId : undefined;
    const createdIds = tempId !== undefined && realId !== undefined ? { ...state.createdIds, [tempId]: realId } : state.createdIds;
    return { ...state, applied: state.applied + 1, createdIds };
  } catch (error: unknown) {
    return { ...state, skipped: [...state.skipped, { index, reason: friendlyOpError(op, error) }] };
  }
}

export async function applyChangeSet(changeSet: ChangeSet): Promise<ApplyResult> {
  const valid = parseChangeSet(changeSet);
  const ctx: RunContext = { declared: declaredTempIds(valid.ops), opacityIds: opacityBoundIds(valid.ops), colorProfile: documentColorProfile() };
  // Close the undo step of earlier plugin actions so Cmd+Z after Apply reverts only this change set.
  figma.commitUndo();
  let state: RunState = { applied: 0, skipped: [], createdIds: {} };
  for (let index = 0; index < valid.ops.length; index++) {
    state = await runOp(state, valid, index, ctx);
  }
  figma.commitUndo();
  return state;
}
