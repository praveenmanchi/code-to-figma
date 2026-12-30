import { useMemo, useRef, useState } from 'react';
import { formatDay } from '../lib/dates';
import { plural } from '../lib/diffFormat';
import { Alert, Button, Card, FooterBar, Input, LineIcon, PageTitle, Screen, Select, Text } from '../components';
import { useViewSize } from '../hooks/useViewSize';
import { useApp } from '../state/AppContext';
import { folderWarning } from '../state/reducer';
import { componentMatrix } from '../workflow/matrix';
import type { ComponentMatrix } from '../workflow/matrix';
import type { MappingBuilderApi } from '../workflow/types';
import { ComponentsList } from './ComponentsList';
import { filterOptions, MatrixCard, matchesFilter, noMatchText } from './MatrixCard';
import type { MatrixFilter } from './MatrixCard';

export interface ComponentsScreenProps {
  api: MappingBuilderApi;
  scanning: boolean;
  onOpen: (mappingId: string) => void;
  onScan: () => void;
  /** The code is a copy kept from an earlier run: the date of the oldest one. */
  savedAt?: string;
  onSettings?: () => void;
  /** Opens the report on every component. */
  onReport?: () => void;
  /** Why something could not be saved for the next run. */
  storageError?: string;
}

/** Folders that hold the code of another platform. */
function FolderWarnings({ onSettings }: Pick<ComponentsScreenProps, 'onSettings'>) {
  const wrong = useApp().state.sources.flatMap((s) => {
    const text = folderWarning(s);
    return text ? [{ id: s.id, label: s.label, text }] : [];
  });
  return (
    <>
      {wrong.map((w) => (
        <Alert key={w.id} variant="warning" title={`Check the folder for ${w.label}`} action={onSettings && <Button size="sm" onClick={onSettings}>Open settings</Button>}>{w.text}</Alert>
      ))}
    </>
  );
}

function Notices({ scanning, savedAt, storageError, onSettings }: Pick<ComponentsScreenProps, 'scanning' | 'savedAt' | 'storageError' | 'onSettings'>) {
  return (
    <>
      {storageError && <Alert variant="warning" title="Some settings are not saved">{storageError}</Alert>}
      <FolderWarnings onSettings={onSettings} />
      {savedAt && (
        <Alert variant="info" title={`Using your code from ${formatDay(savedAt)}`} action={<Button size="sm" disabled={scanning} onClick={onSettings}>Open settings</Button>}>
          If your code has changed since, choose the folder again.
        </Alert>
      )}
    </>
  );
}

interface NothingProps {
  /** Nothing was found at all, so there is nothing to clear. */
  empty: boolean;
  query: string;
  filter: MatrixFilter;
  matrix: ComponentMatrix;
  onClear: () => void;
}

function Nothing({ empty, query, filter, matrix, onClear }: NothingProps) {
  return (
    <Card className="shrink-0 p-8 text-center">
      <div className="flex flex-col items-center gap-4">
        <Text tone="subtle" className="[overflow-wrap:anywhere]">{empty ? 'No components were found. Check the folders in Settings.' : noMatchText(query, filter, matrix)}</Text>
        {!empty && <Button onClick={onClear}>Show all components</Button>}
      </div>
    </Card>
  );
}

function HeaderActions({ api, scanning, onScan, onReport }: ComponentsScreenProps) {
  return (
    <span className="flex gap-2">
      <Button icon={<LineIcon name="refresh" />} loading={scanning} keepFocus onClick={onScan}>Scan again</Button>
      {onReport && <Button disabled={scanning || api.mappings.length === 0} onClick={onReport}>Create report</Button>}
    </span>
  );
}

/** What the list shows: the search, the filter and the components that pass both. */
function useFilteredList(api: MappingBuilderApi) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<MatrixFilter>('all');
  const matrix = useMemo(() => componentMatrix(api.mappings, api.sources, api.figmaComponents), [api.mappings, api.sources, api.figmaComponents]);
  const views = api.mappings.filter((v) => {
    const text = [v.mapping.name, ...v.links.map((l) => l.link.component.name)].join(' ').toLowerCase();
    return text.includes(query.trim().toLowerCase()) && matchesFilter(matrix.rows.find((r) => r.id === v.mapping.id), filter, matrix);
  });
  return { query, setQuery, filter, setFilter, matrix, views, filtered: query.trim() !== '' || filter !== 'all' };
}

export function ComponentsScreen(props: ComponentsScreenProps): JSX.Element {
  const { api, onOpen } = props;
  const { query, setQuery, filter, setFilter, matrix, views, filtered } = useFilteredList(api);
  const search = useRef<HTMLInputElement>(null);
  const small = useViewSize() === 'S';
  const sources = useMemo(() => api.sources.filter((s) => s.status !== 'empty'), [api.sources]);
  const total = plural(api.mappings.length, 'component');
  const showAll = (): void => {
    setQuery('');
    setFilter('all');
    // The button that was pressed goes away.
    search.current?.focus();
  };
  const message = (
    <span className="min-h-6.5 flex items-center justify-between gap-3">
      <span role="status">{filtered ? `Showing ${views.length} of ${total}.` : `${total} found in ${plural(sources.length, 'folder')}.`}</span>
      {filtered && views.length > 0 && <Button size="sm" onClick={showAll}>Show all</Button>}
    </span>
  );
  return (
    <Screen footer={<FooterBar message={message} />}>
      <PageTitle
        title="Components in your code"
        subtitle={small ? 'Check the file for each folder, then open a component.' : 'Check the file picked for each folder and change it if it is wrong. Then open a component to compare it with Figma.'}
        action={<HeaderActions {...props} />}
      />
      <Notices {...props} />
      {matrix.rows.length > 0 && matrix.folders.length > 1 && <MatrixCard matrix={matrix} filter={filter} onFilter={setFilter} />}
      <div className="shrink-0 flex gap-2">
        <Input ref={search} type="search" aria-label="Search components" placeholder="Search components" value={query} onChange={(e) => setQuery(e.target.value)} className="w-72 min-w-0 max-sm:w-auto max-sm:flex-1" />
        <Select aria-label="Show" value={filter} onChange={(e) => setFilter(e.target.value)} className="max-sm:flex-1">
          {filterOptions(matrix).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Select>
      </div>
      {views.length > 0
        ? <ComponentsList small={small} api={api} views={views} sources={sources} onOpen={onOpen} />
        : <Nothing empty={api.mappings.length === 0} query={query.trim()} filter={filter} matrix={matrix} onClear={showAll} />}
    </Screen>
  );
}
