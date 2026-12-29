import { cn } from '../../lib/cn';
import { LINE_ICONS } from './lineIcons';
import type { LineIconName } from './lineIcons';

export interface LineIconProps {
  name: LineIconName;
  size?: 12 | 16 | 20 | 24;
  className?: string;
}

/** Decorative line icon in the text colour. The control it sits in carries the name. */
export function LineIcon({ name, size = 16, className }: LineIconProps): JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" className={cn('shrink-0', className)}>
      <path d={LINE_ICONS[name]} fill="currentColor" />
    </svg>
  );
}
