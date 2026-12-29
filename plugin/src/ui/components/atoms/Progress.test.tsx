import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Progress } from './Progress';

const bar = () => screen.getByRole('progressbar', { name: 'Scanning' });
const fill = () => bar().firstElementChild as HTMLElement;

describe('Progress', () => {
  it('reports the percentage and sets the fill width', () => {
    render(<Progress value={0.42} label="Scanning" />);
    expect(bar()).toHaveAttribute('aria-valuenow', '42');
    expect(bar()).toHaveAttribute('aria-valuemin', '0');
    expect(bar()).toHaveAttribute('aria-valuemax', '100');
    expect(fill().style.width).toBe('42%');
  });

  it.each([
    [-0.5, '0'],
    [1.7, '100'],
    [Number.NaN, '0'],
    [Number.POSITIVE_INFINITY, '0'],
  ])('clamps %s to %s', (value, expected) => {
    render(<Progress value={value} label="Scanning" />);
    expect(bar()).toHaveAttribute('aria-valuenow', expected);
    expect(fill().style.width).toBe(`${expected}%`);
  });

  it('rounds to whole percent', () => {
    render(<Progress value={0.666} label="Scanning" />);
    expect(bar()).toHaveAttribute('aria-valuenow', '67');
  });
});
