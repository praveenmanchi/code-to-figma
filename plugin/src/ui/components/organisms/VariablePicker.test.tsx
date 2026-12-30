import { fireEvent, render, screen, within } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { PickerVariable } from '../../workflow/types';
import { popoverPlace } from './pickerModel';
import { VariablePicker } from './VariablePicker';

const item = (name: string, text: string, exact = false): PickerVariable => ({ id: name, name, collection: 'Primitives', text, exact });
const all = [item('blue/500', '#0066FF'), item('blue/550', '#1A73E8', true), item('green/600', '#16803C')];
const list = { closest: [all[1], all[0]], all };

function setup(options = list) {
  const calls = { onPick: vi.fn(), onCustom: vi.fn(() => false), onSettings: vi.fn(), onClose: vi.fn() };
  function Host() {
    const anchor = useRef<HTMLButtonElement>(null);
    return <><button ref={anchor}>cell</button><Late anchor={anchor} /></>;
  }
  const Late = ({ anchor }: { anchor: React.RefObject<HTMLButtonElement> }) => <VariablePicker title="Background, Web" anchor={anchor} noun="colors" fileName="DS" list={options} currentId="blue/500" codeText="#1A73E8" {...calls} />;
  render(<Host />);
  return calls;
}
const options = () => within(screen.getByRole('listbox')).getAllByRole('option');
const search = () => screen.getByRole('combobox', { name: 'Search colors' });

describe('VariablePicker', () => {
  it('starts on the closest variable, does not list it twice, and says which one is in use', () => {
    setup();
    expect(options()).toHaveLength(3);
    expect(search()).toHaveAttribute('aria-activedescendant', options()[0].id);
    expect(options().map((o) => o.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false']);
    expect(screen.getByText('Exact match')).toBeInTheDocument();
    expect(search()).toHaveFocus();
  });
  it('moves with the arrow keys and picks with Enter', () => {
    const { onPick } = setup();
    fireEvent.keyDown(search(), { key: 'ArrowDown' });
    fireEvent.keyDown(search(), { key: 'Enter' });
    expect(onPick).toHaveBeenCalledWith('blue/500');
  });
  it('searches by name and value, and picks with one click', () => {
    const { onPick } = setup();
    fireEvent.change(search(), { target: { value: 'green' } });
    fireEvent.click(options()[0]);
    expect(onPick.mock.calls).toEqual([['green/600']]);
    fireEvent.change(search(), { target: { value: '0066' } });
    fireEvent.keyDown(search(), { key: 'Enter' });
    expect(onPick).toHaveBeenLastCalledWith('blue/500');
    expect(screen.queryByRole('button', { name: /^Use/ })).toBeNull();
    fireEvent.change(search(), { target: { value: 'zzz' } });
    fireEvent.keyDown(search(), { key: 'Enter' });
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(onPick).toHaveBeenCalledTimes(2);
  });
  it('closes on Escape, on Close and on a click elsewhere', () => {
    const { onClose, onSettings } = setup();
    fireEvent.keyDown(search(), { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose.mock.calls).toEqual([[true], [true]]);
    fireEvent.mouseDown(document.body);
    expect(onClose).toHaveBeenLastCalledWith(false);
    fireEvent.click(screen.getByRole('button', { name: 'Add it in Settings' }));
    expect(onSettings).toHaveBeenCalled();
  });
  it('says when the file has nothing that fits', () => {
    setup({ closest: [], all: [] });
    expect(screen.getByText('This file has no variable that fits here.')).toBeInTheDocument();
  });
});

describe('popoverPlace', () => {
  const view = { width: 400, height: 600 };
  const size = { minWidth: 380, maxHeight: 560 };
  const at = (top: number) => popoverPlace({ left: 300, top, bottom: top + 36, width: 90 }, view, size);
  it.each([-500, 0, 300, 560, 1500])('stays inside the window for a trigger at %i', (top) => {
    const p = at(top);
    expect(p.left).toBeGreaterThanOrEqual(8);
    expect(p.left + p.width).toBeLessThanOrEqual(392);
    const start = p.top ?? view.height - (p.bottom ?? 0) - p.maxHeight;
    expect(start).toBeGreaterThanOrEqual(8);
    expect(start + p.maxHeight).toBeLessThanOrEqual(592);
  });
});
