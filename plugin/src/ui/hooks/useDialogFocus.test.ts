import { describe, expect, it } from 'vitest';
import { wrapTarget } from './useDialogFocus';

const els = (): HTMLElement[] => ['a', 'b', 'c'].map((id) => Object.assign(document.createElement('button'), { id }));

describe('wrapTarget', () => {
  it('returns null with nothing focusable', () => {
    expect(wrapTarget([], null, false)).toBeNull();
  });
  it('wraps from the last to the first and back', () => {
    const [a, b, c] = els();
    expect(wrapTarget([a, b, c], c, false)).toBe(a);
    expect(wrapTarget([a, b, c], a, true)).toBe(c);
  });
  it('leaves focus moves inside the list to the browser', () => {
    const [a, b, c] = els();
    expect(wrapTarget([a, b, c], b, false)).toBeNull();
    expect(wrapTarget([a, b, c], b, true)).toBeNull();
  });
  it('pulls focus back in when it is outside the dialog', () => {
    const [a, b, c] = els();
    const outside = document.createElement('input');
    expect(wrapTarget([a, b, c], outside, false)).toBe(a);
    expect(wrapTarget([a, b, c], null, true)).toBe(c);
  });
});
