// Tracks which async jobs are running, by key (e.g. a library file key), so rows can show a spinner.
import { useCallback, useState } from 'react';

export interface BusyTracker {
  busyKeys: ReadonlySet<string>;
  /** Marks `key` busy while `work` runs; resolves or rejects with the work's own outcome. */
  track<T>(key: string, work: () => Promise<T>): Promise<T>;
}

export function useBusy(): BusyTracker {
  const [busyKeys, setBusyKeys] = useState<ReadonlySet<string>>(new Set());
  const track = useCallback(async <T,>(key: string, work: () => Promise<T>): Promise<T> => {
    setBusyKeys((b) => new Set([...b, key]));
    try {
      return await work();
    } finally {
      setBusyKeys((b) => new Set([...b].filter((k) => k !== key)));
    }
  }, []);
  return { busyKeys, track };
}
