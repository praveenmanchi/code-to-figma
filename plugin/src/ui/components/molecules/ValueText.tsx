import { cn } from '../../lib/cn';
import { Swatch, Text } from '../atoms';

export interface ValueTextProps {
  text: string;
  swatch?: string;
  tone?: 'default' | 'muted' | 'warning';
  /** Smaller text in a medium window, where columns are narrow. */
  compact?: boolean;
  className?: string;
}

/** A value or variable name in code font, with its colour in front. */
export function ValueText({ text, swatch, tone = 'default', compact = false, className }: ValueTextProps): JSX.Element {
  return (
    <span className={cn('inline-flex items-center gap-2 min-w-0', compact && 'max-lg:gap-1.5', className)}>
      {swatch && <Swatch color={swatch} />}
      <Text variant="code" tone={tone} truncate title={text} className={compact ? 'sm:max-lg:text-caption' : undefined}>{text}</Text>
    </span>
  );
}
