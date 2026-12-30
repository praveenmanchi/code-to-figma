import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { cn } from '../lib/cn';
import { plural } from '../lib/diffFormat';
import { Alert, Button, Checkbox, Dialog, LineIcon, Select, Spinner, Text } from '../components';
import { useViewSize } from '../hooks/useViewSize';
import type { FigmaBranch } from '../../shared/messages';
import type { VariablesApi } from '../workflow/types';
import { ChangeList } from './ChangeList';
import { FilledModes } from './FilledModes';
import { ChangePreviewList, NoLayerNote } from './ChangePreview';
import { ReportBody } from './ReportScreen';

const PAGES = ['Audits', 'Current page'] as const;

export function createdText(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  if (date.toDateString() === now.toDateString()) return 'Created today';
  return `Created ${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)}`;
}

function Branches({ api, branchId, onChange }: { api: VariablesApi; branchId?: string; onChange: (id: string) => void }) {
  const { branches, loadBranches, fileName, collectionName } = api;
  const name = useId();
  const refresh = useRef<HTMLButtonElement>(null);
  const asked = useRef(false);
  const loading = branches.status === 'loading';
  const none = branches.status === 'ready' && branches.value.branches.length === 0;
  // The button is switched off while it works, and can come back in another place.
  useEffect(() => {
    if (loading || !asked.current) return;
    asked.current = false;
    refresh.current?.focus();
  }, [loading]);
  const refreshButton = <Button ref={refresh} size="sm" icon={<LineIcon name="refresh" />} loading={loading} onClick={() => { asked.current = true; loadBranches(); }}>Refresh</Button>;
  const option = (b: FigmaBranch) => (
    <label key={b.id} className={cn('flex items-center gap-3 px-3 py-2.5 border-b border-default last:border-b-0 cursor-pointer has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-focus', b.id === branchId && 'bg-selected')}>
      <input type="radio" name={name} checked={b.id === branchId} onChange={() => onChange(b.id)} className="w-4 h-4 accent-(--c2f-accent)" />
      <LineIcon name="branch" className="text-muted" />
      <Text variant="code" truncate title={b.name} className="flex-1 min-w-0">{b.name}</Text>
      <Text variant="caption" tone="subtle" className="shrink-0">{createdText(b.createdAt)}</Text>
    </label>
  );
  return (
    <fieldset className="min-w-0 flex flex-col gap-2">
      <legend className="sr-only">Figma branch to update</legend>
      <div className="flex items-center justify-between gap-2">
        <Text weight="medium">Figma branch to update</Text>
        {!none && refreshButton}
      </div>
      <Text variant="caption" tone="subtle">In {fileName}, {collectionName} collection</Text>
      {branches.status === 'ready' && branches.value.branches.length > 0 && <div className="rounded-control border border-default overflow-hidden">{branches.value.branches.map(option)}</div>}
      {none && <Alert title="This file has no branches yet" action={refreshButton}>In Figma, choose Create branch from the file menu, then press Refresh.</Alert>}
      {loading && <Spinner label="Loading branches" />}
      {branches.status === 'error' && <Alert variant="error" title="Branches could not be read">{branches.error}</Alert>}
      {!none && <Text variant="caption" tone="subtle">To use a new branch, create it in Figma, then refresh.</Text>}
    </fieldset>
  );
}

function ReportOption({ page, onChange, onPreview }: { page?: string; onChange: (page: string | undefined) => void; onPreview: () => void }) {
  const [last, setLast] = useState<string>(page ?? PAGES[0]);
  return (
    <div className="flex flex-col gap-3 p-3 rounded-control border border-default">
      <div className="flex items-start gap-2">
        <Checkbox checked={page !== undefined} onChange={(on) => onChange(on ? last : undefined)} label="Create a report in Figma" className="mt-0.5" />
        <div aria-hidden="true" onClick={() => onChange(page === undefined ? last : undefined)} className="flex flex-col cursor-pointer">
          <Text weight="medium">Create a report in Figma</Text>
          <Text variant="caption" tone="subtle">Previews, changed values and what still differs, added to the selected branch.</Text>
        </div>
      </div>
      {page !== undefined && (
        <div className="flex items-center gap-3 pl-6 max-sm:flex-col max-sm:items-stretch max-sm:pl-0">
        <label className="flex-1 flex items-center gap-3">
          <Text tone="subtle" className="shrink-0">Add to page</Text>
          <Select value={page} onChange={(e) => { setLast(e.target.value); onChange(e.target.value); }} className="flex-1">{PAGES.map((p) => <option key={p}>{p}</option>)}</Select>
        </label>
        <Button onClick={onPreview}>Preview report</Button>
        </div>
      )}
    </div>
  );
}

export interface UpdateDialogProps {
  api: VariablesApi;
  onClose: () => void;
  onDone: () => void;
}

function ReportPreview({ api, branch, page, onBack }: { api: VariablesApi; branch: string; page: string; onBack: () => void }) {
  const draft = api.draft({ branch, reportPage: page });
  return (
    <Dialog
      wide title="Report preview" description={`This is how the report will look${page === 'Current page' ? ' on the current page' : ` on the ${page} page`}.`} onClose={onBack}
      footer={<Button onClick={onBack}>Back to the update</Button>}
    >
      {draft && <ReportBody narrow summary={draft} note="Nothing has been updated or added to Figma yet." />}
    </Dialog>
  );
}

/** What the update changes, first as it looks and then value by value. */
function Changes({ api, chosen, onChoose }: { api: VariablesApi; chosen?: string; onChoose: (id: string) => void }) {
  const { edits, fills } = api;
  const previews = useMemo(() => api.changePreviews(), [api.view, edits]);
  return (
    <>
      <section aria-label="Preview" className="flex flex-col gap-2">
        <Text as="h3" weight="medium">Preview</Text>
        <ChangePreviewList previews={previews} size={useViewSize()} chosen={chosen} onChoose={onChoose} />
        <NoLayerNote edits={edits} />
      </section>
      <section className="flex flex-col gap-2">
        <Text as="h3" weight="medium">Variable changes</Text>
        <div className="rounded-control border border-default"><ChangeList label="Variable changes" edits={edits} /><FilledModes fills={fills} /></div>
      </section>
    </>
  );
}

const updateLabel = (report: boolean, small: boolean): string => (!report ? 'Update variables' : small ? 'Update and report' : 'Update and create report');

export function UpdateDialog({ api, onClose, onDone }: UpdateDialogProps): JSX.Element {
  const [chosen, setChosen] = useState<string>();
  const [page, setPage] = useState<string | undefined>(PAGES[0]);
  // Kept here: the list is not on screen while the report is read.
  const [variantId, setVariantId] = useState<string>();
  const [reading, setReading] = useState(false);
  const small = useViewSize() === 'S';
  const { branches, loadBranches, edits, updating } = api;
  useEffect(() => loadBranches(), []);
  const list = branches.status === 'ready' ? branches.value.branches : [];
  const branch = list.find((b) => b.id === chosen) ?? list[0];
  const update = async (): Promise<void> => {
    if (branch && (await api.update({ branchId: branch.id, ...(page ? { reportPage: page } : {}) }))) onDone();
  };
  if (reading && page && api.view.status === 'ready' && api.mapping) return <ReportPreview api={api} branch={branch?.name ?? 'No branch chosen'} page={page} onBack={() => setReading(false)} />;
  return (
    <Dialog
      title={`Update ${plural(edits.length, 'variable value')}`} description="Only Figma variables change. Your code stays as it is." onClose={onClose}
      busy={updating ? `Updating ${plural(edits.length, 'value')}. This cannot be stopped once it has started.` : ''}
      footer={(
        <>
          <Button disabled={updating} onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={!branch || edits.length === 0} loading={updating} onClick={() => void update()}>{updateLabel(page !== undefined, small)}</Button>
        </>
      )}
    >
      {branches.status === 'ready' && branches.value.simulated && <Alert title="Sample branches">These branches are examples. Updating only changes the sample data here, nothing is sent to Figma.</Alert>}
      <Branches api={api} branchId={branch?.id} onChange={setChosen} />
      <Changes api={api} chosen={variantId} onChoose={setVariantId} />
      <ReportOption page={page} onChange={setPage} onPreview={() => setReading(true)} />
      {api.updateError && <Alert variant="error" title="The variables were not updated">{api.updateError}</Alert>}
    </Dialog>
  );
}
