// The dropdown of one variable in one mode.
import { cva } from 'class-variance-authority';
import { useRef, useState } from 'react';
import { LineIcon, Text, ValueText, VariablePicker } from '../components';
import { isColorField } from '../lib/diffFormat';
import { editText } from '../workflow/variables/values';
import type { VariableCell, VariableRow, VariablesApi } from '../workflow/types';

const trigger = cva('w-full h-9 px-3 max-lg:px-2 flex items-center gap-2 max-lg:gap-1 rounded-control border bg-subtle text-left hover:border-hover disabled:opacity-55 disabled:cursor-not-allowed', {
  variants: { look: { normal: 'border-field', differs: 'border-differs', edited: 'border-edited' } },
});

export interface VariableCellButtonProps {
  api: VariablesApi;
  row: VariableRow;
  cell: VariableCell;
  modeName: string;
  onSettings: () => void;
  /** Id of the line that explains the value. */
  describedBy: string;
}

const lookOf = (cell: VariableCell): 'normal' | 'differs' | 'edited' => (cell.edited ? 'edited' : cell.status === 'differs' ? 'differs' : 'normal');

export function VariableCellButton({ api, row, cell, modeName, onSettings, describedBy }: VariableCellButtonProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const { shown, code } = cell;
  const text = shown ? shown.name ?? shown.text : 'Not set';
  const close = (refocus: boolean): void => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };
  // Without a value on either side there is nothing to match.
  const problem = row.problem ?? cell.problem;
  const locked = problem !== undefined || (!code && !shown);
  return (
    <>
      <button
        ref={button} type="button" disabled={locked} title={problem} aria-haspopup="dialog" aria-expanded={open} aria-describedby={describedBy}
        aria-label={`${row.label}, ${modeName}: ${text}`} onClick={() => setOpen((o) => !o)} className={trigger({ look: lookOf(cell) })}
      >
        {shown ? <ValueText text={text} swatch={shown.swatch} compact className="flex-1" /> : <Text tone="muted" className="flex-1">Not set</Text>}
        {!locked && <LineIcon name="caret-down" className="text-muted" />}
      </button>
      {open && (
        <VariablePicker
          title={`${row.label}, ${modeName}`} anchor={button} noun={isColorField(row.field) ? 'colors' : 'values'} fileName={api.fileName}
          list={api.options(row, cell)} currentId={shown?.id} codeText={code?.text} customText={cell.wanted && editText(cell.wanted)}
          onPick={(id) => { api.pickVariable(row, cell, id); close(true); }}
          onCustom={(value) => {
            const ok = api.setCustom(row, cell, value);
            if (ok) close(true);
            return ok;
          }}
          reset={cell.edited ? { label: `Back to ${cell.before?.name ?? cell.before?.text ?? 'not set'}`, onReset: () => { api.resetValue(cell); close(true); } } : undefined}
          onSettings={onSettings} onClose={close}
        />
      )}
    </>
  );
}
