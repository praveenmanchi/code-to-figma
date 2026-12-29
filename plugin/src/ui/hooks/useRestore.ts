// Goes on where the last run stopped: reads the kept copies of the code, then opens the component that was open.
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../state/AppContext';
import { libraryLoaded } from '../state/reducer';
import type { StepId } from '../state/reducer';
import type { VariablesApi } from '../workflow/variables/types';
import type { ScanApi } from './useScan';

type Phase = 'waiting' | 'scanning' | 'scanned' | 'done';

/** True until the last setup is back. */
export function useRestore(scan: ScanApi, variables: VariablesApi, go: (step: StepId) => void): boolean {
  const { state } = useApp();
  const [phase, setPhase] = useState<Phase>('waiting');
  const started = useRef(false);
  /** The Scan screen was shown. A short scan can be done before that. */
  const arrived = useRef(false);
  const { restored } = state;
  const library = state.connection === 'library';
  const loaded = libraryLoaded(state);
  const failedToRead = library && state.localError !== undefined;

  useEffect(() => {
    if (!state.hydrated || started.current) return;
    started.current = true;
    if (restored) variables.restore(restored.edits);
    const connected = library || state.libraries.length > 0;
    if (!connected || !state.sources.some((s) => s.saved)) {
      setPhase('done');
      return;
    }
    setPhase('scanning');
    go(2);
    // A folder that could not be read is explained on the Scan screen.
    void scan.scanAll().then((ok) => setPhase(ok ? 'scanned' : 'done'));
  }, [state.hydrated]);

  useEffect(() => {
    // Without the Figma file there is nothing to compare the component with yet.
    if (phase !== 'waiting' && state.step === 2) arrived.current = true;
    if (phase !== 'scanned' || !arrived.current) return;
    if (!loaded && !failedToRead) {
      // Something was changed meanwhile: that has to be saved, so this is over.
      if (state.touched) setPhase('done');
      return;
    }
    setPhase('done');
    // Whoever went elsewhere stays there.
    if (state.step !== 2) return;
    const open = state.mappings.find((m) => m.id === restored?.openId);
    if (failedToRead) go(1); // it says why
    else if (open) {
      variables.open(open.id);
      go(4);
    } else go(3);
  }, [phase, loaded, failedToRead, state.touched, state.step]);

  return phase !== 'done';
}
