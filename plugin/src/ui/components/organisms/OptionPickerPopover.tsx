// The open part of OptionPicker: search field + listbox, drawn on <body> so tables and cards cannot clip it.
import { cva } from 'class-variance-authority';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, RefObject } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';
import { useAnchoredPlace, useEscape, useOutsideClick } from '../../hooks/usePopover';
import { Input, LineIcon } from '../atoms';
import { cutNote, MAX_VISIBLE, nextOption, searchOptions } from './pickerModel';
import type { PickerHits, PickerOption } from './pickerModel';

const optionStyle = cva('flex items-start gap-2 px-2 py-1.5 rounded-control-sm cursor-pointer text-default', {
  variants: { active: { true: 'bg-header', false: '' } },
});

export interface OptionPickerPopoverProps {
  label: string;
  anchor: RefObject<HTMLElement>;
  options: readonly PickerOption[];
  selectedId?: string;
  /** Shown when there is nothing to choose from. */
  emptyText: string;
  onPick: (id: string) => void;
  /** `refocus`: give focus back to the trigger (keyboard), not after a click elsewhere. */
  onClose: (refocus: boolean) => void;
}

interface OptionsProps {
  id: string;
  label: string;
  hits: PickerHits;
  active: number;
  selectedId?: string;
  onHover: (index: number) => void;
  onPick: (id: string) => void;
}

function Options({ id, label, hits, active, selectedId, onHover, onPick }: OptionsProps) {
  const activeRef = useRef<HTMLLIElement>(null);
  // Braces matter: newer browsers return a promise from scrollIntoView, which is not a clean-up function.
  useEffect(() => { activeRef.current?.scrollIntoView?.({ block: 'nearest' }); }, [active]);
  return (
    <ul id={id} role="listbox" aria-label={label} className="flex-1 min-h-0 overflow-y-auto flex flex-col">
      {hits.shown.map((o, i) => (
        <li
          key={o.id}
          id={`${id}-${i}`}
          ref={i === active ? activeRef : undefined}
          role="option"
          aria-selected={o.id === selectedId}
          data-active={i === active ? '' : undefined}
          onMouseMove={() => { if (i !== active) onHover(i); }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onPick(o.id)}
          className={optionStyle({ active: i === active })}
        >
          <span className="flex-1 min-w-0">
            <span className="block text-body font-medium break-words">{o.label}</span>
            {o.detail && <span className="block text-caption text-muted break-all">{o.detail}</span>}
          </span>
          {o.note && <span className="text-caption text-subtle whitespace-nowrap pt-0.5">{o.note}</span>}
          {o.id === selectedId && <LineIcon name="check" className="mt-0.5" />}
        </li>
      ))}
    </ul>
  );
}

/** Below the list: why it is empty, or that it is cut. */
function Notes({ hits, emptyText }: { hits: PickerHits; emptyText: string }) {
  const cut = hits.total > MAX_VISIBLE;
  // Always there, so that a change of its text is announced. Without text it takes no room, not even the gap.
  return (
    <div role="status" className={cn('px-1', cut ? 'text-caption text-muted' : 'text-body text-muted', hits.shown.length > 0 && !cut && '-mt-2')}>
      {hits.shown.length === 0 && <span className="block pb-1">{emptyText}</span>}
      {cut && cutNote(hits.total)}
    </div>
  );
}

export function OptionPickerPopover({ label, anchor, options, selectedId, emptyText, onPick, onClose }: OptionPickerPopoverProps): JSX.Element | null {
  const [query, setQuery] = useState('');
  const hits = useMemo(() => searchOptions(options, query, selectedId), [options, query, selectedId]);
  const [active, setActive] = useState(() => Math.max(0, hits.shown.findIndex((o) => o.id === selectedId)));
  const [panel, input] = [useRef<HTMLDivElement>(null), useRef<HTMLInputElement>(null)];
  const listId = useId();
  const place = useAnchoredPlace(anchor);
  const placed = Boolean(place);
  useOutsideClick(panel, anchor, () => onClose(false));
  useEscape(() => onClose(true));
  useEffect(() => { if (placed) input.current?.focus({ preventScroll: true }); }, [placed]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>): void => {
    e.stopPropagation();
    const next = nextOption(e.key, active, hits.shown.length);
    if (next !== undefined) {
      e.preventDefault();
      setActive(next);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (hits.shown[active]) onPick(hits.shown[active].id);
    } else if (e.key === 'Tab') {
      // Tab continues from the trigger, which gets focus back before the browser moves on.
      onClose(true);
    }
  };

  if (!place) return null;
  // Outside the screen in the page, so it takes the look of the screen along.
  return createPortal(
    <div className="contents" data-theme={anchor.current?.closest<HTMLElement>('[data-theme]')?.dataset.theme}>
      <div ref={panel} role="dialog" aria-label={label} onKeyDown={onKeyDown} style={place} className="fixed z-20 flex flex-col gap-2 p-2 rounded-control border border-strong bg-surface text-default">
        <Input
          ref={input}
          role="combobox"
          aria-label={`Search: ${label}`}
          aria-expanded
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={hits.shown.length > 0 ? `${listId}-${active}` : undefined}
          placeholder="Search…"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
          className="w-full shrink-0"
        />
        <Options id={listId} label={label} hits={hits} active={active} selectedId={selectedId} onHover={setActive} onPick={onPick} />
        <Notes hits={hits} emptyText={options.length === 0 ? emptyText : 'Nothing matches. Try another search.'} />
      </div>
    </div>,
    document.body,
  );
}
