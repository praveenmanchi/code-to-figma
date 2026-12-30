// Moves the keyboard focus when the button that was pressed goes away.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

export interface FocusTargets<E extends HTMLElement> {
  /** Goes on the element that holds the targets. */
  root: RefObject<E>;
  /** Focuses the first element with this data-focus-target, once the change that comes with it is on screen. */
  focusOn: (...targets: readonly string[]) => void;
}

export function useFocusTarget<E extends HTMLElement>(): FocusTargets<E> {
  const root = useRef<E>(null);
  const [targets, setTargets] = useState<readonly string[]>([]);
  useEffect(() => {
    const found = targets.flatMap((t) => [...(root.current?.querySelectorAll<HTMLElement>('[data-focus-target]') ?? [])].filter((e) => e.dataset.focusTarget === t));
    found[0]?.focus();
  }, [targets]);
  const focusOn = useCallback((...next: readonly string[]) => setTargets(next), []);
  return { root, focusOn };
}
