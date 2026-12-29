// Figma was read again: another connection, token or file, or the open file (screen 2, e.g. after a new extension).
// Whatever was cached from the old read is dropped.
import { useEffect, useRef } from 'react';
import type { FigmaData } from '../services/figmaData';
import type { AppState } from '../state/reducer';

/** Call it after the hooks that load Figma data: a job started in the same pass still reads the old catalog. */
export function useReread(state: Pick<AppState, 'local' | 'localReads'>, figmaData: FigmaData, forget: () => void): void {
  const { local, localReads } = state;
  const source = useRef({ figmaData, local, localReads });
  useEffect(() => {
    const before = source.current;
    source.current = { figmaData, local, localReads };
    // The first read of the open file says nothing new about what was read from the same file before.
    const readBefore = before.local !== undefined || before.localReads > 0;
    if (before.figmaData === figmaData && !(readBefore && before.localReads !== localReads)) return;
    forget();
  }, [figmaData, local, localReads, forget]);
}
