// The "Library variable" side of the variable picker: search, the way back, and the list. One click or Enter picks.
import { Fragment, memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { cn } from '../../lib/cn';
import type { PickerVariable } from '../../workflow/types';
import { Badge, Input, LineIcon, Swatch, Text } from '../atoms';
import { cutNote, MAX_VISIBLE, nextOption } from './pickerModel';
import type { VariablePickerProps } from './VariablePicker';
import { variableHits } from './variableSections';
import type { VariableHits } from './variableSections';

/** From about this length a name does not fit on one line. */
const LONG_NAME = 24;

/** A long name goes on to a second line after a slash. Screen readers get it in one piece. */
function Name({ name }: { name: string }) {
  if (name.length < LONG_NAME) return <Text variant="code" className="min-w-0 wrap-anywhere">{name}</Text>;
  const parts = name.split('/');
  return (
    <Text variant="code" className="min-w-0 wrap-anywhere">
      <span className="sr-only">{name}</span>
      <span aria-hidden="true">{parts.map((part, i) => <Fragment key={i}>{part}{i < parts.length - 1 && <>/<wbr /></>}</Fragment>)}</span>
    </Text>
  );
}

interface RowProps {
  id: string;
  item: PickerVariable;
  /** Highlighted; Enter picks it. */
  active: boolean;
  /** The cell uses it now. */
  current: boolean;
  onPick: (variableId: string) => void;
}

const Row = memo(function Row({ id, item, active, current, onPick }: RowProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (active) ref.current?.scrollIntoView?.({ block: 'nearest' }); }, [active]);
  return (
    <div
      ref={ref} id={id} role="option" aria-selected={current} data-active={active ? '' : undefined} onMouseDown={(e) => e.preventDefault()} onClick={() => onPick(item.id)}
      className={cn('flex items-center gap-2 min-h-9 px-2 py-1 rounded-control-sm cursor-pointer hover:bg-header', active && 'bg-selected hover:bg-selected')}
    >
      {item.swatch && <Swatch color={item.swatch} />}
      <span className="flex-1 min-w-0 flex flex-wrap items-baseline gap-x-2">
        <Name name={item.name} />
        <Text variant="caption" tone="muted" truncate className="min-w-0">{item.collection}</Text>
      </span>
      <span className="flex items-center gap-2 shrink-0 max-w-3/5">
        {item.exact && <Badge tone="green">Exact match</Badge>}
        {current && <LineIcon name="check" />}
        <Text variant="caption" mono tone="subtle" truncate title={item.text}>{item.text}</Text>
      </span>
    </div>
  );
});

interface ListProps extends Pick<VariablePickerProps, 'noun' | 'currentId' | 'onPick'> {
  id: string;
  hits: VariableHits;
  active: number;
}

function List({ id, noun, hits, active, currentId, onPick }: ListProps) {
  return (
    // Not a tab stop: the search field moves through it.
    <div id={id} role="listbox" aria-label={`Library ${noun}`} tabIndex={-1} className={cn('overflow-y-auto', hits.total > 0 && 'flex-1 min-h-20 px-2 pb-2')}>
      {hits.sections.map((s) => (
        <div key={s.title} role="group" aria-label={s.title}>
          <Text as="div" variant="caption" tone="subtle" className="px-2 py-1.5">{s.title}</Text>
          {s.items.map((o, i) => (
            <Row key={o.id} id={`${id}-${s.start + i}`} item={o} active={s.start + i === active} current={o.id === currentId} onPick={onPick} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** Below the list: why it is empty, or that it is cut. Always there, so that a change of its text is announced. */
function Notes({ total, searching }: { total: number; searching: boolean }) {
  const empty = searching ? 'Nothing matches. Try another search.' : 'This file has no variable that fits here.';
  return (
    <div role="status" className="shrink-0 px-4">
      {total === 0 && <Text as="p" tone="subtle" className="pt-1 pb-3">{empty}</Text>}
      {total > MAX_VISIBLE && <Text as="p" variant="caption" tone="subtle" className="py-2">{cutNote(total)}</Text>}
    </div>
  );
}

function Footer({ onSettings }: Pick<VariablePickerProps, 'onSettings'>) {
  return (
    <div className="shrink-0 px-4 py-3 border-t border-default">
      <Text variant="caption" tone="subtle">
        Missing a file? <button type="button" onClick={onSettings} className="underline text-default">Add it in Settings</button>
      </Text>
    </div>
  );
}

function ResetRow({ reset }: { reset: NonNullable<VariablePickerProps['reset']> }) {
  return (
    <div className="shrink-0 px-2 pb-1">
      <button type="button" onClick={reset.onReset} className="w-full min-h-9 px-2 py-1 flex items-center gap-2 rounded-control-sm text-left text-body text-subtle hover:bg-header hover:text-default">
        <LineIcon name="refresh" className="-scale-x-100" />
        <span className="min-w-0 wrap-anywhere">{reset.label}</span>
      </button>
    </div>
  );
}

export function VariableTab({ noun, fileName, list, currentId, reset, onPick, onSettings }: VariablePickerProps): JSX.Element {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const hits = useMemo(() => variableHits(list, query, noun, currentId), [list, query, noun, currentId]);
  const flat = useMemo(() => hits.sections.flatMap((s) => s.items), [hits]);
  useEffect(() => input.current?.focus({ preventScroll: true }), []);
  const onKeyDown = (e: KeyboardEvent): void => {
    const next = nextOption(e.key, active, flat.length);
    if (next === undefined && e.key !== 'Enter') return;
    e.preventDefault();
    if (next !== undefined) setActive(next);
    else if (flat[active]) onPick(flat[active].id);
  };
  return (
    <>
      <div className="shrink-0 flex flex-col gap-1.5 px-4 pb-2">
        <Text variant="caption" tone="subtle" truncate title={fileName}>From {fileName}</Text>
        <Input
          ref={input} role="combobox" aria-label={`Search ${noun}`} aria-expanded aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={flat[active] ? `${listId}-${active}` : undefined} placeholder={`Search ${noun}`}
          value={query} onChange={(e) => { setQuery(e.target.value); setActive(0); }} onKeyDown={onKeyDown} className="w-full"
        />
      </div>
      {reset && <ResetRow reset={reset} />}
      <List id={listId} noun={noun} hits={hits} active={active} currentId={currentId} onPick={onPick} />
      <Notes total={hits.total} searching={query.trim() !== ''} />
      <Footer onSettings={onSettings} />
    </>
  );
}
