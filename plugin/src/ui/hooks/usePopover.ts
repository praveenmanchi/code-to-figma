// Placement and closing of panels drawn on <body> next to their trigger.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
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
