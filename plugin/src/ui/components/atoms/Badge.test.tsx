import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders neutral by default', () => {
    render(<Badge>42</Badge>);
    const el = screen.getByText('42');
    expect(el.tagName).toBe('SPAN');
    expect(el).toHaveClass('bg-subtle', 'text-default', 'text-caption', 'rounded-pill');
    expect(el).not.toHaveClass('font-mono');
  });

  it.each([
    ['blue', ['bg-brand-subtle', 'text-info']],
    ['green', ['bg-success-subtle', 'text-success-strong']],
    ['amber', ['bg-warning-subtle', 'text-warning']],
    ['red', ['bg-danger-subtle', 'text-danger']],
    ['purple', ['bg-accent', 'text-on-brand']],
  ] as const)('applies %s tone classes', (tone, classes) => {
    render(<Badge tone={tone}>t</Badge>);
    expect(screen.getByText('t')).toHaveClass(...classes);
  });

  it('supports mono, title and className', () => {
    render(<Badge mono title="src/a.tsx:3" className="ml-1">a.tsx</Badge>);
    const el = screen.getByText('a.tsx');
    expect(el).toHaveClass('font-mono', 'ml-1');
    expect(el).toHaveAttribute('title', 'src/a.tsx:3');
  });
});
