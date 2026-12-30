// Pure helpers of OptionPicker: searching, keyboard movement and where the popover goes.

export interface PickerOption {
  readonly id: string;
  readonly label: string;
  /** Second line, e.g. the file, to tell same-named options apart. Searched too. */
  readonly detail?: string;
  /** Short remark on the right, e.g. "94%". */
  readonly note?: string;
}

/** More options than this are not drawn; the user is asked to type instead. */
export const MAX_VISIBLE = 100;

export interface PickerHits {
  readonly shown: readonly PickerOption[];
  readonly total: number;
}

/** Options containing every word of the query in their label or detail. The chosen one is always drawn while not searching. */
export function searchOptions(options: readonly PickerOption[], query: string, selectedId?: string): PickerHits {
  const words = query.trim().toLowerCase().split(/\s+/).filter((w) => w !== '');
  const hits = options.filter((o) => {
    const text = `${o.label} ${o.detail ?? ''}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
  const shown = hits.slice(0, MAX_VISIBLE);
  const selected = words.length === 0 ? hits.slice(MAX_VISIBLE).find((o) => o.id === selectedId) : undefined;
  return { shown: selected ? [selected, ...shown] : shown, total: hits.length };
}

export const cutNote = (total: number): string => `Showing ${MAX_VISIBLE} of ${total.toLocaleString('en-US')}. Type to narrow the list.`;

/** Index the arrow keys move to (wraps around), or undefined for any other key. */
export function nextOption(key: string, current: number, count: number): number | undefined {
  if (count === 0) return undefined;
  if (key === 'ArrowDown') return (current + 1) % count;
  if (key === 'ArrowUp') return (current - 1 + count) % count;
  return undefined;
}

export interface PopoverSize {
  readonly minWidth: number;
  readonly maxHeight: number;
  /** What the content needs. The panel slides over its trigger when neither side has this much room. */
  readonly minHeight?: number;
  /** In a small window the panel takes the whole window instead. */
  readonly sheet?: boolean;
}

const MARGIN = 8;
const GAP = 4;
const DEFAULT_SIZE: PopoverSize = { minWidth: 320, maxHeight: 320 };
const MIN_HEIGHT = 160;
/** Same limit as the sm: classes and size S. */
const SHEET_BELOW = 640;

export const isSheet = (size: PopoverSize, viewWidth: number): boolean => size.sheet === true && viewWidth < SHEET_BELOW;

export interface PopoverPlace {
  readonly left: number;
  readonly width: number;
  readonly maxHeight: number;
  readonly top?: number;
  readonly bottom?: number;
}

/** Fixed position next to the trigger, inside the window; above it when there is more room there. */
export function popoverPlace(anchor: Pick<DOMRect, 'left' | 'top' | 'bottom' | 'width'>, view: { readonly width: number; readonly height: number }, size: PopoverSize = DEFAULT_SIZE): PopoverPlace {
  if (isSheet(size, view.width)) return { left: MARGIN, width: view.width - 2 * MARGIN, top: MARGIN, maxHeight: view.height - 2 * MARGIN };
  const width = Math.max(0, Math.min(Math.max(anchor.width, size.minWidth), view.width - 2 * MARGIN));
  const left = Math.max(MARGIN, Math.min(anchor.left, view.width - width - MARGIN));
  const below = view.height - anchor.bottom - GAP - MARGIN;
  const above = anchor.top - GAP - MARGIN;
  const up = below < size.maxHeight && above > below;
  const minHeight = Math.min(size.minHeight ?? MIN_HEIGHT, Math.max(MIN_HEIGHT, view.height - 2 * MARGIN));
  const maxHeight = Math.max(minHeight, Math.min(size.maxHeight, up ? above : below));
  // The trigger can be scrolled out of view; the panel stays inside the window.
  const inside = (offset: number): number => Math.max(MARGIN, Math.min(offset, view.height - maxHeight - MARGIN));
  return up ? { left, width, maxHeight, bottom: inside(view.height - anchor.top + GAP) } : { left, width, maxHeight, top: inside(anchor.bottom + GAP) };
}
