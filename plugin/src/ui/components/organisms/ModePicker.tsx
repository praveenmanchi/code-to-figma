// Chooses a Figma mode for a code folder or for one component, including "New mode…".
import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { modeKey } from '../../../core/mapping';
import type { ModeChoice } from '../../../shared/spec';
import type { MappingBuilderApi } from '../../workflow/types';
import { Button, Input, Select } from '../atoms';

const NEW = 'new-mode';
const INHERIT = '';

export type ModePickerApi = Pick<MappingBuilderApi, 'modes' | 'modeForName' | 'collections' | 'modeCollectionId'>;

export interface ModePickerProps {
  api: ModePickerApi;
  /** Accessible name, e.g. "Mode for iOS". */
  label: string;
  value?: ModeChoice;
  /** Text of the empty choice, e.g. "Choose a mode…" or "Same as folder (iOS)". */
  emptyLabel: string;
  onChange: (mode: ModeChoice | undefined) => void;
  describedBy?: string;
}

interface NewModeProps {
  label: string;
  onCreate: (name: string) => boolean;
  onCancel: () => void;
}

function NewMode({ label, onCreate, onCancel }: NewModeProps) {
  const [name, setName] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);
  const submit = (e: FormEvent): void => {
    e.preventDefault();
    if (!onCreate(name)) input.current?.focus();
  };
  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    onCancel();
  };
  return (
    <form onSubmit={submit} onKeyDown={onKeyDown} className="flex flex-wrap gap-2">
      <Input ref={input} aria-label={`New mode name: ${label}`} placeholder="New mode name" value={name} onChange={(e) => setName(e.target.value)} className="flex-1 min-w-28" />
      <Button type="submit" disabled={name.trim() === ''}>Use</Button>
      <Button variant="ghost" onClick={onCancel}>Cancel</Button>
    </form>
  );
}

export function ModePicker({ api, label, value, emptyLabel, onChange, describedBy }: ModePickerProps): JSX.Element {
  const [naming, setNaming] = useState(false);
  const select = useRef<HTMLSpanElement>(null);
  const wasNaming = useRef(false);
  useEffect(() => {
    if (!naming && wasNaming.current) select.current?.querySelector('select')?.focus();
    wasNaming.current = naming;
  }, [naming]);

  const canCreate = api.collections.find((c) => c.collection.id === api.modeCollectionId)?.canCreateMode ?? false;
  const current = value ? modeKey(value) : INHERIT;
  const known = current === INHERIT || api.modes.some((m) => m.key === current);
  const choose = (key: string): void => {
    if (key === NEW) setNaming(true);
    else onChange(api.modes.find((m) => m.key === key)?.choice);
  };
  const create = (name: string): boolean => {
    const mode = api.modeForName(name);
    if (!mode) return false;
    onChange(mode);
    setNaming(false);
    return true;
  };

  if (naming) return <NewMode label={label} onCreate={create} onCancel={() => setNaming(false)} />;
  return (
    <span ref={select} className="flex">
      <Select aria-label={label} aria-describedby={describedBy} value={current} onChange={(e) => choose(e.target.value)} disabled={api.modeCollectionId === undefined} className="w-full min-w-0">
        <option value={INHERIT}>{emptyLabel}</option>
        {!known && <option value={current} disabled>Mode no longer exists</option>}
        {api.modes.map((m) => <option key={m.key} value={m.key}>{m.name}{m.isNew ? ' (new)' : ''}</option>)}
        {canCreate && <option value={NEW}>New mode…</option>}
      </Select>
    </span>
  );
}
