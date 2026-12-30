import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { OptionPicker } from './OptionPicker';
import type { OptionPickerProps, PickerOption } from './OptionPicker';
import { MAX_VISIBLE, nextOption, popoverPlace, searchOptions } from './pickerModel';

const OPTIONS: readonly PickerOption[] = [
  { id: 'a', label: 'Button', detail: 'src/ui/Button.tsx:12' },
  { id: 'b', label: 'Button', detail: 'src/promo/Button.tsx:4', note: 'In Promo' },
  { id: 'c', label: 'Chip', detail: 'src/ui/Chip.tsx:1' },
];
const many = Array.from({ length: MAX_VISIBLE + 20 }, (_, i): PickerOption => ({ id: `o${i}`, label: `Component ${i}` }));

function setup(over: Partial<OptionPickerProps> = {}) {
  const onPick = vi.fn();
  render(
    <div className="overflow-hidden" data-testid="clip">
      <OptionPicker label="Web component" placeholder="Choose…" options={() => OPTIONS} onPick={onPick} emptyText="No components." {...over} />
      <button type="button">After</button>
    </div>,
  );
  return { onPick, user: userEvent.setup(), trigger: screen.getByRole('button', { name: /^Web component/ }) };
}

describe('pickerModel', () => {
  it('searches every word in label and detail', () => {
    expect(searchOptions(OPTIONS, 'button promo').shown.map((o) => o.id)).toEqual(['b']);
    expect(searchOptions(OPTIONS, ' ').total).toBe(3);
  });

  it('draws a limited number but always the chosen one', () => {
    const { shown, total } = searchOptions(many, '', 'o110');
    expect(total).toBe(MAX_VISIBLE + 20);
    expect(shown).toHaveLength(MAX_VISIBLE + 1);
    expect(shown[0].id).toBe('o110');
  });

  it('wraps the arrow keys', () => {
    expect(nextOption('ArrowDown', 2, 3)).toBe(0);
    expect(nextOption('ArrowUp', 0, 3)).toBe(2);
    expect(nextOption('ArrowUp', 0, 0)).toBeUndefined();
    expect(nextOption('x', 0, 3)).toBeUndefined();
  });

  it('stays inside the window and opens upwards near the bottom', () => {
    const view = { width: 960, height: 600 };
    expect(popoverPlace({ left: 900, top: 100, bottom: 132, width: 200 }, view)).toEqual({ left: 632, width: 320, top: 136, maxHeight: 320 });
    expect(popoverPlace({ left: 100, top: 550, bottom: 582, width: 400 }, view)).toEqual({ left: 100, width: 400, bottom: 54, maxHeight: 320 });
  });
});

describe('OptionPicker', () => {
  it('picks the chosen option again only when that means something', async () => {
    const value = { id: 'c', label: 'Chip' };
    const { user, trigger, onPick } = setup({ value });
    await user.click(trigger);
    await user.keyboard('chip{Enter}');
    expect(onPick).not.toHaveBeenCalled();
    cleanup();
    const again = setup({ value, allowRepick: true });
    await again.user.click(again.trigger);
    await again.user.keyboard('chip{Enter}');
    expect(again.onPick).toHaveBeenCalledWith('c');
  });

  it('opens outside its container, so a table cannot clip it', async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Web component' });
    expect(screen.getByTestId('clip')).not.toContainElement(dialog);
    expect(within(dialog).getByText('src/promo/Button.tsx:4')).toBeInTheDocument();
    expect(within(dialog).getByText('In Promo')).toBeInTheDocument();
  });

  it('works with the keyboard only', async () => {
    const { user, trigger, onPick } = setup();
    trigger.focus();
    await user.keyboard('{ArrowDown}');
    const search = screen.getByRole('combobox');
    expect(search).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(search).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[1].id);
    await user.keyboard('{Enter}');
    expect(onPick).toHaveBeenCalledWith('b');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('Escape closes and returns focus; Tab closes on the trigger', async () => {
    const { user, trigger, onPick } = setup();
    await user.click(trigger);
    await user.keyboard('{Escape}');
    expect(trigger).toHaveFocus();
    await user.click(trigger);
    // The browser then moves on from the trigger; user-event would start from the closed search field instead.
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Tab' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
    expect(onPick).not.toHaveBeenCalled();
  });

  it('closes on Escape when the focus has left the search field', async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    screen.getByRole('combobox').blur();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('marks the row that Enter picks apart from the one in use', async () => {
    const { user, trigger } = setup({ value: { id: 'c', label: 'Chip' } });
    await user.click(trigger);
    await user.keyboard('{ArrowUp}');
    const active = screen.getAllByRole('option').filter((o) => o.hasAttribute('data-active'));
    expect(active.map((o) => o.id)).toEqual([screen.getByRole('combobox').getAttribute('aria-activedescendant')]);
    expect(active[0]).toHaveAttribute('aria-selected', 'false');
    expect(active[0].querySelector('svg')).toBeNull();
    expect(screen.getByRole('option', { selected: true }).querySelector('svg')).not.toBeNull();
  });

  it('keeps the start and the end of a long file name in view', () => {
    setup({ value: { id: 'a', label: 'AcmeTextField.swift', mono: true, title: 'ui/AcmeTextField.swift' } });
    expect(screen.getByText('AcmeTextFie')).toHaveClass('truncate');
    expect(screen.getByText('ld.swift')).toHaveClass('shrink-0');
    expect(screen.getByRole('button', { name: /^Web component/ })).toHaveAttribute('title', 'ui/AcmeTextField.swift');
    expect(screen.getByRole('button', { name: 'Web component: AcmeTextField.swift' })).toBeInTheDocument();
  });

  it('announces that nothing matches in a region that was there before', async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    const region = screen.getByRole('status');
    await user.keyboard('zzz');
    expect(region).toHaveTextContent('Nothing matches. Try another search.');
  });

  it('closes on a click elsewhere', async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('starts at the chosen option, offers None, and does not report the same choice again', async () => {
    const onClear = vi.fn();
    const { user, trigger, onPick } = setup({ value: { id: 'c', label: 'Chip' }, onClear });
    await user.click(trigger);
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('Chip');
    await user.keyboard('{Enter}');
    expect(onPick).not.toHaveBeenCalled();
    await user.click(trigger);
    await user.click(screen.getByRole('option', { name: 'None' }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('says when nothing matches, there is nothing to choose, or the list is cut', async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await user.keyboard('zzz{Enter}');
    expect(screen.getByText(/Nothing matches/)).toBeInTheDocument();
  });

  it('has less space at the sides only where it is asked for', () => {
    const plain = setup();
    expect(plain.trigger).toHaveClass('px-3');
    expect(plain.trigger.className).not.toMatch(/max-lg:px-/);
    cleanup();
    expect(setup({ dense: true }).trigger).toHaveClass('px-3', 'sm:max-lg:px-1.5');
  });

  it('explains an empty and a long list', async () => {
    const { user, trigger } = setup({ options: () => [] });
    await user.click(trigger);
    expect(screen.getByText('No components.')).toBeInTheDocument();
    render(<OptionPicker label="Long" placeholder="x" options={() => many} onPick={vi.fn()} emptyText="" />);
    await user.click(screen.getByRole('button', { name: /^Long/ }));
    expect(screen.getByText(/Showing 100 of 120/)).toBeInTheDocument();
  });
});
