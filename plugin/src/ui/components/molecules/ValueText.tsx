import { cn } from '../../lib/cn';
import { Swatch, Text } from '../atoms';
import { EndText } from './EndText';

export interface ValueTextProps {
  text: string;
  swatch?: string;
  tone?: 'default' | 'muted' | 'warning';
  /** Smaller and closer together in a medium window, where columns are narrow. */
  compact?: boolean;
  className?: string;
}

/** A value or variable name in code font, with its colour in front. A grouped name keeps its last segment in view. */
export function ValueText({ text, swatch, tone = 'default', compact = false, className }: ValueTextProps): JSX.Element {
  const size = compact ? 'sm:max-lg:text-caption sm:max-lg:tracking-tight' : undefined;
  return (
    <span className={cn('inline-flex items-center gap-2 min-w-0 max-w-full', compact && 'max-sm:gap-1.5 sm:max-lg:gap-1', className)}>
      {swatch && <Swatch color={swatch} className={compact ? 'sm:max-lg:w-3.5 sm:max-lg:h-3.5' : undefined} />}
      {text.includes('/')
        ? <Text variant="code" tone={tone} className={cn('min-w-0', size)}><EndText text={text} /></Text>
        : <Text variant="code" tone={tone} truncate title={text} className={size}>{text}</Text>}
    </span>
  );
}
