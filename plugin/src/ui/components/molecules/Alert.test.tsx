import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Alert } from './Alert';

describe('Alert', () => {
  it('uses role alert for errors', () => {
    render(<Alert variant="error" title="Token rejected">403</Alert>);
    const el = screen.getByRole('alert');
    expect(el).toHaveTextContent('Token rejected');
    expect(el).toHaveTextContent('403');
    expect(el).toHaveClass('bg-danger-subtle', 'border-danger');
  });

  it.each(['info', 'success', 'warning'] as const)('uses role status for %s', (variant) => {
    render(<Alert variant={variant}>Body</Alert>);
    expect(screen.getByRole('status')).toHaveTextContent('Body');
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('defaults to info', () => {
    render(<Alert>Body</Alert>);
    expect(screen.getByRole('status')).toHaveClass('bg-brand-subtle', 'border-info');
  });

  it('renders an action and omits empty title/body', () => {
    render(<Alert action={<button type="button">Retry</button>} title="Failed" />);
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
    expect(screen.getByText('Failed')).toHaveClass('text-body', 'font-semibold');
  });

  it('warning uses the amber accent for icon and title, not the danger colour', () => {
    render(<Alert variant="warning" title="Heads up">Body</Alert>);
    const el = screen.getByRole('status');
    expect(el).toHaveClass('bg-warning-subtle', 'border-warning', 'text-warning-strong');
    expect(screen.getByText('Heads up')).toHaveClass('text-warning');
    expect(screen.getByText('!')).toHaveClass('text-warning', 'leading-body');
    expect(el.querySelector('.text-danger')).toBeNull();
  });

  it.each([
    ['info', 'text-info'],
    ['success', 'text-success'],
    ['error', 'text-danger'],
  ] as const)('%s title uses %s', (variant, cls) => {
    render(<Alert variant={variant} title="T" />);
    expect(screen.getByText('T')).toHaveClass(cls);
  });
});
