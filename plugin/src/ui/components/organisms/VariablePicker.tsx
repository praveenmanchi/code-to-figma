// Chooses the value of one variable in one mode: a library variable (closest to the code first) or a typed value.
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, RefObject } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';
import { useAnchoredPlace, useOutsideClick } from '../../hooks/usePopover';
import type { PickerList, PickerVariable } from '../../workflow/types';
import { Badge, Button, Input, LineIcon, Select, Swatch, Text } from '../atoms';
import { SegmentedControl } from '../molecules';
import { nextOption } from './pickerModel';
import type { PopoverSize } from './pickerModel';

const SIZE: PopoverSize = { minWidth: 380, maxHeight: 560 };
type Tab = 'variable' | 'custom';

export interface VariablePickerProps {
  /** "Background, Android". */
  title: string;
  anchor: RefObject<HTMLElement>;
  /** "colors" or "values", for the search field and list heading. */
  noun: string;
  fileName: string;
  list: PickerList;
  /** Name of the variable the cell uses now. */
  currentId?: string;
  codeText?: string;
  /** The code value as the variable has to store it; differs from codeText on layers with their own paint opacity. */
  customText?: string;
  onPick: (variableId: string) => void;
  /** Returns false when the text is not a valid value. */
  onCustom: (text: string) => boolean;
  onSettings: () => void;
  onClose: (refocus: boolean) => void;
}

interface Section {
  readonly title: string;
  readonly items: readonly PickerVariable[];
}

/** The closest ones first and not again below; a search looks through everything. */
export function sectionsOf(list: PickerList, query: string, noun: string): Section[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter((w) => w !== '');
  if (words.length > 0) {
    const hits = list.all.filter((o) => words.every((w) => `${o.name} ${o.collection} ${o.text}`.toLowerCase().includes(w)));
    return hits.length > 0 ? [{ title: 'Results', items: hits }] : [];
  }
  const top = new Set(list.closest.map((o) => o.id));
  return [{ title: 'Closest to the code value', items: list.closest }, { title: `All ${noun}`, items: list.all.filter((o) => !top.has(o.id)) }].filter((s) => s.items.length > 0);
}

interface RowProps {
  id: string;
  item: PickerVariable;
  active: boolean;
  current: boolean;
  onSelect: () => void;
  onUse: () => void;
}

function Row({ id, item, active, current, onSelect, onUse }: RowProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (active) ref.current?.scrollIntoView?.({ block: 'nearest' }); }, [active]);
  return (
    <div
      ref={ref} id={id} role="option" aria-selected={active} onMouseDown={(e) => e.preventDefault()} onClick={onSelect} onDoubleClick={onUse}
      className={cn('flex items-center gap-2 min-h-9 px-2 py-1 rounded-control-sm cursor-pointer hover:bg-header', active && 'bg-subtle hover:bg-subtle')}
    >
      {item.swatch && <Swatch color={item.swatch} />}
      <Text variant="code" truncate title={item.name}>{item.name}</Text>
      <Text variant="caption" tone="muted" truncate className="shrink-[2]">{item.collection}</Text>
      <span className="ml-auto flex items-center gap-2 shrink-0">
        {item.exact && <Badge tone="green">Exact match</Badge>}
        {current && <LineIcon name="check" />}
        <Text variant="caption" mono tone="subtle">{item.text}</Text>
      </span>
    </div>
  );
}

function VariableTab({ noun, fileName, list, currentId, onPick, onSettings }: Pick<VariablePickerProps, 'noun' | 'fileName' | 'list' | 'currentId' | 'onPick' | 'onSettings'>) {
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState<string | undefined>(list.closest[0]?.id);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const sections = useMemo(() => sectionsOf(list, query, noun), [list, query, noun]);
  const flat = sections.flatMap((s) => s.items);
  const active = Math.max(0, flat.findIndex((o) => o.id === chosen));
  const picked = flat.length > 0 ? flat[active] : undefined;
  useEffect(() => input.current?.focus({ preventScroll: true }), []);
  const onKeyDown = (e: KeyboardEvent): void => {
    const next = nextOption(e.key, active, flat.length);
    if (next !== undefined) {
      e.preventDefault();
      setChosen(flat[next].id);
    } else if (e.key === 'Enter' && picked) {
      e.preventDefault();
      onPick(picked.id);
    }
  };
  return (
    <>
      <div className="flex flex-col gap-3 px-4 pb-3">
        <label className="flex flex-col gap-1">
          <Text variant="caption" tone="subtle">Figma file, from Settings</Text>
          <Select value="file" onChange={() => undefined} className="w-full"><option value="file">{fileName}</option></Select>
        </label>
        <Input
          ref={input} role="combobox" aria-label={`Search ${noun}`} aria-expanded aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={picked ? `${listId}-${active}` : undefined} placeholder={`Search ${noun} in ${fileName}`}
          value={query} onChange={(e) => { setQuery(e.target.value); setChosen(undefined); }} onKeyDown={onKeyDown} className="w-full"
        />
      </div>
      <div id={listId} role="listbox" aria-label={`Library ${noun}`} className="flex-1 min-h-24 overflow-y-auto px-2 pb-2">
        {sections.map((s) => (
          <div key={s.title} role="group" aria-label={s.title}>
            <Text as="div" variant="caption" tone="subtle" className="px-2 py-1.5">{s.title}</Text>
            {s.items.map((o) => (
              <Row key={o.id} id={`${listId}-${flat.indexOf(o)}`} item={o} active={o === picked} current={o.id === currentId} onSelect={() => setChosen(o.id)} onUse={() => onPick(o.id)} />
            ))}
          </div>
        ))}
        {flat.length === 0 && <Text as="p" tone="subtle" className="px-2 py-3">{query ? 'Nothing matches. Try another search.' : 'This file has no variable that fits here.'}</Text>}
      </div>
      <div className="flex items-center justify-between gap-3 px-4 py-3 bg-header border-t border-default">
        <Text variant="caption" tone="subtle">
          Missing a file? <button type="button" onClick={onSettings} className="underline text-default">Add it in Settings</button>
        </Text>
        <Button variant="primary" size="sm" disabled={!picked} onClick={() => picked && onPick(picked.id)}>{picked ? `Use ${picked.name}` : 'Use variable'}</Button>
      </div>
    </>
  );
}

function CustomTab({ title, customText = '', onCustom }: Pick<VariablePickerProps, 'title' | 'customText' | 'onCustom'>) {
  const [text, setText] = useState(customText);
  const [invalid, setInvalid] = useState(false);
  const errorId = useId();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus({ preventScroll: true }), []);
  return (
    <form onSubmit={(e) => { e.preventDefault(); setInvalid(!onCustom(text)); }} className="flex flex-col">
      <div className="flex flex-col gap-2 px-4 pb-4">
        <Input ref={input} aria-label={`Custom value: ${title}`} aria-describedby={invalid ? errorId : undefined} invalid={invalid} mono value={text} onChange={(e) => { setText(e.target.value); setInvalid(false); }} className="w-full" />
        {invalid
          ? <Text id={errorId} variant="caption" tone="danger">That is not a value for this property. Try {customText || 'another one'}.</Text>
          : <Text variant="caption" tone="subtle">Saved as a plain value, not linked to a library variable.</Text>}
      </div>
      <div className="flex justify-end px-4 py-3 bg-header border-t border-default"><Button type="submit" variant="primary" size="sm">Use value</Button></div>
    </form>
  );
}

export function VariablePicker(props: VariablePickerProps): JSX.Element | null {
  const { title, anchor, codeText, onClose } = props;
  const [tab, setTab] = useState<Tab>('variable');
  const panel = useRef<HTMLDivElement>(null);
  const place = useAnchoredPlace(anchor, SIZE);
  useOutsideClick(panel, anchor, () => onClose(false));
  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    onClose(true);
  };
  if (!place) return null;
  return createPortal(
    <div ref={panel} role="dialog" aria-label={title} onKeyDown={onKeyDown} style={place} className="fixed z-20 flex flex-col overflow-hidden rounded-card border border-default bg-surface text-default shadow-lg">
      <div className="flex flex-col gap-3 px-4 pt-3 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col"><Text weight="medium">{title}</Text>{codeText && <Text variant="caption" tone="subtle">Code uses {codeText}</Text>}</div>
          <button type="button" aria-label="Close" onClick={() => onClose(true)} className="p-1.5 rounded-control-sm text-muted hover:bg-subtle"><LineIcon name="close" /></button>
        </div>
        <SegmentedControl label="Kind of value" value={tab} onChange={setTab} options={[{ value: 'variable', label: 'Library variable' }, { value: 'custom', label: 'Custom value' }]} className="flex" />
      </div>
      {tab === 'variable' ? <VariableTab {...props} /> : <CustomTab {...props} />}
    </div>,
    document.body,
  );
}
