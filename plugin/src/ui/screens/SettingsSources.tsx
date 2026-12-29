// "Source code" card of Settings: one folder per version of the code, each with its Figma mode.
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Badge, Button, Card, CardHeader, CardNote, Input, LineIcon, ModePicker, Select, Text } from '../components';
import { useViewSize } from '../hooks/useViewSize';
import type { ScanApi } from '../hooks/useScan';
import { PLATFORM_LABEL } from '../lib/platforms';
import { formatDay } from '../lib/dates';
import { plural } from '../lib/diffFormat';
import { folderOf, isRemovableSource } from '../state/reducer';
import type { AppState, CodeSource } from '../state/reducer';
import { PLATFORMS } from '../../shared/types';
import type { Platform } from '../../shared/types';
import type { MappingBuilderApi } from '../workflow/types';

const GRID = 'grid grid-cols-[minmax(110px,1fr)_minmax(140px,1.6fr)_minmax(120px,1fr)_230px] gap-3 items-center';

export interface SettingsSourcesProps {
  state: AppState;
  api: MappingBuilderApi;
  scan: ScanApi;
}

/** "Choose folder": a folder, or a .zip where folders cannot be picked. */
function FolderButton({ source, scan, full }: { source: CodeSource; scan: ScanApi; full: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  // Not a known React attribute.
  useEffect(() => input.current?.setAttribute('webkitdirectory', ''), []);
  const chosen = folderOf(source) !== undefined || source.state.status === 'error';
  return (
    <>
      <input
        ref={input} type="file" multiple hidden aria-label={`Folder for ${source.label}`}
        onChange={(e) => {
          scan.pick(source.id, Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />
      <Button size={full ? 'md' : 'sm'} className={full ? 'flex-1' : undefined} aria-label={`${chosen ? 'Change' : 'Choose'} folder for ${source.label}`} onClick={() => input.current?.click()}>
        {chosen ? (full ? 'Change folder' : 'Change') : 'Choose folder'}
      </Button>
    </>
  );
}

function status(source: CodeSource): JSX.Element | null {
  if (source.state.status === 'empty') return null;
  if (source.state.status === 'error') return <Badge tone="red">Could not be read</Badge>;
  return <Badge tone="green">Connected</Badge>;
}

const detail = ({ state, saved }: CodeSource): string => {
  if (state.status === 'ready') return `${plural(state.index.components.length, 'component')}${saved?.savedAt ? `, code from ${formatDay(saved.savedAt)}` : ''}`;
  return state.status === 'empty' ? 'No folder yet' : state.status === 'error' ? 'Choose it again' : 'Not scanned yet';
};

function SourceRow({ source, api, scan, small }: { source: CodeSource; api: MappingBuilderApi; scan: ScanApi; small: boolean }) {
  const view = api.sources.find((s) => s.id === source.id);
  const folder = folderOf(source);
  const removable = isRemovableSource(source.id);
  const drop = {
    onDragOver: (e: React.DragEvent) => e.preventDefault(),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      scan.pickDrop(source.id, e.dataTransfer.items);
    },
  };
  const mode = (
    <ModePicker api={api} label={`Figma mode for ${source.label}`} value={view?.mode} emptyLabel="No mode" onChange={(m) => api.setSourceMode(source.id, m)} />
  );
  const remove = (removable || source.state.status !== 'empty') && (
    <Button variant="ghost" size={small ? 'md' : 'sm'} aria-label={`Remove ${source.label}`} onClick={() => (removable ? scan.removeSource(source.id) : scan.clear(source.id))}>Remove</Button>
  );
  const name = <span className="min-w-0 flex flex-col"><Text weight="medium" truncate>{source.label}</Text><Text variant="caption" tone="subtle">{detail(source)}</Text></span>;
  if (small) {
    return (
      <li {...drop} className="flex flex-col gap-3 p-4 border-b border-default">
        <div className="flex items-start justify-between gap-2">{name}{status(source)}</div>
        {folder && <Text variant="code" tone="subtle" truncate title={folder}>{folder}</Text>}
        <div className="flex items-center gap-3"><Text tone="subtle" className="shrink-0">Mode (optional)</Text><div className="flex-1 min-w-0">{mode}</div></div>
        <div className="flex gap-2"><FolderButton source={source} scan={scan} full />{remove}</div>
      </li>
    );
  }
  return (
    <li {...drop} className={`${GRID} px-4 py-3 border-b border-default`}>
      {name}
      <span className="flex items-center gap-2 h-9 px-3 min-w-0 rounded-control bg-subtle"><LineIcon name="folder" className="text-muted" /><Text variant="code" tone={folder ? 'subtle' : 'muted'} truncate title={folder}>{folder ?? 'Choose or drop a folder'}</Text></span>
      {mode}
      <span className="flex items-center justify-end gap-2">{status(source)}<FolderButton source={source} scan={scan} full={false} />{remove}</span>
    </li>
  );
}

function AddFolder({ scan }: { scan: ScanApi }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [platform, setPlatform] = useState<Platform>('web');
  const submit = (e: FormEvent): void => {
    e.preventDefault();
    scan.addSource(platform, name);
    setName('');
    setOpen(false);
  };
  if (!open) {
    return (
      <CardNote action={<Button icon={<LineIcon name="plus" />} className="max-sm:w-full" onClick={() => setOpen(true)}>Add code folder</Button>}>
        Add as many folders as you need, such as a second website. A Figma mode is optional: without one, the code is compared with the component as it looks by default.
      </CardNote>
    );
  }
  return (
    <form onSubmit={submit} className="flex flex-wrap items-center gap-2 px-4 py-3">
      <Input autoFocus aria-label="Folder name" placeholder="Name, such as Shop" value={name} onChange={(e) => setName(e.target.value)} className="flex-1 min-w-40" />
      <Select aria-label="Kind of code" value={platform} onChange={(e) => setPlatform(e.target.value as Platform)}>
        {PLATFORMS.map((p) => <option key={p} value={p}>{PLATFORM_LABEL[p]}</option>)}
      </Select>
      <Button type="submit" variant="primary">Add</Button>
      <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
    </form>
  );
}

export function SettingsSources({ state, api, scan }: SettingsSourcesProps): JSX.Element {
  const small = useViewSize() === 'S';
  const connected = state.sources.filter((s) => s.state.status !== 'empty').length;
  return (
    <Card label="Source code" className="shrink-0">
      <CardHeader title="Source code" badge={<Badge>{plural(connected, 'folder')}</Badge>} />
      {!small && (
        <div aria-hidden="true" className={`${GRID} px-4 py-2 border-b border-default`}>
          {['Folder', 'Path', 'Figma mode (optional)', ''].map((h) => <Text key={h} variant="caption" tone="subtle">{h}</Text>)}
        </div>
      )}
      <ul>{state.sources.map((s) => <SourceRow key={s.id} source={s} api={api} scan={scan} small={small} />)}</ul>
      <AddFolder scan={scan} />
    </Card>
  );
}
