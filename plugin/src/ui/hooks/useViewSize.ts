// Which of the three designed layouts fits the plugin window.
import { useSyncExternalStore } from 'react';

/** S below 640 px, M below 1024 px, else L: the same limits as the sm: and lg: classes. */
export type ViewSize = 'S' | 'M' | 'L';

export function viewSizeOf(width: number): ViewSize {
  if (width < 640) return 'S';
  return width < 1024 ? 'M' : 'L';
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

export function useViewSize(): ViewSize {
  return useSyncExternalStore(subscribe, () => viewSizeOf(window.innerWidth));
}
