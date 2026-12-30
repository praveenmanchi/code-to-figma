import { cva } from 'class-variance-authority';
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { buttonVariants, LineIcon } from '../atoms';

const button = cva('flex items-center', {
  variants: {
    look: {
      row: 'w-full min-h-11 px-4 py-2 gap-2 text-left hover:bg-header focus-visible:-outline-offset-2',
      small: buttonVariants({ variant: 'ghost', size: 'sm' }),
    },
  },
});

export interface DisclosureProps {
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  /** Id of the content that opens. */
  controls?: string;
  /** 'row': as wide as the card. 'small': a button in a card header. */
  look?: 'row' | 'small';
  className?: string;
}

/** Opens and closes what comes after it. The caret is always on the left: right is closed, down is open. */
export function Disclosure({ open, onToggle, children, controls, look = 'row', className }: DisclosureProps): JSX.Element {
  return (
    <button type="button" aria-expanded={open} aria-controls={open ? controls : undefined} onClick={onToggle} className={cn(button({ look }), className)}>
      <LineIcon name="caret-right" size={look === 'small' ? 12 : 16} className={cn('text-muted transition-transform duration-(--dur-micro)', open && 'rotate-90')} />
      {children}
    </button>
  );
}
