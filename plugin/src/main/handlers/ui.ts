// Clamps and applies plugin window resize requests.
import { UI_SIZE } from '../../shared/messages';

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, Math.round(value)));

export function clampSize(size: { width: number; height: number }): { width: number; height: number } {
  const w = Number.isFinite(size.width) ? size.width : UI_SIZE.default.width;
  const h = Number.isFinite(size.height) ? size.height : UI_SIZE.default.height;
  return {
    width: clamp(w, UI_SIZE.min.width, UI_SIZE.max.width),
    height: clamp(h, UI_SIZE.min.height, UI_SIZE.max.height),
  };
}

export async function resizeUi(size: { width: number; height: number }): Promise<{ width: number; height: number }> {
  const next = clampSize(size);
  figma.ui.resize(next.width, next.height);
  return next;
}
