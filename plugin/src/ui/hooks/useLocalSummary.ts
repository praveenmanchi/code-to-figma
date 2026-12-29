// Library mode: reads the open file as soon as the saved settings are known, so screen 1 can offer Figma masters.
import { useEffect } from 'react';
import { loadLocalSummary } from '../services/localSummary';
import { useApp } from '../state/AppContext';

export function useLocalSummary(): void {
  const { state, dispatch, bridge } = useApp();
  const wanted = state.hydrated && state.connection === 'library' && !state.local && !state.localError;
  useEffect(() => {
    if (wanted) void loadLocalSummary(bridge, dispatch);
  }, [wanted, bridge, dispatch]);
}
