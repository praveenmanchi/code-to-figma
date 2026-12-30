// Chooses the value of one variable in one mode: a library variable (closest to the code first) or a typed value.
import { useEffect, useId, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useAnchoredPlace, useEscape, useKeepFocus, useOutsideClick } from '../../hooks/usePopover';
import type { PickerList } from '../../workflow/types';
import { Button, Input, LineIcon, Text } from '../atoms';
import { SegmentedControl } from '../molecules';
import { isSheet } from './pickerModel';
import type { PopoverSize } from './pickerModel';
import { VariableTab } from './VariablePickerList';

const SIZE: PopoverSize = { minWidth: 380, maxHeight: 560, minHeight: 440, sheet: true };
type Tab = 'variable' | 'custom';

export interface PickerReset {
  /** "Back to blue/500". */
  label: string;
  onReset: () => void;
}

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
  /** Takes the choice back; shown above the list. The caller closes the picker. */
  reset?: PickerReset;
  /** One click or Enter. The caller closes the picker. */
  onPick: (variableId: string) => void;
  /** Returns false when the text is not a valid value. */
  onCustom: (text: string) => boolean;
  onSettings: () => void;
  onClose: (refocus: boolean) => void;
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
      <div className="flex justify-end px-4 py-3 border-t border-default"><Button type="submit" variant="primary" size="sm">Use value</Button></div>
    </form>
  );
}

export function VariablePicker(props: VariablePickerProps): JSX.Element | null {
  const { title, anchor, codeText, onClose } = props;
  const [tab, setTab] = useState<Tab>('variable');
  const panel = useRef<HTMLDivElement>(null);
  const place = useAnchoredPlace(anchor, SIZE);
  useOutsideClick(panel, anchor, () => onClose(false));
  useEscape(() => onClose(true));
  useKeepFocus(panel);
  if (!place) return null;
  return createPortal(
    <>
      {isSheet(SIZE, window.innerWidth) && <div className="fixed inset-0 z-20 bg-scrim" />}
      {/* It scrolls as a whole only in a window too low for its fixed parts. */}
      <div ref={panel} role="dialog" aria-modal="true" aria-label={title} style={place} className="fixed z-20 flex flex-col overflow-y-auto rounded-card border border-strong bg-surface text-default">
        <div className="shrink-0 flex flex-col gap-3 px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex flex-col"><Text weight="medium">{title}</Text>{codeText && <Text variant="caption" tone="subtle">Code uses {codeText}</Text>}</div>
            <button type="button" aria-label="Close" onClick={() => onClose(true)} className="p-1.5 rounded-control-sm text-muted hover:bg-header hover:text-default"><LineIcon name="close" /></button>
          </div>
          <SegmentedControl label="Kind of value" value={tab} onChange={setTab} options={[{ value: 'variable', label: 'Library variable' }, { value: 'custom', label: 'Custom value' }]} className="flex" />
        </div>
        {tab === 'variable' ? <VariableTab {...props} /> : <CustomTab {...props} />}
      </div>
    </>,
    document.body,
  );
}
