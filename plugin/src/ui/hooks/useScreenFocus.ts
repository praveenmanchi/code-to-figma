// The button that opens a screen goes away with the old one, and the keyboard focus with it. Then the new title gets the focus.
import { useEffect, useRef } from 'react';
import type { MutableRefObject } from 'react';
import { focusScreenTitle } from '../lib/screenTitle';

/** The button that was pressed last, null for a press elsewhere, undefined before the first press. */
function useLastPressed(): MutableRefObject<Element | null | undefined> {
  const pressed = useRef<Element | null>();
  useEffect(() => {
    const remember = (e: MouseEvent): void => { pressed.current = e.target instanceof Element ? e.target.closest('button') : null; };
    document.addEventListener('click', remember, true);
    return () => document.removeEventListener('click', remember, true);
  }, []);
  return pressed;
}

/** Moves the focus to the title when `screen` changes, but not while the plugin loads by itself, and not away from something the user went to meanwhile. */
export function useScreenFocus(screen: string): void {
  const pressed = useLastPressed();
  const last = useRef(screen);
  /** The user is somewhere else, e.g. on the Figma canvas: the focus is not pulled out of there. */
  const away = useRef(false);
  const waiting = useRef(false);

  useEffect(() => {
    const leave = (): void => { away.current = true; };
    const back = (): void => {
      away.current = false;
      if (waiting.current && document.activeElement === document.body) focusScreenTitle();
      waiting.current = false;
    };
    window.addEventListener('blur', leave);
    window.addEventListener('focus', back);
    return () => {
      window.removeEventListener('blur', leave);
      window.removeEventListener('focus', back);
    };
  }, []);

  useEffect(() => {
    if (last.current === screen) return;
    last.current = screen;
    const active = document.activeElement;
    const free = active === null || active === document.body || active === pressed.current;
    if (pressed.current === undefined || !free || document.querySelector('[aria-modal="true"]')) return;
    if (away.current) waiting.current = true;
    else focusScreenTitle();
  }, [screen, pressed]);
}
