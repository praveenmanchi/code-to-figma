import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Surface, Text } from '../atoms';

export interface CardProps {
  /** Accessible name of the section. */
  label?: string;
  className?: string;
  children: ReactNode;
}

/** White card whose rows are separated by lines. */
export function Card({ label, className, children }: CardProps): JSX.Element {
  return (
    <Surface padding="none" aria-label={label} className={cn('overflow-hidden', className)}>
      {children}
    </Surface>
  );
}

export interface CardHeaderProps {
  title: string;
  /** Next to the title, e.g. a badge. */
  badge?: ReactNode;
  action?: ReactNode;
}

export function CardHeader({ title, badge, action }: CardHeaderProps): JSX.Element {
  return (
    <div className="flex items-center gap-2 min-h-11 px-4 py-2 bg-header border-b border-default">
      <Text as="h2" weight="medium">{title}</Text>
      {badge}
      {action && <span className="ml-auto">{action}</span>}
    </div>
  );
}

export interface CardNoteProps {
  children: ReactNode;
  action?: ReactNode;
}

/** Last row: a hint and what to do about it. */
export function CardNote({ children, action }: CardNoteProps): JSX.Element {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <Text tone="subtle" className="flex-1 min-w-60">{children}</Text>
      {action}
    </div>
  );
}
