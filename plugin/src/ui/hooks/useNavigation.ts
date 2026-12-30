// Which screen is open, and the ways from one to the next.
import { useCallback, useRef, useState } from 'react';
import { useApp } from '../state/AppContext';
import { findSources } from '../state/persistence';
import { configuredSources, libraryLoaded, settingsOf } from '../state/reducer';
import type { AppState, Settings, StepId } from '../state/reducer';
import type { VariablesApi } from '../workflow/types';

/** Where to go from Start and Settings: scan new folders first, otherwise back to where the user was. `left` is the step they left for Start. */
export function stepAfterSettings(state: AppState, left: StepId = 3): StepId {
  const sources = configuredSources(state);
  if (sources.length === 0 || !libraryLoaded(state)) return 1;
  if (sources.some((s) => s.state.status !== 'ready')) return 2;
  return state.step <= 2 ? left : state.step;
}

export const isScanning = (state: AppState): boolean => state.sources.some((s) => s.state.status === 'scanning');

export interface SettingsNavigation {
  readonly settingsOpen: boolean;
  readonly openSettings: () => void;
  readonly cancelSettings: () => void;
  readonly saveSettings: () => void;
}

/** `next`: the step that follows once the settings are saved. */
function useSettingsNavigation(go: (step: StepId) => void, next: () => StepId): SettingsNavigation {
  const { state, dispatch, bridge } = useApp();
  /** Present while Settings is open: what Cancel goes back to. */
  const [before, setBefore] = useState<Settings>();
  // Cancel must not put back a half-done scan, so during one its progress is shown instead.
  // Saved settings that arrive while Settings are open would be lost on Cancel, so they are awaited.
  const openSettings = (): void => {
    if (!state.hydrated || before) return;
    if (isScanning(state)) {
      go(2);
      return;
    }
    setBefore(settingsOf(state));
    dispatch({ type: 'settings-open' });
    if (!state.setupUnreadable) void findSources(bridge).then((sources) => dispatch({ type: 'sources-found', sources }));
  };
  const cancelSettings = (): void => {
    if (before) dispatch({ type: 'settings-restore', settings: before });
    setBefore(undefined);
  };
  const saveSettings = (): void => {
    dispatch({ type: 'settings-save' });
    setBefore(undefined);
    go(next());
  };
  return { settingsOpen: before !== undefined, openSettings, cancelSettings, saveSettings };
}

export interface Navigation extends SettingsNavigation {
  readonly go: (step: StepId) => void;
  readonly goHome: () => void;
  /** From Start to where the user was, or to what is missing. */
  readonly goOn: () => void;
  readonly openComponent: (id: string) => void;
  /** Goes on with another variant of the open component. */
  readonly openVariant: (id: string) => void;
  /** The report is shown in place of the result of the update. */
  readonly reportOpen: boolean;
  readonly setReportOpen: (open: boolean) => void;
}

export function useNavigation(variables: VariablesApi): Navigation {
  const { state, dispatch } = useApp();
  const [reportOpen, setReportOpen] = useState(false);
  const go = useCallback((step: StepId) => {
    setReportOpen(false);
    dispatch({ type: 'go', step });
  }, [dispatch]);
  /** The step that was open when the user went to Start. */
  const left = useRef<StepId>();
  const next = (): StepId => stepAfterSettings(state, left.current !== undefined && (left.current === 3 || variables.mapping) ? left.current : undefined);
  const settings = useSettingsNavigation(go, next);
  const goHome = (): void => {
    if (settings.settingsOpen) return;
    if (state.step > 1) left.current = state.step > 2 ? state.step : undefined;
    go(1);
  };
  return {
    ...settings, go, goHome, reportOpen, setReportOpen,
    goOn: () => go(next()),
    openComponent: (id) => { variables.open(id); go(4); },
    openVariant: (id) => { variables.setVariant(id); go(4); },
  };
}
