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
  /** For dialogs that start work: the work that runs and why the dialog stays open, '' when nothing runs. It is read aloud. */
  busy?: string;
  /** Room for a page-like preview. */
  wide?: boolean;
  children: ReactNode;
}

const stay = (): void => undefined;

/** Modal dialog: focus stays inside, Escape closes it, and focus goes back to where it was. It cannot be closed while it is busy. */
export function Dialog({ title, description, footer, onClose, busy, wide = false, children }: DialogProps): JSX.Element {
  const id = useId();
  const { containerRef, initialFocusRef } = useDialogFocus<HTMLDivElement, HTMLButtonElement>(busy ? stay : onClose);
  const bodyRef = useRef<HTMLDivElement>(null);
  // Another page in the same dialog: it starts at the top, and the button that led to it is gone, and with it the focus.
  useEffect(() => {
    initialFocusRef.current?.focus();
    if (bodyRef.current) bodyRef.current.scrollTop = 0;
  }, [title, initialFocusRef]);
  // The button that started the work is switched off, and would take the focus with it.
  useEffect(() => {
    const active = document.activeElement;
    if (busy && (!containerRef.current?.contains(active) || active?.matches(':disabled'))) bodyRef.current?.focus();
  }, [Boolean(busy), containerRef]);
  return createPortal(
    <div className="fixed inset-0 z-10 flex items-center justify-center p-4 bg-scrim">
      <div
        ref={containerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={cn('w-full max-h-full flex flex-col overflow-hidden rounded-dialog border border-default bg-surface', wide ? 'max-w-[920px]' : 'max-w-[640px]')}
      >
        <div className="flex items-start gap-3 p-4 border-b border-default">
          <div className="flex-1 min-w-0 flex flex-col gap-1">
            <h2 id={id} className="text-section font-semibold tracking-tight text-default">{title}</h2>
            {description && <Text as="p" tone="subtle">{description}</Text>}
          </div>
          <button ref={initialFocusRef} type="button" aria-label="Close" title={busy || undefined} disabled={Boolean(busy)} onClick={onClose} className="p-1.5 rounded-control-sm text-muted enabled:hover:bg-header enabled:hover:text-default disabled:opacity-55 disabled:cursor-not-allowed">
            <LineIcon name="close" />
          </button>
        </div>
        {/* A tab stop, so that a long page can be scrolled with the keyboard. */}
        <div ref={bodyRef} role="region" aria-labelledby={id} tabIndex={0} className="flex-1 min-h-0 overflow-y-auto p-4 flex flex-col gap-4 focus-visible:-outline-offset-2">{children}</div>
        {(footer || busy !== undefined) && (
          <div className="px-4 py-3 border-t border-default flex flex-col">
            {/* Always there, so that a change in it is read. */}
            {busy !== undefined && <div role="status" className="text-caption text-subtle not-empty:pb-2.5">{busy}</div>}
            <div className="flex justify-end gap-2 max-sm:*:flex-1">{footer}</div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
