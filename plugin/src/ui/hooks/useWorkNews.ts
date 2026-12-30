// Tells screen readers that a scan or an update has started or ended: the screen shows it, but far from where they are.
import { useEffect, useRef } from 'react';
import { plural } from '../lib/diffFormat';
import { configuredSources } from '../state/reducer';
import type { AppState } from '../state/reducer';
import { titleIsRead } from '../lib/screenTitle';
import { useAnnounce } from './useAnnounce';

export interface WorkNews {
  readonly state: AppState;
  readonly components: number;
  /** The finished update, once its screen is open; another object for each one. */
  readonly updated?: { readonly reportPage?: string };
}

function scanResult(state: AppState, components: number): string {
  const failed = configuredSources(state).filter((s) => s.state.status === 'error').length;
  return `Scan done, ${plural(components, 'component')} found${failed > 0 ? `. ${plural(failed, 'folder')} could not be scanned` : ''}`;
}

/** The start of an update is said by its dialog, because nothing outside an open dialog is read. Call it after useScreenFocus. */
export function useWorkNews({ state, components, updated }: WorkNews): void {
  const announce = useAnnounce();
  const scanning = state.sources.some((s) => s.state.status === 'scanning');
  const before = useRef(scanning);
  const known = useRef(updated);
  useEffect(() => {
    if (before.current === scanning) return;
    before.current = scanning;
    announce(scanning ? `Scanning ${plural(configuredSources(state).length, 'folder')}` : scanResult(state, components));
  }, [scanning]);
  useEffect(() => {
    if (!updated || known.current === updated) return;
    known.current = updated;
    // The title says the same, and is read when it takes the focus.
    if (!titleIsRead()) announce(updated.reportPage ? 'Variables updated and report created' : 'Variables updated');
  }, [updated]);
}
