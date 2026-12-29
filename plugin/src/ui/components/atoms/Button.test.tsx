import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button, buttonVariants } from './Button';

describe('Button', () => {
  it('defaults to type=button, secondary md', () => {
    render(<Button>Scan</Button>);
    const btn = screen.getByRole('button', { name: 'Scan' });
    expect(btn).toHaveAttribute('type', 'button');
    expect(btn).toHaveClass('bg-surface', 'border-default', 'h-9', 'text-body', 'rounded-control');
  });

  it('keeps an explicit type', () => {
    render(<Button type="submit">Save</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
  });

  it.each([
    ['primary', ['bg-brand', 'text-on-brand']],
    ['secondary', ['bg-surface', 'text-default']],
    ['ghost', ['bg-transparent', 'text-default']],
    ['danger', ['bg-danger', 'text-on-brand']],
  ] as const)('applies %s variant classes', (variant, classes) => {
    render(<Button variant={variant}>Go</Button>);
    expect(screen.getByRole('button')).toHaveClass(...classes);
  });

  it('applies sm size classes', () => {
    render(<Button size="sm">Go</Button>);
    expect(screen.getByRole('button')).toHaveClass('h-[26px]', 'text-caption', 'rounded-control-sm');
  });

  it('loading disables the button, sets aria-busy and shows a spinner instead of the icon', () => {
    const onClick = vi.fn();
    const { container } = render(<Button loading icon={<span data-testid="icon" />} onClick={onClick}>Run</Button>);
    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByTestId('icon')).toBeNull();
    expect(container.querySelector('svg.animate-spin')).not.toBeNull();
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('omits aria-busy when not loading and fires onClick', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Run</Button>);
    const btn = screen.getByRole('button');
    expect(btn).not.toHaveAttribute('aria-busy');
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('merges a custom className', () => {
    expect(buttonVariants({ variant: 'primary' })).toContain('bg-brand');
    render(<Button className="w-full">Wide</Button>);
    expect(screen.getByRole('button')).toHaveClass('w-full');
  });
});
