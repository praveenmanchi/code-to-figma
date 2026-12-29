// The frame of every screen: scrolling content, and a bar with the actions that stays in view.
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Text } from '../atoms';

export interface ScreenProps {
  footer?: ReactNode;
  children: ReactNode;
}

export function Screen({ footer, children }: ScreenProps): JSX.Element {
  return (
    <>
      <main className="flex-1 min-h-0 overflow-y-auto p-6 flex flex-col gap-6 max-sm:p-4 max-sm:gap-4">{children}</main>
      {footer}
    </>
  );
}

export interface PageTitleProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function PageTitle({ title, subtitle, action }: PageTitleProps): JSX.Element {
  return (
    <div className="flex items-start justify-between gap-4 max-sm:flex-col max-sm:gap-3">
      <div className="min-w-0 flex flex-col gap-1">
        <Text as="h1" variant="heading">{title}</Text>
        {subtitle && <Text as="p" tone="subtle">{subtitle}</Text>}
      </div>
      {action && <div className="shrink-0 flex gap-2 max-sm:w-full">{action}</div>}
    </div>
  );
}

export interface FooterBarProps {
  message: ReactNode;
  children?: ReactNode;
}

/** Below 640 px the buttons share the full width under the message. */
export function FooterBar({ message, children }: FooterBarProps): JSX.Element {
  return (
    <footer className="shrink-0 flex items-center gap-2 px-6 py-3 bg-surface border-t border-default max-sm:flex-col max-sm:items-stretch max-sm:px-4">
      <Text tone="subtle" className="flex-1 min-w-0">{message}</Text>
      {children && <div className={cn('flex gap-2 max-sm:*:flex-1')}>{children}</div>}
    </footer>
  );
}
