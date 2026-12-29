// The order in which changes are listed (pure). For display only: what is written keeps the order the changes were made in.
import type { CompareTarget } from '../../../shared/spec';
import { targetModeKey } from '../target';
import type { VariableEdit } from './types';

/** Variables as they were first changed, and the modes of each in the order of the folders. */
export function inFolderOrder(edits: readonly VariableEdit[], folders: readonly CompareTarget[]): VariableEdit[] {
  const modes = folders.map(targetModeKey);
  const slots = [...new Set(edits.map((e) => e.slot.key))];
  const place = (e: VariableEdit): number => {
    const i = modes.indexOf(targetModeKey(e.target));
    return i < 0 ? modes.length : i;
  };
  return [...edits].sort((a, b) => slots.indexOf(a.slot.key) - slots.indexOf(b.slot.key) || place(a) - place(b));
}
