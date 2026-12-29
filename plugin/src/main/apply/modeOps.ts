// Creates a mode and copies every variable of the collection into it explicitly (spike S3: what Figma copies on its
// own is not reliable). All or nothing: when a value can't be copied, the mode is removed again.
import type { ChangeOp } from '../../shared/spec';
import { errorMessage } from '../router';
import { requireCollection, requireVariable } from './variableOps';

type CreateModeOp = Extract<ChangeOp, { op: 'create-mode' }>;

function checkCollection(collection: VariableCollection, op: CreateModeOp): void {
  if ((collection as { readonly isExtension?: boolean }).isExtension) throw new Error(`${collection.name} is an extended collection; create the mode in its base collection.`);
  if (!collection.modes.some((m) => m.modeId === op.copyFromModeId)) throw new Error(`Mode ${op.copyFromModeId} is not in ${collection.name}.`);
  if (collection.modes.some((m) => m.name === op.name)) throw new Error(`${collection.name} already has a mode with this name. Reload the library and choose it.`);
}

interface Copy {
  readonly variable: Variable;
  /** As Figma stores it: already on its own scale and in the document profile; an alias stays an alias. */
  readonly value: VariableValue;
}

async function copiesFor(collection: VariableCollection, fromModeId: string): Promise<Copy[]> {
  const variables = await Promise.all(collection.variableIds.map(requireVariable));
  return variables.map((variable) => {
    const value = variable.valuesByMode[fromModeId];
    if (value === undefined) throw new Error(`${variable.name} has no value to copy.`);
    return { variable, value };
  });
}

function writeCopies(copies: readonly Copy[], modeId: string): void {
  copies.forEach(({ variable, value }) => {
    try {
      variable.setValueForMode(modeId, value);
    } catch (error: unknown) {
      throw new Error(`${variable.name} could not be copied (${errorMessage(error)}).`);
    }
  });
}

/** Resolves to the real mode id. */
export async function createMode(op: CreateModeOp): Promise<string> {
  const collection = await requireCollection(op.collectionId);
  checkCollection(collection, op);
  const copies = await copiesFor(collection, op.copyFromModeId);
  const modeId = collection.addMode(op.name);
  try {
    writeCopies(copies, modeId);
  } catch (error: unknown) {
    collection.removeMode(modeId);
    throw error;
  }
  return modeId;
}

/** "in addMode: Limited to 1 modes only" is a plan limit; say so. */
export function friendlyModeError(name: string, message: string): string {
  const limit = /limited to (\d+) modes?/i.exec(message)?.[1];
  if (limit !== undefined) {
    return `Could not create the mode “${name}”: your Figma plan allows ${limit} ${limit === '1' ? 'mode' : 'modes'} per collection. Upgrade the plan, or use an existing mode.`;
  }
  return `Could not create the mode “${name}”: ${message}`;
}
