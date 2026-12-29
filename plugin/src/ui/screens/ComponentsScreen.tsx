import { useCallback, useMemo, useState } from 'react';
import { cn } from '../lib/cn';
import { formatDay } from '../lib/dates';
import { plural } from '../lib/diffFormat';
import { Alert, Button, Card, FooterBar, Input, LineIcon, OptionPicker, PageTitle, Screen, Select, Text } from '../components';
import { useViewSize } from '../hooks/useViewSize';
import { componentMatrix } from '../workflow/matrix';
import { figmaName, fileBaseName } from '../workflow/selectors';
import type { MappingBuilderApi, MappingView, SourceView } from '../workflow/types';
import { filterOptions, MatrixCard, matchesFilter } from './MatrixCard';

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

const linkFor = (view: MappingView, source: SourceView) => view.links.find((l) => l.link.sourceId === source.id);
const foundIn = (view: MappingView, sources: readonly SourceView[]): number => sources.filter((s) => linkFor(view, s)?.component).length;

interface FilePickerProps {
  api: MappingBuilderApi;
  view: MappingView;
  source: SourceView;
}

/** The file of one component in one folder. */
function FilePicker({ api, view, source }: FilePickerProps) {
  const link = linkFor(view, source);
  const { id, name } = view.mapping;
  const options = useCallback(() => source.options.map((o) => ({ id: o.id, label: o.label, detail: o.detail })), [source.options]);
  const chosen = link?.component ? source.options.find((o) => o.component === link.component) : undefined;
  const file = link?.component?.file ?? link?.link.component.file;
  return (
    <OptionPicker
      label={`${source.label} file for ${name}`}
      placeholder="Choose file"
      value={link && file ? { id: chosen?.id ?? link.link.id, label: fileBaseName(file), mono: true, title: chosen?.detail ?? file } : undefined}
      invalid={link !== undefined && link.component === undefined}
      options={options}
      onPick={(componentId) => (link ? api.changeLink(id, link.link.id, componentId) : api.addLink(id, source.id, componentId))}
      onClear={link ? () => api.removeLink(id, link.link.id) : undefined}
      emptyText="No components were found in this folder."
    />
  );
}

interface ListProps {
  api: MappingBuilderApi;
  views: readonly MappingView[];
  sources: readonly SourceView[];
  onOpen: (mappingId: string) => void;
}

/** Whether the Figma file has it, and under which name. */
function FigmaName({ view: { mapping: { figma } }, api }: { view: MappingView; api: MappingBuilderApi }) {
  const known = figma && api.figmaComponents.some((c) => c.key === figma.key);
  return <Text as="div" variant="caption" tone={known ? 'subtle' : 'warning'} truncate>{known ? `Figma: ${figmaName(figma)}` : 'Not in Figma'}</Text>;
}

function Table({ api, views, sources, onOpen }: ListProps) {
  return (
    <Card className="shrink-0 overflow-x-auto">
      <table className="w-full table-fixed" style={{ minWidth: 160 + sources.length * 125 }}>
        <thead className="bg-header text-left">
          <tr>
            <th scope="col" className="w-[150px] max-lg:w-[110px] pl-4 py-3 text-body font-medium">Component</th>
            {sources.map((s) => <th key={s.id} scope="col" className="pl-3 py-3 text-body font-medium">{s.label}</th>)}
            <th className="w-20 max-lg:w-12"><span className="sr-only">Open</span></th>
          </tr>
        </thead>
        <tbody>
          {views.map((v) => (
            <tr key={v.mapping.id} className="group border-t border-default hover:bg-header">
              <th scope="row" className="pl-4 py-3 text-left text-body font-medium " title={v.mapping.name}><span className="block truncate">{v.mapping.name}</span><FigmaName view={v} api={api} /></th>
              {sources.map((s) => <td key={s.id} className="pl-3 py-3"><FilePicker api={api} view={v} source={s} /></td>)}
              <td className="relative pr-4 text-right">
                <LineIcon name="caret-right" className="inline text-muted group-hover:opacity-0 group-focus-within:opacity-0" />
                <Button
                  variant="primary" size="sm" aria-label={`Open ${v.mapping.name}`} onClick={() => onOpen(v.mapping.id)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
                >
                  Open
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

function Accordion({ api, views, sources, onOpen }: ListProps) {
  const [openId, setOpenId] = useState<string | undefined>(views[0]?.mapping.id);
  return (
    <ul className="flex flex-col gap-3">
      {views.map((v) => {
        const { id, name } = v.mapping;
        const open = id === openId;
        const found = foundIn(v, sources);
        return (
          <li key={id} className={cn('rounded-card border bg-surface', open ? 'border-focus' : 'border-default')}>
            <div className="flex items-center gap-2 pr-3">
              <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? undefined : id)} className="flex-1 min-w-0 flex items-center gap-2 p-3 text-left">
                <LineIcon name={open ? 'caret-down' : 'caret-right'} className="text-muted" />
                <span className="min-w-0 flex flex-col">
                  <Text weight="medium" truncate>{name}</Text>
                  <Text variant="caption" tone="subtle">{found === sources.length ? `Found in all ${plural(found, 'folder')}` : `Found in ${found} of ${plural(sources.length, 'folder')}`}</Text>
                  <FigmaName view={v} api={api} />
                </span>
              </button>
              <Button size="sm" variant={open ? 'primary' : 'secondary'} aria-label={`Open ${name}`} onClick={() => onOpen(id)}>Open</Button>
            </div>
            {open && (
              <div className="flex flex-col gap-2 px-3 pb-3">
                {sources.map((s) => (
                  <div key={s.id} className="flex items-center gap-3">
                    <Text tone="subtle" truncate className="w-20 shrink-0">{s.label}</Text>
                    <div className="flex-1 min-w-0"><FilePicker api={api} view={v} source={s} /></div>
                  </div>
                ))}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function ComponentsScreen({ api, scanning, onOpen, onScan, savedAt, onSettings, onReport, storageError }: ComponentsScreenProps): JSX.Element {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const small = useViewSize() === 'S';
  const sources = useMemo(() => api.sources.filter((s) => s.status !== 'empty'), [api.sources]);
  const matrix = useMemo(() => componentMatrix(api.mappings, api.sources, api.figmaComponents), [api.mappings, api.sources, api.figmaComponents]);
  const views = api.mappings.filter((v) => {
    const text = [v.mapping.name, ...v.links.map((l) => l.link.component.name)].join(' ').toLowerCase();
    return text.includes(query.trim().toLowerCase()) && matchesFilter(matrix.rows.find((r) => r.id === v.mapping.id), filter, matrix);
  });
  const List = small ? Accordion : Table;
  return (
    <Screen footer={<FooterBar message={`${plural(api.mappings.length, 'component')} found in ${plural(sources.length, 'folder')}.`} />}>
      <PageTitle
        title="Components in your code"
        subtitle={small ? 'Check the file for each folder, then open a component.' : 'Check the file picked for each folder and change it if it is wrong. Then open a component to compare it with Figma.'}
        action={(
          <span className="flex gap-2">
            <Button icon={<LineIcon name="refresh" />} loading={scanning} onClick={onScan}>Scan again</Button>
            {onReport && <Button disabled={scanning || api.mappings.length === 0} onClick={onReport}>Create report</Button>}
          </span>
        )}
      />
      {storageError && <Alert variant="warning" title="Some settings are not saved">{storageError}</Alert>}
      {savedAt && (
        <Alert variant="info" title={`Using your code from ${formatDay(savedAt)}`} action={<Button size="sm" disabled={scanning} onClick={onSettings}>Open settings</Button>}>
          Figma does not let a plugin open a folder by itself. If your code has changed since, choose the folder again in Settings.
        </Alert>
      )}
      {matrix.rows.length > 0 && matrix.folders.length > 1 && <MatrixCard matrix={matrix} filter={filter} onFilter={setFilter} />}
      <div className="flex gap-2">
        <Input type="search" aria-label="Search components" placeholder="Search components" value={query} onChange={(e) => setQuery(e.target.value)} className="w-72 max-sm:w-full" />
        {!small && (
          <Select aria-label="Show" value={filter} onChange={(e) => setFilter(e.target.value)}>
            {filterOptions(matrix).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Select>
        )}
      </div>
      {views.length > 0 ? <List api={api} views={views} sources={sources} onOpen={onOpen} /> : (
        <Card className="p-8 text-center"><Text tone="subtle">{api.mappings.length === 0 ? 'No components were found. Check the folders in Settings.' : 'No component matches. Try another search or filter.'}</Text></Card>
      )}
    </Screen>
  );
}
