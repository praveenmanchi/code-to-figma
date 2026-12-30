// The unsaved edits of every component, and one step back after "Match all" or "Discard".
import { useState } from 'react';
import type { Edits } from './pending';
import type { LastStep } from './types';

export type AllEdits = Readonly<Record<string, Edits>>;

interface Undoable extends LastStep {
  /** The component it was made in. */
  readonly key: string;
  readonly before: Edits;
}

const NO_EDITS: Edits = {};

export interface StoredEdits {
  readonly all: AllEdits;
  readonly lastStep?: LastStep;
  /** `step`: can be undone until the next change. */
  change(next: Edits, step?: LastStep): void;
  undo(): void;
  /** Replaces edits without a way back, e.g. those that were written to Figma. */
  replace(update: (all: AllEdits) => AllEdits): void;
}

export function useStoredEdits(openKey: string): StoredEdits {
  const [all, setAll] = useState<AllEdits>({});
  const [last, setLast] = useState<Undoable>();
  const mine = last?.key === openKey ? last : undefined;
  return {
    all,
    ...(mine ? { lastStep: { kind: mine.kind, count: mine.count } } : {}),
    change: (next, step) => {
      setAll((known) => ({ ...known, [openKey]: next }));
      setLast(step && { ...step, key: openKey, before: all[openKey] ?? NO_EDITS });
    },
    undo: () => {
      if (!mine) return;
      setAll((known) => ({ ...known, [openKey]: mine.before }));
      setLast(undefined);
    },
    replace: (update) => {
      setAll(update);
      setLast(undefined);
    },
  };
}
