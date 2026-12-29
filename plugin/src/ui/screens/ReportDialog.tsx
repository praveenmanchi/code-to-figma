// "Create report": what it is about and where it goes. It does not change any variable.
import { useState } from 'react';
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

function Result({ state }: { state: ReportApi['state'] }) {
  if (state.status === 'working') return <span role="status" className="flex items-center gap-2"><Spinner label="Working" /><Text>{state.text}</Text></span>;
  if (state.status === 'failed') return <Alert variant="error" title={state.title}>{state.error}</Alert>;
  if (state.status !== 'done') return null;
  if (state.simulated) return <Alert variant="info" title="The report is ready">This is the browser preview, so nothing was added to Figma. Run the plugin in Figma to get it on the canvas.</Alert>;
  return <Alert variant="success" title="The report is in Figma">{`${plural(state.frames, 'frame')} added to ${state.pageName ? `the ${state.pageName} page` : 'the current page'} and selected.`}</Alert>;
}

export function ReportDialog({ api, component, total, onClose }: ReportDialogProps): JSX.Element {
  const [scope, setScope] = useState<Scope>(component ? 'one' : 'all');
  const [page, setPage] = useState(AUDITS);
  const { state } = api;
  const working = state.status === 'working';
  const done = state.status === 'done';
  const close = (): void => { api.reset(); onClose(); };
  const create = (): void => {
    void api.create({ ...(component && scope === 'one' ? { mappingId: component.id } : {}), ...(page === CURRENT ? {} : { pageName: page }) });
  };
  return (
    <Dialog
      title="Create a report in Figma" description="Adds a detailed report to the canvas. No variable is changed." onClose={working ? () => undefined : close}
      footer={done ? <Button variant="primary" onClick={close}>Close</Button> : (
        <>
          <Button disabled={working} onClick={close}>Cancel</Button>
          <Button variant="primary" loading={working} onClick={create}>Create report</Button>
        </>
      )}
    >
      {!done && !working && (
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
      <Result state={state} />
    </Dialog>
  );
}
