import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Disclosure, EndText, ScreenTitle } from '.';

const caret = (): string | null | undefined => screen.getByRole('button').firstElementChild?.getAttribute('class');

describe('Disclosure', () => {
  it('says whether its content is open, and which content that is', () => {
    const { rerender } = render(<Disclosure open={false} onToggle={() => undefined} controls="more">Details</Disclosure>);
    const button = screen.getByRole('button', { name: 'Details' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    // The content is not on the page yet, so there is nothing to point at.
    expect(button).not.toHaveAttribute('aria-controls');
    rerender(<Disclosure open onToggle={() => undefined} controls="more">Details</Disclosure>);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveAttribute('aria-controls', 'more');
  });

  it.each(['row', 'small'] as const)('has the caret before the text and turns it when open: %s', (look) => {
    const { rerender } = render(<Disclosure look={look} open={false} onToggle={() => undefined}>Details</Disclosure>);
    expect(screen.getByRole('button').firstElementChild?.tagName).toBe('svg');
    expect(caret()).not.toContain('rotate-90');
    rerender(<Disclosure look={look} open onToggle={() => undefined}>Details</Disclosure>);
    expect(caret()).toContain('rotate-90');
  });

  it('tells when it is pressed', () => {
    const onToggle = vi.fn();
    render(<Disclosure open={false} onToggle={onToggle}>Details</Disclosure>);
    fireEvent.click(screen.getByRole('button'));
    expect(onToggle).toHaveBeenCalledOnce();
  });
});

it('the shared text pieces come from the index', () => {
  expect(EndText).toBeTypeOf('function');
  expect(ScreenTitle).toBeTypeOf('function');
});
