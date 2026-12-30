// The frame of every screen: scrolling content, and a bar with the actions that stays in view.
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { SCREEN_TITLE } from '../../lib/screenTitle';
import { Text, textVariants } from '../atoms';

export interface ScreenProps {
  footer?: ReactNode;
  /** The onboarding screens have a look of their own (styles/vantage.css). */
  onboarding?: boolean;
  children: ReactNode;
}

/** Grows with the window up to a readable width, then the margins grow. */
const GUTTER = 'px-[max(1.5rem,calc((100%-85rem)/2))] max-sm:px-4';

export function Screen({ footer, onboarding = false, children }: ScreenProps): JSX.Element {
  const screen = (
    <>
      <main className={cn('flex-1 min-h-0 overflow-y-auto bg-canvas py-6 flex flex-col gap-6 max-sm:py-4 max-sm:gap-4', GUTTER)}>{children}</main>
      {footer}
    </>
  );
  return onboarding ? <div data-theme="vantage">{screen}</div> : screen;
}

/** The h1 of a screen. It takes the focus when the screen opens. */
export function ScreenTitle({ children }: { children: ReactNode }): JSX.Element {
  return <h1 {...SCREEN_TITLE} className={cn(textVariants({ variant: 'heading' }), 'outline-none')}>{children}</h1>;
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
        <ScreenTitle>{title}</ScreenTitle>
        {subtitle && <Text as="p" tone="subtle" className="max-w-[72ch]">{subtitle}</Text>}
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
    <footer className={cn('shrink-0 flex items-center gap-2 py-3 bg-surface border-t border-default max-sm:flex-col max-sm:items-stretch', GUTTER)}>
      <Text tone="subtle" className="flex-1 min-w-0">{message}</Text>
      {children && <div className="flex gap-2 max-sm:*:flex-1">{children}</div>}
    </footer>
  );
}
