import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon } from './Icon';

describe('Icon', () => {
  it('is decorative by default', () => {
    const { container } = render(<Icon name="check" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveAttribute('aria-hidden', 'true');
    expect(el).not.toHaveAttribute('role');
    expect(el.querySelector('svg')).toHaveAttribute('data-icon', 'check');
  });

  it('exposes role img with a label', () => {
    render(<Icon name="logo" label="Code to Figma" />);
    expect(screen.getByRole('img', { name: 'Code to Figma' }).querySelector('svg')).toHaveAttribute('data-icon', 'logo');
  });

  it('keeps leading-none when the caller passes a font size', () => {
    const { container } = render(<Icon name="empty" className="text-section text-disabled" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveClass('inline-block', 'text-section', 'text-disabled', 'leading-none');
  });

  it('uses body leading when asked, even after a font size', () => {
    const { container } = render(<Icon name="info" leading="body" className="text-caption leading-none" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveClass('text-caption', 'leading-body');
    expect(el).not.toHaveClass('leading-none');
  });
});
