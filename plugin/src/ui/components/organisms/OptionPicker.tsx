// Searchable picker used for code components and Figma masters (screens 1 and 3). Keyboard: Enter/Space/↓ opens,
// type to search, ↑ ↓ to move, Enter to pick, Escape to close.
import { cva } from 'class-variance-authority';
import { useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { cn } from '../../lib/cn';
import { LineIcon } from '../atoms';
import { OptionPickerPopover } from './OptionPickerPopover';
import type { PickerOption } from './pickerModel';

export type { PickerOption } from './pickerModel';

const trigger = cva('min-w-0 flex items-center gap-2 text-left transition-colors disabled:opacity-40 disabled:cursor-not-allowed', {
  variants: {
    look: {
      field: 'w-full h-9 px-3 max-lg:px-2.5 max-lg:gap-1 rounded-control border bg-surface hover:border-hover aria-expanded:border-focus',
      link: 'h-6 px-1.5 rounded-control-sm text-body text-brand hover:bg-subtle',
    },
    invalid: { true: 'border-danger-strong', false: 'border-default' },
  },
});

/** Option that clears the choice. */
const NONE = '\u0000none';

export interface PickerValue {
  readonly id: string;
  readonly label: string;
  /** Code font, for file names. */
  readonly mono?: boolean;
  /** Tooltip, e.g. the full path. */
  readonly title?: string;
}

export interface OptionPickerProps {
  /** What is being chosen, e.g. "iOS component for Button". */
  label: string;
  value?: PickerValue;
  /** Trigger text while nothing is chosen. */
  placeholder: string;
  /** Read when the picker opens. */
  options: () => readonly PickerOption[];
  onPick: (id: string) => void;
  /** Also calls onPick for the option that is chosen already, e.g. to confirm a suggestion. */
  allowRepick?: boolean;
  /** Adds a "None" option while something is chosen. */
  onClear?: () => void;
  emptyText: string;
  invalid?: boolean;
  /** Id of the text that explains what is wrong. */
  describedBy?: string;
  look?: 'field' | 'link';
  className?: string;
}

function TriggerText({ value, placeholder, look }: Pick<OptionPickerProps, 'value' | 'placeholder' | 'look'>) {
  if (look === 'link') return <>{placeholder}</>;
  return (
    <>
      <span className="flex-1 min-w-0">
        <span className={cn('block truncate', value ? 'text-default' : 'text-body text-muted', value?.mono ? 'text-code font-mono' : 'text-body')}>{value?.label ?? placeholder}</span>
      </span>
      <LineIcon name="caret-down" className="text-muted" />
    </>
  );
}

export function OptionPicker(props: OptionPickerProps): JSX.Element {
  const { label, value, placeholder, options, onPick, allowRepick = false, onClear, emptyText, invalid = false, describedBy, look = 'field', className } = props;
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const clearable = Boolean(onClear && value);
  const list = useMemo<readonly PickerOption[]>(
    () => (open ? [...(clearable ? [{ id: NONE, label: 'None' }] : []), ...options()] : []),
    [open, clearable, options],
  );
  const close = (refocus: boolean): void => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };
  const pick = (id: string): void => {
    close(true);
    if (id === NONE) onClear?.();
    else if (allowRepick || id !== value?.id) onPick(id);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>): void => {
    if (e.key !== 'ArrowDown' || open) return;
    e.preventDefault();
    setOpen(true);
  };
  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}: ${value?.label ?? placeholder}`}
        aria-describedby={describedBy}
        title={value?.title}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        className={cn(trigger({ look, invalid }), className)}
      >
        <TriggerText value={value} placeholder={placeholder} look={look} />
      </button>
      {open && (
        <OptionPickerPopover label={label} anchor={button} options={list} selectedId={value?.id} emptyText={emptyText} onPick={pick} onClose={close} />
      )}
    </>
  );
}
