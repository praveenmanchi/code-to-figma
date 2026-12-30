// Modal dialog focus handling: focus an initial element on open, trap Tab inside, close on Escape,
// and give focus back to whatever had it (the trigger) when the dialog unmounts. If that is gone, the title of the screen gets it.
import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import { focusScreenTitle } from '../lib/screenTitle';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Element Tab should move to from `active`, wrapping at either end; null when focus can stay where it is. */
export function wrapTarget(items: readonly HTMLElement[], active: Element | null, backwards: boolean): HTMLElement | null {
  if (items.length === 0) return null;
  const first = items[0];
  const last = items[items.length - 1];
  const index = active ? items.indexOf(active as HTMLElement) : -1;
  if (index === -1) return backwards ? last : first;
  if (backwards && index === 0) return last;
  if (!backwards && index === items.length - 1) return first;
  return null;
}

export interface DialogFocus<C extends HTMLElement, I extends HTMLElement> {
  containerRef: RefObject<C>;
  initialFocusRef: RefObject<I>;
}

export function useDialogFocus<C extends HTMLElement, I extends HTMLElement>(onClose: () => void): DialogFocus<C, I> {
  const containerRef = useRef<C>(null);
  const initialFocusRef = useRef<I>(null);

  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    initialFocusRef.current?.focus();
    return () => {
      if (trigger?.isConnected && trigger !== document.body && !trigger.matches(':disabled')) trigger.focus();
      else focusScreenTitle();
    };
  }, []);

  // On the document: a click on plain text, or a button that is switched off while it works, leaves the focus outside.
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.defaultPrevented || !containerRef.current) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = Array.from(containerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      const target = wrapTarget(items, document.activeElement, e.shiftKey);
      if (!target) return;
      e.preventDefault();
      target.focus();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return { containerRef, initialFocusRef };
}
