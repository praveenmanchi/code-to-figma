import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/cn';
import { useDialogFocus } from '../../hooks/useDialogFocus';
import { LineIcon, Text } from '../atoms';

export interface DialogProps {
  title: string;
  description?: string;
  footer?: ReactNode;
  onClose: () => void;
  /** Room for a page-like preview. */
  wide?: boolean;
  children: ReactNode;
}

/** Modal dialog: focus stays inside, Escape closes it, and focus goes back to where it was. */
export function Dialog({ title, description, footer, onClose, wide = false, children }: DialogProps): JSX.Element {
  const id = useId();
  const { containerRef, initialFocusRef } = useDialogFocus<HTMLDivElement, HTMLButtonElement>(onClose);
  const bodyRef = useRef<HTMLDivElement>(null);
  // Another page in the same dialog: it starts at the top, and the button that led to it is gone, and with it the focus.
  useEffect(() => {
    initialFocusRef.current?.focus();
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [title, initialFocusRef]);
  return createPortal(
    <div className="fixed inset-0 z-10 flex items-center justify-center p-4 bg-scrim">
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={cn('w-full max-h-full flex flex-col overflow-hidden rounded-dialog border border-default bg-surface shadow-lg', wide ? 'max-w-[920px]' : 'max-w-[640px]')}
      >
        <div className="flex items-start gap-3 p-4 border-b border-default">
          <div className="flex-1 min-w-0 flex flex-col gap-1">
            <h2 id={id} className="text-section font-semibold text-default">{title}</h2>
            {description && <Text as="p" tone="subtle">{description}</Text>}
          </div>
          <button ref={initialFocusRef} type="button" aria-label="Close" onClick={onClose} className="p-1.5 rounded-control-sm text-muted hover:bg-subtle hover:text-default">
            <LineIcon name="close" />
          </button>
        </div>
        {/* A tab stop, so that a long page can be scrolled with the keyboard. */}
        <div ref={bodyRef} role="region" aria-labelledby={id} tabIndex={0} className="flex-1 min-h-0 overflow-y-auto p-4 flex flex-col gap-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 px-4 py-3 border-t border-default max-sm:*:flex-1">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
