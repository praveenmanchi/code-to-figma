import { cva } from 'class-variance-authority';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from '../atoms/Icon';
import type { IconName } from '../atoms/Icon';

export type AlertVariant = 'info' | 'success' | 'warning' | 'error';

const box = cva('flex items-start gap-2.5 px-3 py-2.5 rounded-card border', {
  variants: {
    variant: {
      info: 'bg-brand-subtle border-info text-info',
      success: 'bg-success-subtle border-success text-success-strong',
      warning: 'bg-warning-subtle border-warning text-warning-strong',
      error: 'bg-danger-subtle border-danger text-danger-strong',
    },
  },
});

const accent = cva('', {
  variants: { variant: { info: 'text-info', success: 'text-success', warning: 'text-warning', error: 'text-danger' } },
});

const ICON: Record<AlertVariant, IconName> = { info: 'info', success: 'check', warning: 'warning', error: 'close' };

export interface AlertProps {
  variant?: AlertVariant;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  /** False inside a region that is read already, so that it is not said twice. */
  live?: boolean;
  className?: string;
}

export function Alert({ variant = 'info', title, children, action, live = true, className }: AlertProps): JSX.Element {
  const role = variant === 'error' ? 'alert' : 'status';
  return (
    <div role={live ? role : undefined} className={cn(box({ variant }), className)}>
      <Icon name={ICON[variant]} leading="body" className={accent({ variant })} />
      <div className="flex-1 min-w-0">
        {title && <div className={cn('text-body font-semibold', accent({ variant }))}>{title}</div>}
        {children && <div className="text-caption leading-relaxed text-subtle">{children}</div>}
      </div>
      {action}
    </div>
  );
}
