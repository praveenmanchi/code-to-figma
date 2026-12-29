import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from './Checkbox';

function Controlled() {
  const [checked, setChecked] = useState(false);
  return <Checkbox label="Include" checked={checked} onChange={setChecked} />;
}

describe('Checkbox', () => {
  it('exposes role checkbox with its label and aria-checked', () => {
    render(<Checkbox label="Include Button" checked onChange={() => undefined} />);
    const box = screen.getByRole('checkbox', { name: 'Include Button' });
    expect(box).toHaveAttribute('aria-checked', 'true');
    expect(box).toHaveClass('bg-strong', 'border-transparent');
    expect(box.querySelector('svg')).not.toBeNull();
  });

  it('unchecked has no check mark and neutral classes', () => {
    render(<Checkbox label="x" checked={false} onChange={() => undefined} />);
    const box = screen.getByRole('checkbox');
    expect(box).toHaveAttribute('aria-checked', 'false');
    expect(box).toHaveClass('bg-surface', 'border-strong');
    expect(box.querySelector('svg')).toBeNull();
  });

  it('calls onChange with the next value', () => {
    const onChange = vi.fn();
    render(<Checkbox label="x" checked={false} onChange={onChange} />);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('toggles when controlled', () => {
    render(<Controlled />);
    const box = screen.getByRole('checkbox');
    fireEvent.click(box);
    expect(box).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(box);
    expect(box).toHaveAttribute('aria-checked', 'false');
  });

  it('does not toggle when disabled', () => {
    const onChange = vi.fn();
    render(<Checkbox label="x" checked={false} disabled onChange={onChange} />);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('uses the semantic checkbox radius', () => {
    render(<Checkbox label="x" checked={false} onChange={() => undefined} />);
    expect(screen.getByRole('checkbox')).toHaveClass('rounded-checkbox');
  });

  it('mixed announces aria-checked=mixed, draws a dash and selects on click', () => {
    const onChange = vi.fn();
    render(<Checkbox label="Select all" checked="mixed" onChange={onChange} />);
    const box = screen.getByRole('checkbox', { name: 'Select all' });
    expect(box).toHaveAttribute('aria-checked', 'mixed');
    expect(box).toHaveClass('bg-strong');
    expect(box.querySelector('path')).toHaveAttribute('d', 'M3 6h6');
    fireEvent.click(box);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('checked draws a tick and clears on click', () => {
    const onChange = vi.fn();
    render(<Checkbox label="x" checked onChange={onChange} />);
    expect(screen.getByRole('checkbox').querySelector('path')).toHaveAttribute('d', 'M2.5 6.5l2.2 2.2L9.5 3.8');
    fireEvent.click(screen.getByRole('checkbox'));
    expect(onChange).toHaveBeenCalledWith(false);
  });
});
