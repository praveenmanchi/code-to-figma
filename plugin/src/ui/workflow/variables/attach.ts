// Unsaved edits joined to the library as it is now (pure). An edit is kept by what it is about (component variant, property,
// mode), so it survives a variable, a binding or a mode that was made in the meantime, by an update or in Figma.
import { modeKey, settledChoice } from '../../../core/mapping/modes';
import { valueFitsType } from '../../../core/recommend/writable';
import { findVariable } from '../../../core/variables/resolve';
import type { CompareTarget, VariableCatalog } from '../../../shared/spec';
import { targetModeKey, targetModeName } from '../target';
import { sameShown } from './edits';
import { editKey, withPending } from './pending';
import type { Edits } from './pending';
import { pointsAt } from './picker';
import { columnOf, currentValue, slotOf, writerOf } from './rows';
import type { Column, SlotResult, ViewInput } from './rows';
import type { VariableEdit } from './types';
import { shownRaw, slotType } from './values';
import { variantKeyOf, variantOptions } from './variants';

export interface Attached {
  /** Edits of the variables and modes the component has now. */
  readonly edits: Edits;
  /** Edits that cannot be shown or written at the moment, e.g. of a mode without a code folder or with several. Kept, not lost. */
  readonly hidden: Edits;
}

/** The variable of an edited property today, and the property in every column. */
interface Place extends SlotResult {
  readonly columns: readonly Column[];
}

type Find = (edit: VariableEdit) => Place | undefined;

function placeFinder(input: ViewInput): Find {
  const variants = variantOptions(input.columns[0].spec);
  const find: Find = ({ variantKey, field, state }) => {
    const option = variants.find((v) => variantKeyOf(v) === variantKey);
    if (!option) return undefined;
    const columns = input.columns.map((c) => columnOf(c, option, variants[0], input));
    return { ...slotOf({ field, state }, columns, option, variants[0], input), columns };
  };
  const found = new Map<string, Place | undefined>();
  return (edit) => {
    const key = `${edit.variantKey}|${edit.field}|${edit.state}`;
    if (!found.has(key)) found.set(key, find(edit));
    return found.get(key);
  };
}

/** Key of the mode an edit is for: the real one once a new mode exists. */
function modeNow({ newMode, brandCollectionId, ...target }: CompareTarget, catalog: VariableCatalog): string {
  if (!newMode) return targetModeKey({ brandCollectionId, ...target });
  return modeKey(settledChoice({ kind: 'new', collectionId: brandCollectionId, name: newMode.name }, catalog.collections));
}

function fits({ write }: VariableEdit, place: Place, catalog: VariableCatalog): boolean {
  const type = slotType(place.slot, catalog);
  if (type === undefined) return false;
  return write.type === 'alias' ? findVariable(catalog, write.id)?.resolvedType === type : valueFitsType(write, type);
}

/** The edit as it would be made today; 'done' when Figma has the value already, undefined when it cannot be made. */
function attachOne(edit: VariableEdit, { columns, catalog }: ViewInput, find: Find): VariableEdit | 'done' | undefined {
  const wanted = modeNow(edit.target, catalog);
  const writer = writerOf(columns.filter((c) => modeNow(c.pair.target, catalog) === wanted));
  const place = find(edit);
  if (!writer || !place || place.problem || !fits(edit, place, catalog)) return undefined;
  const { slot } = place;
  const { target } = writer.pair;
  const { before: _before, ...rest } = edit;
  const column = place.columns[columns.indexOf(writer)];
  const before = currentValue(edit, column.figma.get(`${edit.field}|${edit.state}`), slot, column, catalog);
  const after = edit.write.type === 'alias' ? shownRaw(catalog, edit.write, edit.field, target) : edit.after;
  if (sameShown(before, after)) return 'done';
  return { ...rest, ...(before ? { before } : {}), after, slot, target, modeName: targetModeName(target), key: editKey(slot.key, targetModeKey(target)) };
}

interface Live {
  /** As it is stored. */
  readonly key: string;
  readonly edit: VariableEdit;
  readonly now: VariableEdit;
}

const editsOf = (live: readonly Live[]): Edits => Object.fromEntries(live.map(({ now }) => [now.key, now]));

/**
 * The last edit whose alias leads back to its own variable: two variables can have become one, or point at each other by
 * now. Looked up with all the edits: what one of them points at may have been changed by another one, before or after it.
 */
function circular(live: readonly Live[], catalog: VariableCatalog): Live | undefined {
  const edits = editsOf(live);
  const targets = new Map(live.map(({ now }) => [targetModeKey(now.target), now.target]));
  const pending = new Map([...targets].map(([mode, target]) => [mode, withPending(catalog, edits, target)]));
  return [...live].reverse().find(({ now: { write, slot, target } }) => {
    const seen = pending.get(targetModeKey(target)) ?? catalog;
    return write.type === 'alias' && slot.kind === 'existing' && pointsAt(seen, findVariable(seen, write.id), slot.variableId, target);
  });
}

/** Stored under a key of its own, so that no shown or other hidden edit replaces it. */
function hide(hidden: Edits, key: string, edit: VariableEdit): Edits {
  const free = (k: string): string => (k in hidden ? free(`${k}'`) : k);
  return { ...hidden, [free(`${key.replace(/#hidden'*$/, '')}#hidden`)]: edit };
}

export function attachEdits(input: ViewInput): Attached {
  const entries = Object.entries(input.edits);
  if (entries.length === 0 || input.columns.length === 0) return { edits: {}, hidden: input.edits };
  const find = placeFinder({ ...input, edits: {} });
  const start: { readonly live: readonly Live[]; readonly hidden: Edits } = { live: [], hidden: {} };
  const found = entries.reduce((acc, [key, edit]) => {
    const now = attachOne(edit, input, find);
    if (now === 'done') return acc;
    if (!now) return { ...acc, hidden: hide(acc.hidden, key, edit) };
    // Layers that share a variable by now also share its value: the later edit counts, as when it is edited twice.
    return { ...acc, live: [...acc.live.filter((l) => l.now.key !== now.key), { key, edit, now }] };
  }, start);
  const settle = ({ live, hidden }: typeof start): Attached => {
    const back = circular(live, input.catalog);
    return back ? settle({ live: live.filter((l) => l !== back), hidden: hide(hidden, back.key, back.edit) }) : { edits: editsOf(live), hidden };
  };
  return settle(found);
}
