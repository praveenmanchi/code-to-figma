import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Text } from './Text';

describe('Text', () => {
  it('defaults to a body span in the default tone', () => {
    render(<Text>Hello</Text>);
    const el = screen.getByText('Hello');
    expect(el.tagName).toBe('SPAN');
    expect(el).toHaveClass('text-body', 'text-default');
  });

  it('renders the requested element and variant', () => {
    render(<Text as="h1" variant="heading" id="t">Code sources</Text>);
    const el = screen.getByRole('heading', { level: 1, name: 'Code sources' });
    expect(el).toHaveClass('text-heading', 'font-semibold');
    expect(el).toHaveAttribute('id', 't');
  });

  it('keeps size and colour classes together (cn does not merge them away)', () => {
    render(<Text variant="caption" tone="muted">x</Text>);
    expect(screen.getByText('x')).toHaveClass('text-caption', 'text-muted');
  });

  it('applies weight, mono, truncate and title', () => {
    render(<Text weight="medium" mono truncate title="full">y</Text>);
    const el = screen.getByText('y');
    expect(el).toHaveClass('font-medium', 'font-mono', 'truncate');
    expect(el).toHaveAttribute('title', 'full');
  });

  it('inherit tone adds no colour class', () => {
    render(<Text tone="inherit">z</Text>);
    expect(screen.getByText('z')).not.toHaveClass('text-default');
  });
});
