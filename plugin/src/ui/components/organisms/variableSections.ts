// Which library variables the variable picker draws, and under which headings (pure).
import type { PickerList, PickerVariable } from '../../workflow/types';
import { MAX_VISIBLE } from './pickerModel';

export interface VariableSection {
  readonly title: string;
  readonly items: readonly PickerVariable[];
  /** Position of its first item in the whole list. */
  readonly start: number;
}

export interface VariableHits {
  readonly sections: readonly VariableSection[];
  /** Everything that fits, also what is not drawn. */
  readonly total: number;
}

type Named = Omit<VariableSection, 'start'>;

function numbered(sections: readonly Named[]): readonly VariableSection[] {
  return sections
    .filter((s) => s.items.length > 0)
    .map((s, i, all) => ({ ...s, start: all.slice(0, i).reduce((n, before) => n + before.items.length, 0) }));
}

const matches = (words: readonly string[]) => (o: PickerVariable): boolean => {
  const text = `${o.name} ${o.collection} ${o.text}`.toLowerCase();
  return words.every((w) => text.includes(w));
};

/** The closest ones first and not again below; a search looks through everything. The one in use is always drawn while not searching. */
export function variableHits(list: PickerList, query: string, noun: string, currentId?: string): VariableHits {
  const words = query.trim().toLowerCase().split(/\s+/).filter((w) => w !== '');
  if (words.length > 0) {
    const hits = list.all.filter(matches(words));
    return { sections: numbered([{ title: 'Results', items: hits.slice(0, MAX_VISIBLE) }]), total: hits.length };
  }
  const top = new Set(list.closest.map((o) => o.id));
  const rest = list.all.filter((o) => !top.has(o.id));
  const room = Math.max(0, MAX_VISIBLE - list.closest.length);
  const current = rest.slice(room).find((o) => o.id === currentId);
  const shown = rest.slice(0, room);
  return {
    sections: numbered([
      { title: 'Closest to the code value', items: list.closest },
      { title: `All ${noun}`, items: current ? [current, ...shown] : shown },
    ]),
    total: list.closest.length + rest.length,
  };
}
