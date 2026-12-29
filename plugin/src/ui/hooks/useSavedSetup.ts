// Keeps the code folders and the setup of this Figma file saved while the plugin is used (state/setupSaver.ts).
import { useEffect, useRef } from 'react';
import { useApp } from '../state/AppContext';
import type { CodeSource, SavedEdits } from '../state/model';
import { setupOf } from '../state/savedSetup';
import { createSetupSaver } from '../state/setupSaver';
import type { SetupSaver } from '../state/setupSaver';

export interface SavedSetupInput {
  /** While the last setup is being put back. */
  readonly restoring: boolean;
  readonly edits: SavedEdits;
  /** Component shown on the Variables screen. */
  readonly openId?: string;
}

export function useSavedSetup({ restoring, edits, openId }: SavedSetupInput): void {
  const { state, dispatch, bridge } = useApp();
  const saver = useRef<SetupSaver>();
  const { hydrated, setupUnreadable, settingsOpen, settingsCancelled, sources, mappings, modeCollectionId, sourceModes, knownComponents, connection, libraries, variablesFileKey } = state;
  /** Folders shown while Settings are open, and how often Settings had been cancelled then. */
  const shown = useRef<{ readonly found: readonly CodeSource[]; readonly cancelled: number }>();
  const setUp = useRef(false);
  setUp.current ||= state.restored !== undefined || state.touched === true || openId !== undefined || Object.keys(edits).length > 0;
  const isSetUp = setUp.current;
  useEffect(() => {
    if (!hydrated || setupUnreadable) return;
    // Before anything can change: these are the folders that were read.
    saver.current ??= createSetupSaver(bridge, sources, (error) => dispatch({ type: 'storage-error', error }));
    // Cancel undoes what is done in Settings.
    if (settingsOpen) {
      const before = shown.current?.found ?? [];
      shown.current = { found: [...before, ...sources.filter((s) => s.saved && !before.some((b) => b.id === s.id))], cancelled: settingsCancelled };
    }
    if (restoring || settingsOpen) return;
    const found = shown.current?.cancelled === settingsCancelled ? shown.current.found : [];
    shown.current = undefined;
    saver.current.save({ sources, found, ...(isSetUp ? { setup: setupOf(state, edits, openId) } : {}) });
  }, [hydrated, setupUnreadable, restoring, settingsOpen, isSetUp, sources, mappings, modeCollectionId, sourceModes, knownComponents, connection, libraries, variablesFileKey, edits, openId, bridge, dispatch]);
}
