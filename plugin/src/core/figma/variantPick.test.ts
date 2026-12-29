import { describe, expect, it } from 'vitest';
import type { VariantSelection } from '../../shared/spec';
import { pickVariantSelection, selectionMatches } from './variantPick';

const variants: readonly VariantSelection[] = [
  { Style: 'Primary', State: 'Rest' },
  { Style: 'Primary', State: 'Active' },
  { Style: 'Primary', State: 'Hovered' },
];
const id = (v: VariantSelection): VariantSelection => v;

describe('pickVariantSelection (finding 34)', () => {
  it('matches state values through their SpecState (Pressed ↔ Active, Hover ↔ Hovered)', () => {
    expect(pickVariantSelection(variants, id, { State: 'Pressed' })).toBe(variants[1]);
    expect(pickVariantSelection(variants, id, { State: 'Hover' })).toBe(variants[2]);
  });
  it('matches a wanted "State" against a state prop with another name', () => {
    const status = [{ Status: 'Default' }, { Status: 'Pressed' }];
    expect(pickVariantSelection(status, id, { State: 'pressed' })).toBe(status[1]);
  });
  it('compares other props case-insensitively, ignores unknown keys, and returns undefined when nothing fits', () => {
    expect(pickVariantSelection(variants, id, { style: 'primary', Size: 'lg' })).toBe(variants[0]);
    expect(pickVariantSelection(variants, id, { Style: 'Secondary' })).toBeUndefined();
    expect(pickVariantSelection(variants, id, undefined)).toBeUndefined();
    expect(pickVariantSelection(variants, id, {})).toBeUndefined();
  });
  it('does not treat unrelated values as states', () => {
    expect(selectionMatches({ State: 'Loading' }, { State: 'loading' })).toBe(true);
    expect(selectionMatches({ State: 'Loading' }, { State: 'Pressed' })).toBe(false);
  });
});

describe('pickVariantSelection with props the set does not have', () => {
  it('returns undefined (caller falls back to the default variant) when no wanted key exists in the set', () => {
    expect(pickVariantSelection(variants, id, { Size: 'lg' })).toBeUndefined();
    expect(pickVariantSelection(variants, id, { Size: 'lg', Tone: 'brand' })).toBeUndefined();
  });
  it('still matches on the wanted keys that do exist', () => {
    expect(pickVariantSelection(variants, id, { Size: 'lg', State: 'Hover' })).toBe(variants[2]);
  });
});
