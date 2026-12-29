import { afterEach, describe, expect, it, vi } from 'vitest';
import { clampSize, resizeUi } from './ui';
import { installFakeFigma } from '../testing/fakeFigma';
import { UI_SIZE } from '../../shared/messages';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('clampSize', () => {
  it('clamps and rounds', () => {
    expect(clampSize({ width: 100, height: 99999 })).toEqual({ width: UI_SIZE.min.width, height: UI_SIZE.max.height });
    expect(clampSize({ width: 1100.6, height: 700.2 })).toEqual({ width: 1101, height: 700 });
  });
  it('falls back to defaults for non-finite input', () => {
    expect(clampSize({ width: Number.NaN, height: Infinity })).toEqual(UI_SIZE.default);
    expect(clampSize({} as { width: number; height: number })).toEqual(UI_SIZE.default);
  });
});

describe('resizeUi', () => {
  it('resizes the figma ui with the clamped size', async () => {
    const fake = installFakeFigma();
    expect(await resizeUi({ width: 4000, height: 10 })).toEqual({ width: UI_SIZE.max.width, height: UI_SIZE.min.height });
    expect(fake.ui.resize).toHaveBeenCalledWith(UI_SIZE.max.width, UI_SIZE.min.height);
  });
});
