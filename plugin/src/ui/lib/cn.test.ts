import { describe, expect, it } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('keeps a size token and a colour token together', () => {
    expect(cn('text-body text-muted')).toBe('text-body text-muted');
  });
  it('resolves conflicts within a group, last wins', () => {
    expect(cn('text-body', 'text-caption')).toBe('text-caption');
    expect(cn('bg-surface', false, 'bg-subtle')).toBe('bg-subtle');
    expect(cn('rounded-control', 'rounded-card')).toBe('rounded-card');
  });
  it('a font-size token drops an earlier leading, a later leading survives', () => {
    expect(cn('leading-none', 'text-section')).toBe('text-section');
    expect(cn('text-section', 'leading-none')).toBe('text-section leading-none');
  });
  it('knows the checkbox radius token', () => {
    expect(cn('rounded-control', 'rounded-checkbox')).toBe('rounded-checkbox');
    expect(cn('rounded', 'rounded-checkbox')).toBe('rounded-checkbox');
  });
});
