// "Create report": what it is about and where it goes. It does not change any variable.
import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { Alert, Button, Dialog, SegmentedControl, Select, Spinner, Text } from '../components';
import { plural } from '../lib/diffFormat';
import type { ReportApi } from '../workflow/types';

type Scope = 'one' | 'all';

const AUDITS = 'Audits';
const CURRENT = 'current';
const CONTENT = [
  'Pictures of the component in Figma and in every code folder',
  'What differs between code and Figma, for all variants and states',
  'Variables used in Figma, missing in Figma, and not found in code',
  'Which folders have the component, and where it is missing',
];

export interface ReportDialogProps {
  api: ReportApi;
  /** The open component; without one the report is about all of them. */
  component?: { readonly id: string; readonly name: string };
  total: number;
  onClose: () => void;
}

type State = ReportApi['state'];
type Working = Extract<State, { status: 'working' }>;

const place = (pageName: string | undefined): string => (pageName ? `the ${pageName} page` : 'the current page');

function stoppedText({ frames, of, pageName, simulated }: Extract<State, { status: 'stopped' }>): string {
  if (frames === 0 || of === undefined) return 'Nothing was added to Figma.';
  if (simulated) return `It stopped after ${frames} of ${of} frames. This is the browser preview, so nothing was added to Figma.`;
  return `${frames} of ${of} frames were added to ${place(pageName)}. They stay there until you delete them.`;
}

/** Stands in a live region, so nothing in it is one. */
function Result({ state }: { state: State }) {
  if (state.status === 'working') return <span className="flex items-center gap-2"><Spinner label="Working" /><Text>{state.text}</Text></span>;
  if (state.status === 'stopped') return <Alert live={false} title="The report was stopped">{stoppedText(state)}</Alert>;
  if (state.status !== 'done') return null;
  if (state.simulated) return <Alert live={false} variant="info" title="The report is ready">This is the browser preview, so nothing was added to Figma. Run the plugin in Figma to get it on the canvas.</Alert>;
  return <Alert live={false} variant="success" title="The report is in Figma">{`${plural(state.frames, 'frame')} added to ${place(state.pageName)} and selected.`}</Alert>;
}

const isLast = ({ frame }: Working): boolean => frame !== undefined && frame.at === frame.of;

/** Why the dialog stays open. */
function busyText(state: Working): string {
  if (isLast(state)) return 'The last frame is being added. Wait until it is done.';
  if (state.stopping) return state.frame ? 'It stops after this frame.' : 'It stops in a moment.';
  return state.frame ? 'To close this, stop the report first. Frames that were added stay in Figma.' : 'To close this, stop the report first. Nothing has been added to Figma yet.';
}

function Actions({ api, main, onClose, onCreate }: { api: ReportApi; main: RefObject<HTMLButtonElement>; onClose: () => void; onCreate: () => void }) {
  const { state, stop } = api;
  if (state.status === 'done' || state.status === 'stopped') return <Button ref={main} variant="primary" onClick={onClose}>Close</Button>;
  if (state.status !== 'working') return <><Button onClick={onClose}>Cancel</Button><Button ref={main} variant="primary" onClick={onCreate}>Create report</Button></>;
  return (
    <>
      {!isLast(state) && <Button disabled={state.stopping} onClick={stop}>{state.frame ? 'Stop after this frame' : 'Stop'}</Button>}
      <Button variant="primary" loading>Create report</Button>
    </>
  );
}

export function ReportDialog({ api, component, total, onClose }: ReportDialogProps): JSX.Element {
  const [scope, setScope] = useState<Scope>(component ? 'one' : 'all');
  const [page, setPage] = useState(AUDITS);
  const { state } = api;
  const working = state.status === 'working';
  const ended = state.status === 'done' || state.status === 'stopped';
  const main = useRef<HTMLButtonElement>(null);
  // The button that was pressed is gone by now.
  useEffect(() => { if (ended || state.status === 'failed') main.current?.focus(); }, [ended, state.status]);
  const close = (): void => { api.reset(); onClose(); };
  const create = (): void => {
    void api.create({ ...(component && scope === 'one' ? { mappingId: component.id } : {}), ...(page === CURRENT ? {} : { pageName: page }) });
  };
  return (
    <Dialog
      title="Create a report in Figma" description="Adds a detailed report to the canvas. No variable is changed." onClose={close}
      busy={state.status === 'working' ? busyText(state) : ''} footer={<Actions api={api} main={main} onClose={close} onCreate={create} />}
    >
      {!ended && !working && (
        <>
          {component && (
            <SegmentedControl<Scope>
              label="Report on" value={scope} onChange={setScope} className="flex"
              options={[{ value: 'one', label: `Only ${component.name}` }, { value: 'all', label: `All ${plural(total, 'component')}` }]}
            />
          )}
          <label className="flex items-center gap-3 max-sm:flex-col max-sm:items-stretch max-sm:gap-1">
            <Text tone="subtle" className="shrink-0">Add to page</Text>
            <Select value={page} onChange={(e) => setPage(e.target.value)} className="flex-1">
              <option value={AUDITS}>Audits (added if there is none)</option>
              <option value={CURRENT}>Current page</option>
            </Select>
          </label>
          <section className="flex flex-col gap-1">
            <Text as="h3" weight="medium">What is in it</Text>
            <ul className="list-disc pl-5 text-subtle">
              {[...CONTENT, ...(scope === 'all' ? ['A matrix of all components: in how many folders each one is, and what is missing'] : [])].map((c) => <li key={c}><Text tone="subtle">{c}</Text></li>)}
            </ul>
          </section>
        </>
      )}
      {/* Always there, so that every step is read. */}
      <div role="status" className="empty:hidden"><Result state={state} /></div>
      {state.status === 'failed' && <Alert variant="error" title={state.title}>{state.error}</Alert>}
    </Dialog>
  );
}
