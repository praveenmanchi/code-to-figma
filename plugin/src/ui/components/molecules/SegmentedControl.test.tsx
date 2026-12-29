import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SegmentedControl, nextSegmentIndex } from './SegmentedControl';

const OPTIONS = [
  { value: 'rest', label: 'REST API' },
  { value: 'library', label: 'This file' },
] as const;

describe('SegmentedControl', () => {
  it('renders a radiogroup of radios with the current one checked', () => {
    render(<SegmentedControl options={OPTIONS} value="rest" onChange={() => undefined} label="Connection mode" />);
    expect(screen.getByRole('radiogroup', { name: 'Connection mode' })).toBeInTheDocument();
    const radios = screen.getAllByRole('radio');
    expect(radios).toHaveLength(2);
    expect(screen.getByRole('radio', { name: 'REST API' })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByRole('radio', { name: 'This file' })).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByRole('radio', { name: 'REST API' })).toHaveClass('bg-surface', 'font-medium');
    expect(screen.getByRole('radio', { name: 'This file' })).toHaveClass('text-muted');
  });

  it('calls onChange with the clicked value', () => {
    const onChange = vi.fn();
    render(<SegmentedControl options={OPTIONS} value="rest" onChange={onChange} label="Mode" />);
    fireEvent.click(screen.getByRole('radio', { name: 'This file' }));
    expect(onChange).toHaveBeenCalledWith('library');
  });

  it('segments are type=button', () => {
    render(<SegmentedControl options={OPTIONS} value="rest" onChange={() => undefined} label="Mode" />);
    screen.getAllByRole('radio').forEach((r) => expect(r).toHaveAttribute('type', 'button'));
  });

  it('roving tabindex: only the checked radio is a tab stop', () => {
    render(<SegmentedControl options={OPTIONS} value="library" onChange={() => undefined} label="Mode" />);
    expect(screen.getByRole('radio', { name: 'This file' })).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('radio', { name: 'REST API' })).toHaveAttribute('tabindex', '-1');
  });

  it('falls back to the first radio as tab stop when the value matches nothing', () => {
    render(<SegmentedControl options={OPTIONS} value={'other' as 'rest'} onChange={() => undefined} label="Mode" />);
    expect(screen.getByRole('radio', { name: 'REST API' })).toHaveAttribute('tabindex', '0');
  });

  it('arrow keys, Home and End select and move focus', () => {
    const THREE = [...OPTIONS, { value: 'zip', label: 'Zip' }] as const;
    function Controlled() {
      const [v, setV] = useState<(typeof THREE)[number]['value']>('rest');
      return <SegmentedControl options={THREE} value={v} onChange={setV} label="Mode" />;
    }
    render(<Controlled />);
    const rest = screen.getByRole('radio', { name: 'REST API' });
    rest.focus();
    fireEvent.keyDown(rest, { key: 'ArrowRight' });
    const file = screen.getByRole('radio', { name: 'This file' });
    expect(file).toHaveAttribute('aria-checked', 'true');
    expect(file).toHaveFocus();
    expect(file).toHaveAttribute('tabindex', '0');
    fireEvent.keyDown(file, { key: 'End' });
    expect(screen.getByRole('radio', { name: 'Zip' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('radio', { name: 'Zip' }), { key: 'ArrowRight' });
    expect(rest).toHaveFocus();
    expect(rest).toHaveAttribute('aria-checked', 'true');
    fireEvent.keyDown(rest, { key: 'ArrowLeft' });
    expect(screen.getByRole('radio', { name: 'Zip' })).toHaveAttribute('aria-checked', 'true');
    fireEvent.keyDown(screen.getByRole('radio', { name: 'Zip' }), { key: 'Home' });
    expect(rest).toHaveAttribute('aria-checked', 'true');
  });

  it('ignores other keys', () => {
    const onChange = vi.fn();
    render(<SegmentedControl options={OPTIONS} value="rest" onChange={onChange} label="Mode" />);
    fireEvent.keyDown(screen.getByRole('radio', { name: 'REST API' }), { key: 'a' });
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('nextSegmentIndex', () => {
  it('wraps and maps every navigation key', () => {
    expect(nextSegmentIndex('ArrowDown', 2, 3)).toBe(0);
    expect(nextSegmentIndex('ArrowUp', 0, 3)).toBe(2);
    expect(nextSegmentIndex('Home', 2, 3)).toBe(0);
    expect(nextSegmentIndex('End', 0, 3)).toBe(2);
    expect(nextSegmentIndex('Enter', 0, 3)).toBeNull();
    expect(nextSegmentIndex('ArrowRight', 0, 0)).toBeNull();
  });
});
