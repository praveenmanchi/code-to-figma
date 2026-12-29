// Display labels and ordering for property diffs.
import type { DiffStatus, SpecField, SpecState } from '../../shared/spec';
import { SPEC_FIELDS } from '../../shared/spec';

const FIELD_LABELS: Readonly<Record<SpecField, string>> = {
  background: 'Background',
  foreground: 'Label color',
  'border-color': 'Border color',
  'border-width': 'Border width',
  radius: 'Corner radius',
  height: 'Height',
  'min-height': 'Min height',
  width: 'Width',
  'padding-x': 'Padding horizontal',
  'padding-y': 'Padding vertical',
  gap: 'Gap',
  'font-family': 'Font family',
  'font-size': 'Font size',
  'font-weight': 'Font weight',
  'line-height': 'Line height',
  opacity: 'Opacity',
};

const STATE_ORDER: readonly SpecState[] = ['default', 'hover', 'pressed', 'focused', 'selected', 'disabled'];

const STATUS_ORDER: readonly DiffStatus[] = ['mismatch', 'missing-in-figma', 'near', 'unbound', 'missing-in-code', 'match'];

/** "Background", or "Pressed background" for a non-default state. */
export function diffLabel(field: SpecField, state: SpecState): string {
  const base = FIELD_LABELS[field];
  if (state === 'default') return base;
  return `${state[0].toUpperCase()}${state.slice(1)} ${base[0].toLowerCase()}${base.slice(1)}`;
}

export function statusRank(status: DiffStatus): number {
  return STATUS_ORDER.indexOf(status);
}

export function fieldRank(field: SpecField): number {
  return SPEC_FIELDS.indexOf(field);
}

export function stateRank(state: SpecState): number {
  return STATE_ORDER.indexOf(state);
}
