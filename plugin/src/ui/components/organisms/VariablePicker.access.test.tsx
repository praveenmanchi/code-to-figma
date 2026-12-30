// Keyboard, long lists and announcements of the variable picker.
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { PickerVariable } from '../../workflow/types';
import { MAX_VISIBLE, popoverPlace } from './pickerModel';
import { VariablePicker } from './VariablePicker';
import type { VariablePickerProps } from './VariablePicker';

const item = (name: string): PickerVariable => ({ id: name, name, collection: 'Primitives', text: '#0066FF', exact: false });
const many = Array.from({ length: 1512 }, (_, i) => item(`gray/${i}`));

function Host(props: Partial<VariablePickerProps>) {
  const anchor = useRef<HTMLButtonElement>(null);
  const none = (): void => undefined;
  return (
    <>
      <button ref={anchor} type="button">cell</button>
      <VariablePicker
        title="Background, Web" anchor={anchor} noun="colors" fileName="Acme DS" list={{ closest: [many[5]], all: many }}
        onPick={none} onCustom={() => false} onSettings={none} onClose={none} {...props}
      />
      <button type="button">After</button>
    </>
  );
}
const search = () => screen.getByRole('combobox', { name: 'Search colors' });

describe('VariablePicker keyboard', () => {
  it('keeps the focus inside in both directions', async () => {
    const user = userEvent.setup();
    render(<Host />);
    expect(search()).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Add it in Settings' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Add it in Settings' })).toHaveFocus();
  });

  it('closes on Escape wherever the focus is, and only itself', () => {
    const onClose = vi.fn();
    const outer = vi.fn();
    render(<div onKeyDown={outer}><Host onClose={onClose} /></div>);
    act(() => screen.getByRole('button', { name: 'After' }).focus());
    fireEvent.keyDown(screen.getByRole('button', { name: 'After' }), { key: 'Escape' });
    expect(onClose.mock.calls).toEqual([[true]]);
    expect(outer).not.toHaveBeenCalled();
  });
});

describe('VariablePicker list', () => {
  it('marks the row that Enter picks apart from the one in use', () => {
    render(<Host list={{ closest: [], all: [item('a'), item('b'), item('c')] }} currentId="a" />);
    fireEvent.keyDown(search(), { key: 'ArrowDown' });
    const active = screen.getAllByRole('option').filter((o) => o.hasAttribute('data-active'));
    expect(active.map((o) => o.id)).toEqual([search().getAttribute('aria-activedescendant')]);
    expect(active[0]).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('option', { selected: true })).not.toHaveAttribute('data-active');
  });

  it('draws a limited number of a large library, always with the one in use', () => {
    render(<Host currentId="gray/1400" />);
    expect(screen.getAllByRole('option')).toHaveLength(MAX_VISIBLE + 1);
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('gray/1400');
    expect(screen.getByText(`Showing ${MAX_VISIBLE} of 1,512. Type to narrow the list.`)).toBeInTheDocument();
    fireEvent.change(search(), { target: { value: 'gray/1511' } });
    expect(screen.getAllByRole('option')).toHaveLength(1);
    expect(screen.queryByText(/^Showing/)).toBeNull();
  });

  it('announces that nothing matches in a region that was there before', () => {
    render(<Host />);
    const region = screen.getByRole('status');
    fireEvent.change(search(), { target: { value: 'zzz' } });
    expect(region).toHaveTextContent('Nothing matches. Try another search.');
  });

  it('gives a long name to screen readers in one piece', () => {
    const long = item('theme/component/surface/interactive/emphasis/412');
    render(<Host list={{ closest: [], all: [long] }} />);
    expect(screen.getByRole('option', { name: new RegExp(`^${long.name}`) })).toBeInTheDocument();
  });

  it('names the file as text, not as a choice', () => {
    render(<Host />);
    expect(screen.getByText('From Acme DS')).toBeInTheDocument();
    expect(document.querySelector('select')).toBeNull();
  });

  it('offers to undo a choice only when there is one', () => {
    const { rerender } = render(<Host />);
    expect(screen.queryByRole('button', { name: 'Back to blue/500' })).toBeNull();
    const onReset = vi.fn();
    rerender(<Host reset={{ label: 'Back to blue/500', onReset }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Back to blue/500' }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});

describe('popoverPlace of the variable picker', () => {
  const size = { minWidth: 380, maxHeight: 560, minHeight: 400, sheet: true };
  const at = (view: { width: number; height: number }, top: number) => popoverPlace({ left: 300, top, bottom: top + 36, width: 90 }, view, size);

  it.each([[400, 640], [320, 480]])('uses the whole window at %i by %i', (width, height) => {
    expect(at({ width, height }, height / 2)).toEqual({ left: 8, width: width - 16, top: 8, maxHeight: height - 16 });
  });

  it.each([[800, 700], [1280, 700]])('slides over the cell when neither side has room at %i by %i', (width, height) => {
    const place = at({ width, height }, 340);
    const start = place.top ?? height - (place.bottom ?? 0) - place.maxHeight;
    expect(place.maxHeight).toBe(400);
    expect(start).toBeGreaterThanOrEqual(8);
    expect(start + place.maxHeight).toBeLessThanOrEqual(height - 8);
  });

  it('uses the free side when it has room', () => {
    expect(at({ width: 800, height: 700 }, 100)).toMatchObject({ top: 140, maxHeight: 552 });
  });
});
