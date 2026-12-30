import { cva } from 'class-variance-authority';
import type { VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

/** blue: a reading, green: matches the code, amber and red: needs a look, purple: made by the person. */
export const badgeVariants = cva('inline-flex items-center gap-1 px-2 py-0.5 rounded-pill text-caption font-medium whitespace-nowrap', {
  variants: {
    tone: {
      neutral: 'bg-subtle text-default',
      blue: 'bg-brand-subtle text-info',
      green: 'bg-success-subtle text-success-strong',
      amber: 'bg-warning-subtle text-warning',
      red: 'bg-danger-subtle text-danger',
      purple: 'bg-accent text-on-brand',
    },
    mono: { true: 'font-mono', false: '' },
  },
  defaultVariants: { tone: 'neutral', mono: false },
});

export type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>['tone']>;

export interface BadgeProps extends VariantProps<typeof badgeVariants> {
  children: ReactNode;
  className?: string;
  title?: string;
}

export function Badge({ tone, mono, className, children, title }: BadgeProps) {
  return <span title={title} className={cn(badgeVariants({ tone, mono }), className)}>{children}</span>;
}
