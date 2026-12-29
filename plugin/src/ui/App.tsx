// Root: header, the current screen, and Settings, Help and Update on top of it.
import { useCallback, useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import type { Bridge } from './bridge';
import { Header, HelpDialog, ResizeHandle } from './components';
import type { FlowStep } from './components';
import type { DiagnosticResult, Platform } from '../shared/types';
import { useScan } from './hooks/useScan';
import { useRestore } from './hooks/useRestore';
import { useSavedSetup } from './hooks/useSavedSetup';
import { runUiChecks } from './lib/envChecks';
import { ComponentsScreen } from './screens/ComponentsScreen';
import { ReportDialog } from './screens/ReportDialog';
import { ReportScreen } from './screens/ReportScreen';
import { ScanScreen } from './screens/ScanScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { StartScreen } from './screens/StartScreen';
import { UpdateDialog } from './screens/UpdateDialog';
import { UpdatedScreen } from './screens/UpdatedScreen';
import { VariablesScreen } from './screens/VariablesScreen';
import { FigmaPicturesProvider } from './render/figmaPictures';
import { PicturesProvider } from './render/pictures';
import { AppProvider, useApp } from './state/AppContext';
import { findSources } from './state/persistence';
import { configuredSources, libraryLoaded, settingsOf } from './state/reducer';
import type { AppState, StepId } from './state/reducer';
import type { Settings } from './state/reducer';
import { useWorkflow } from './workflow/useWorkflow';

/** Sample code for trying the plugin without folders (development only). */
export interface SampleSource {
  readonly platform: Platform;
  readonly label?: string;
  readonly files: readonly File[];
}

export interface AppProps {
  bridge: Bridge;
  initial?: AppState;
  samples?: () => readonly SampleSource[];
  /** Runs web components for the preview; without it they are drawn. */
  runCode?: ComponentProps<typeof PicturesProvider>['run'];
}

const FLOW: Record<StepId, FlowStep | undefined> = { 1: undefined, 2: 1, 3: 1, 4: 2, 5: 3 };
const STEP_OF: Record<FlowStep, StepId> = { 1: 3, 2: 4, 3: 5 };

/** Where to go after Settings: scan new folders first, otherwise back to where the user was. */
export function stepAfterSettings(state: AppState): StepId {
  const sources = configuredSources(state);
  if (sources.length === 0 || !libraryLoaded(state)) return 1;
  if (state.step <= 2 || sources.some((s) => s.state.status !== 'ready')) return 2;
  return state.step;
}

/** Date of the oldest copy the plugin works with; undefined when every folder was chosen in this run. */
function oldestCopy(state: AppState): string | undefined {
  return state.sources.flatMap((s) => (s.saved?.savedAt && s.state.status === 'ready' ? [s.saved.savedAt] : [])).sort()[0];
}

const mainFailure = (e: unknown): DiagnosticResult[] => [{ id: 'main', label: 'Main thread', status: 'fail', detail: e instanceof Error ? e.message : 'No response' }];

function HelpPanel({ onClose }: { onClose: () => void }) {
  const { state, bridge } = useApp();
  const [results, setResults] = useState<readonly DiagnosticResult[]>([]);
  const [running, setRunning] = useState(false);
  const run = async (): Promise<void> => {
    setRunning(true);
    const [ui, main] = await Promise.all([runUiChecks(state.token), bridge.request('diagnostics:run', { includeExtendProbe: false }, 60_000).catch(mainFailure)]);
    setResults([...ui, ...main]);
    setRunning(false);
  };
  return <HelpDialog results={results} running={running} onRun={() => void run()} onClose={onClose} />;
}

function Screens({ samples }: Pick<AppProps, 'samples'>) {
  const { state, dispatch, bridge } = useApp();
  const { builder, variables, figmaPictures, report: reportApi } = useWorkflow();
  const scan = useScan();
  /** Present while Settings is open: what Cancel goes back to. */
  const [before, setBefore] = useState<Settings>();
  const [overlay, setOverlay] = useState<'help' | 'update' | 'report' | 'report-all'>();
  const [report, setReport] = useState(false);
  const go = useCallback((step: StepId) => {
    setReport(false);
    dispatch({ type: 'go', step });
  }, [dispatch]);
  const scanning = state.sources.some((s) => s.state.status === 'scanning');
  // Cancel must not put back a half-done scan, so during one its progress is shown instead.
  // Saved settings that arrive while Settings are open would be lost on Cancel, so they are awaited.
  const openSettings = (): void => {
    if (!state.hydrated || before) return;
    if (scanning) {
      go(2);
      return;
    }
    setBefore(settingsOf(state));
    dispatch({ type: 'settings-open' });
    if (!state.setupUnreadable) void findSources(bridge).then((sources) => dispatch({ type: 'sources-found', sources }));
  };
  const step = useRef(state.step);
  step.current = state.step;

  const scanAndList = async (): Promise<void> => {
    const from = step.current;
    const ok = await scan.scanAll();
    // A failed folder is explained on the Scan screen. Whoever went elsewhere in the meantime stays there.
    if (step.current === from) go(ok ? 3 : 2);
  };
  const restoring = useRestore(scan, variables, go);
  useSavedSetup({ restoring, edits: variables.allEdits, openId: state.step === 4 ? variables.mapping?.mapping.id : undefined });
  const useSamples = (): void => {
    openSettings();
    if (scanning) return;
    samples?.().forEach((s) => scan.pick(s.label ? scan.addSource(s.platform, s.label) : s.platform, s.files));
  };

  const openMapping = variables.mapping?.mapping;
  const openComponent = openMapping && { id: openMapping.id, name: openMapping.name };

  const screen = (): JSX.Element => {
    if (before) {
      return (
        <SettingsScreen
          api={builder}
          onCancel={() => { dispatch({ type: 'settings-restore', settings: before }); setBefore(undefined); }}
          onSave={() => { dispatch({ type: 'settings-save' }); setBefore(undefined); go(stepAfterSettings(state)); }}
        />
      );
    }
    switch (state.step) {
      case 1: return <StartScreen state={state} onSettings={openSettings} onContinue={() => go(stepAfterSettings(state))} onSample={samples ? useSamples : undefined} />;
      case 2: return <ScanScreen state={state} api={builder} restoring={restoring} onScan={() => void scanAndList()} onContinue={() => go(3)} onEdit={openSettings} />;
      case 3: return <ComponentsScreen api={builder} scanning={scanning} savedAt={oldestCopy(state)} storageError={state.storageError} onSettings={openSettings} onReport={() => setOverlay('report-all')} onOpen={(id) => { variables.open(id); go(4); }} onScan={() => void scanAndList()} />;
      case 4: return <VariablesScreen api={variables} builder={builder} onBack={() => go(3)} onSettings={openSettings} onUpdate={() => setOverlay('update')} onReport={() => setOverlay('report')} />;
      default:
        if (!variables.updated) return <VariablesScreen api={variables} builder={builder} onBack={() => go(3)} onSettings={openSettings} onUpdate={() => setOverlay('update')} onReport={() => setOverlay('report')} />;
        if (report) return <ReportScreen summary={variables.updated} onBack={() => setReport(false)} />;
        return <UpdatedScreen summary={variables.updated} onReport={() => setReport(true)} onAnother={() => go(3)} />;
    }
  };

  return (
    <div className="h-screen flex flex-col bg-canvas text-default text-body">
      <Header
        current={before ? undefined : FLOW[state.step]} onStep={(s) => go(STEP_OF[s])} onHome={() => { if (!before) go(1); }} onSettings={openSettings} onHelp={() => setOverlay('help')}
        settingsBlocked={scanning ? 'Wait until the scan is done' : state.hydrated ? undefined : 'Your settings are being read'}
      />
      <FigmaPicturesProvider pictures={figmaPictures}>{screen()}</FigmaPicturesProvider>
      {overlay === 'help' && <HelpPanel onClose={() => setOverlay(undefined)} />}
      {overlay === 'update' && <UpdateDialog api={variables} onClose={() => setOverlay(undefined)} onDone={() => { setOverlay(undefined); go(5); }} />}
      {(overlay === 'report' || overlay === 'report-all') && <ReportDialog api={reportApi} component={overlay === 'report' ? openComponent : undefined} total={builder.mappings.length} onClose={() => setOverlay(undefined)} />}
      {window.parent !== window && <ResizeHandle onResize={(width, height) => { bridge.request('ui:resize', { width, height }).catch(() => undefined); }} />}
    </div>
  );
}

export function App({ bridge, initial, samples, runCode }: AppProps): JSX.Element {
  return (
    <AppProvider bridge={bridge} initial={initial}>
      <PicturesProvider run={runCode}><Screens samples={samples} /></PicturesProvider>
    </AppProvider>
  );
}
