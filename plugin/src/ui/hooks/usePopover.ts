// Placement and closing of panels drawn on <body> next to their trigger.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { wrapTarget } from './useDialogFocus';
import { popoverPlace } from '../components/organisms/pickerModel';
import type { PopoverPlace, PopoverSize } from '../components/organisms/pickerModel';

export function useAnchoredPlace(anchor: RefObject<HTMLElement>, size?: PopoverSize): PopoverPlace | undefined {
  const [place, setPlace] = useState<PopoverPlace>();
  useLayoutEffect(() => {
    const update = (): void => {
      if (anchor.current) setPlace(popoverPlace(anchor.current.getBoundingClientRect(), { width: window.innerWidth, height: window.innerHeight }, size));
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [anchor, size]);
  return place;
}

export function useOutsideClick(panel: RefObject<HTMLElement>, anchor: RefObject<HTMLElement>, onOutside: () => void): void {
  const latest = useRef(onOutside);
  latest.current = onOutside;
  useEffect(() => {
    const onDown = (e: MouseEvent): void => {
      const target = e.target as Node;
      if (!panel.current?.contains(target) && !anchor.current?.contains(target)) latest.current();
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [panel, anchor]);
}

/** Listens on the document before anything else does, so it works wherever the focus is and nothing behind it reacts too. */
function useCapturedKey(key: string, onKey: (e: KeyboardEvent) => void): void {
  const latest = useRef(onKey);
  latest.current = onKey;
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => { if (e.key === key && !e.isComposing) latest.current(e); };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [key]);
}

export function useEscape(onEscape: () => void): void {
  useCapturedKey('Escape', (e) => {
    e.preventDefault();
    e.stopPropagation();
    onEscape();
  });
}

/** Tab goes round inside the panel, also when the focus had left it. */
export function useKeepFocus(panel: RefObject<HTMLElement>): void {
  useCapturedKey('Tab', (e) => {
    const all = Array.from(panel.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled])') ?? []);
    const target = wrapTarget(all.filter((el) => el.tabIndex >= 0), document.activeElement, e.shiftKey);
    if (!target) return;
    e.preventDefault();
    target.focus();
  });
}
