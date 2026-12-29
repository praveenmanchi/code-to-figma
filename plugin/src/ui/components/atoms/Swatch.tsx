import { cn } from '../../lib/cn';

export interface SwatchProps {
  /** CSS colour from the user's code or library, so it is the one style that cannot be a token. */
  color: string;
  className?: string;
}

export function Swatch({ color, className }: SwatchProps): JSX.Element {
  return <span aria-hidden="true" style={{ backgroundColor: color }} className={cn('inline-block w-4 h-4 shrink-0 rounded-checkbox border border-default', className)} />;
}
