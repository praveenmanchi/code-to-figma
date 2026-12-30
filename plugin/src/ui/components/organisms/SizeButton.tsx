import { UI_SIZE } from '../../../shared/messages';
import { useViewSize } from '../../hooks/useViewSize';
import type { ViewSize } from '../../hooks/useViewSize';
import { LineIcon } from '../atoms';

interface WindowSize {
  readonly name: string;
  readonly width: number;
  readonly height: number;
  readonly next: ViewSize;
}

/** One window for each of the three layouts. */
const SIZES: Record<ViewSize, WindowSize> = {
  S: { name: 'compact', width: 400, height: 640, next: 'M' },
  M: { name: 'medium', width: 800, height: 700, next: 'L' },
  L: { name: 'large', ...UI_SIZE.default, next: 'S' },
};

/** Steps through the window sizes, for everyone who cannot drag the grip in the corner. */
export function SizeButton({ onSize }: { onSize: (width: number, height: number) => void }): JSX.Element {
  const { name, next } = SIZES[useViewSize()];
  const { name: nextName, width, height } = SIZES[next];
  const label = `Window size: ${name}. Make it ${nextName}`;
  return (
    <button type="button" aria-label={label} title={label} onClick={() => onSize(width, height)} className="flex items-center h-8 px-2.5 rounded-control text-subtle hover:bg-header hover:text-default">
      <LineIcon name="resize" />
    </button>
  );
}
