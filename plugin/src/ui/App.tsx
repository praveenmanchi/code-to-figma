// Root: header, the current screen, and Settings, Help and Update on top of it.
import { useRef, useState } from 'react';
import type { ComponentProps } from 'react';
import type { Bridge } from './bridge';
import { Header, HelpDialog, ResizeHandle } from './components';
import type { FlowStep } from './components';
import type { DiagnosticResult, Platform } from '../shared/types';
import { AnnounceProvider } from './hooks/useAnnounce';
import { isScanning, useNavigation } from './hooks/useNavigation';
import type { Navigation } from './hooks/useNavigation';
import { useScan } from './hooks/useScan';
import type { ScanApi } from './hooks/useScan';
import { useScreenFocus } from './hooks/useScreenFocus';
import { useWorkNews } from './hooks/useWorkNews';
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
import type { AppState, StepId } from './state/reducer';
import type { WorkflowApi } from './workflow/types';
import { useWorkflow } from './workflow/useWorkflow';

export { stepAfterSettings } from './hooks/useNavigation';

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

/** Names the screen that is open; the title of another one gets the focus. */
function screenName(state: AppState, open: { readonly settings: boolean; readonly updated: boolean; readonly report: boolean }): string {
  if (open.settings) return 'settings';
  // The button that starts a scan makes room for the progress.
  if (state.step === 2 && isScanning(state)) return 'scanning';
  if (state.step < 5) return `step ${state.step}`;
  if (!open.updated) return 'step 4';
  return open.report ? 'report' : 'updated';
}

type Overlay = 'help' | 'update' | 'report' | 'report-all';

interface CurrentScreenProps {
  workflow: WorkflowApi;
  nav: Navigation;
  restoring: boolean;
  onScan: () => void;
  onSample?: () => void;
  onOverlay: (overlay: Overlay) => void;
}

function CurrentScreen({ workflow: { builder, variables }, nav, restoring, onScan, onSample, onOverlay }: CurrentScreenProps): JSX.Element {
  const { state } = useApp();
  const { go, openSettings } = nav;
  if (nav.settingsOpen) return <SettingsScreen api={builder} onCancel={nav.cancelSettings} onSave={nav.saveSettings} />;
  switch (state.step) {
    case 1: return <StartScreen state={state} onSettings={openSettings} onContinue={nav.goOn} onSample={onSample} />;
    case 2: return <ScanScreen state={state} api={builder} restoring={restoring} onScan={onScan} onContinue={() => go(3)} onEdit={openSettings} />;
    case 3: return <ComponentsScreen api={builder} scanning={isScanning(state)} savedAt={oldestCopy(state)} storageError={state.storageError} onSettings={openSettings} onReport={() => onOverlay('report-all')} onOpen={nav.openComponent} onScan={onScan} />;
    default: {
      const { updated } = variables;
      if (state.step === 4 || !updated) return <VariablesScreen api={variables} builder={builder} onBack={() => go(3)} onSettings={openSettings} onUpdate={() => onOverlay('update')} onReport={() => onOverlay('report')} />;
      if (nav.reportOpen) return <ReportScreen summary={updated} onBack={() => nav.setReportOpen(false)} onVariant={nav.openVariant} />;
      return <UpdatedScreen summary={updated} onReport={() => nav.setReportOpen(true)} onAnother={() => go(3)} onVariant={nav.openVariant} />;
    }
  }
}

function Overlays({ open, workflow: { builder, variables, report }, onClose, onDone }: { open?: Overlay; workflow: WorkflowApi; onClose: () => void; onDone: () => void }): JSX.Element | null {
  const mapping = variables.mapping?.mapping;
  const component = mapping && { id: mapping.id, name: mapping.name };
  switch (open) {
    case undefined: return null;
    case 'help': return <HelpPanel onClose={onClose} />;
    case 'update': return <UpdateDialog api={variables} onClose={onClose} onDone={onDone} />;
    default: return <ReportDialog api={report} component={open === 'report' ? component : undefined} total={builder.mappings.length} onClose={onClose} />;
  }
}

/** Scans every folder, then shows the components. */
function useScanAndList(scan: ScanApi, go: Navigation['go']): () => Promise<void> {
  const { state } = useApp();
  const step = useRef(state.step);
  step.current = state.step;
  return async () => {
    const from = step.current;
    const ok = await scan.scanAll();
    // A failed folder is explained on the Scan screen. Whoever went elsewhere in the meantime stays there.
    if (step.current === from) go(ok ? 3 : 2);
  };
}

function Screens({ samples }: Pick<AppProps, 'samples'>) {
  const { state, bridge } = useApp();
  const workflow = useWorkflow();
  const { builder, variables } = workflow;
  const scan = useScan();
  const [overlay, setOverlay] = useState<Overlay>();
  const nav = useNavigation(variables);
  const { go, settingsOpen, openSettings } = nav;
  const scanning = isScanning(state);
  const scanAndList = useScanAndList(scan, go);
  const restoring = useRestore(scan, variables, go);
  useSavedSetup({ restoring, edits: variables.allEdits, openId: state.step === 4 ? variables.mapping?.mapping.id : undefined });
  const useSamples = (): void => {
    openSettings();
    if (scanning) return;
    samples?.().forEach((s) => scan.pick(s.label ? scan.addSource(s.platform, s.label) : s.platform, s.files));
  };

  useScreenFocus(screenName(state, { settings: settingsOpen, updated: variables.updated !== undefined, report: nav.reportOpen }));
  useWorkNews({ state, components: builder.mappings.length, updated: state.step === 5 ? variables.updated : undefined });
  const resize = (width: number, height: number): void => { bridge.request('ui:resize', { width, height }).catch(() => undefined); };
  const embedded = window.parent !== window;

  return (
    <div className="h-screen flex flex-col bg-canvas text-default text-body">
      {/* On Start, Settings and Scan the header takes the look of the screen under it. */}
      <div className="contents" data-theme={settingsOpen || state.step <= 2 ? 'vantage' : undefined}>
        <Header
          current={settingsOpen ? undefined : FLOW[state.step]} onStep={(s) => go(STEP_OF[s])} onHome={nav.goHome} onSettings={openSettings} onHelp={() => setOverlay('help')}
          onSize={embedded ? resize : undefined}
          settingsBlocked={scanning ? 'Wait until the scan is done' : state.hydrated ? undefined : 'Your settings are being read'}
        />
      </div>
      <FigmaPicturesProvider pictures={workflow.figmaPictures}>
        <CurrentScreen workflow={workflow} nav={nav} restoring={restoring} onScan={() => void scanAndList()} onSample={samples ? useSamples : undefined} onOverlay={setOverlay} />
      </FigmaPicturesProvider>
      <Overlays open={overlay} workflow={workflow} onClose={() => setOverlay(undefined)} onDone={() => { setOverlay(undefined); go(5); }} />
      {embedded && <ResizeHandle onResize={resize} />}
    </div>
  );
}

export function App({ bridge, initial, samples, runCode }: AppProps): JSX.Element {
  return (
    <AppProvider bridge={bridge} initial={initial}>
      <AnnounceProvider>
        <PicturesProvider run={runCode}><Screens samples={samples} /></PicturesProvider>
      </AnnounceProvider>
    </AppProvider>
  );
}
