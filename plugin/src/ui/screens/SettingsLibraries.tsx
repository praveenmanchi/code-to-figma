// "Figma libraries" card of Settings: the open file or linked files, the token to read them, and the mode collection.
import { useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Alert, Badge, Button, Card, CardHeader, CardNote, Input, LineIcon, SegmentedControl, Select, Text } from '../components';
import { useFocusTarget } from '../hooks/useFocusTarget';
import { LOCAL_BUSY_KEY } from '../hooks/useLibraries';
import type { LibrariesApi } from '../hooks/useLibraries';
import { plural } from '../lib/diffFormat';
import { useApp } from '../state/AppContext';
import type { LibraryFile } from '../../shared/types';
import type { MappingBuilderApi } from '../workflow/types';

export interface SettingsLibrariesProps {
  api: MappingBuilderApi;
  libs: LibrariesApi;
}

function Row({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-default max-sm:flex-col max-sm:items-stretch">
      <span className="flex-1 min-w-0 flex flex-col"><Text weight="medium" truncate title={title}>{title}</Text>{note && <Text variant="caption" tone="subtle">{note}</Text>}</span>
      {children}
    </div>
  );
}

const variablesIn = (file: Pick<LibraryFile, 'collections'>): number => (file.collections ?? []).filter((c) => !c.isExtension).reduce((n, c) => n + c.variableCount, 0);
const componentsIn = (file: Pick<LibraryFile, 'componentCount' | 'componentSetCount'>): number => (file.componentCount ?? 0) + (file.componentSetCount ?? 0);
const contents = (components: number, variables: number): string => [components > 0 && plural(components, 'component'), variables > 0 && plural(variables, 'variable')].filter(Boolean).join(', ') || 'Nothing published yet';

function TokenRow({ libs }: { libs: LibrariesApi }) {
  const { state, dispatch } = useApp();
  const { tokenStatus } = state;
  const [editing, setEditing] = useState(state.token === '');
  const submit = (e: FormEvent): void => {
    e.preventDefault();
    void libs.validate().then((ok) => setEditing(!ok));
  };
  return (
    <>
      <Row title="Access token" note="Only needed to link other files. It must be allowed to read files and variables.">
        <form onSubmit={submit} className="flex gap-2 max-sm:w-full">
          <Input
            type="password" aria-label="Figma access token" placeholder="Paste a token" autoComplete="off" mono value={state.token} disabled={!editing} readOnly={tokenStatus.state === 'checking'}
            onChange={(e) => dispatch({ type: 'token', token: e.target.value.trim() })} className="w-56 max-sm:flex-1 min-w-0"
          />
          {editing
            ? <Button type="submit" disabled={state.token === ''} loading={tokenStatus.state === 'checking'}>Check</Button>
            : <Button onClick={() => setEditing(true)}>Replace</Button>}
        </form>
      </Row>
      {tokenStatus.state === 'invalid' && <div className="px-4 py-3 border-b border-default"><Alert variant="error" title="This token does not work">{tokenStatus.message}</Alert></div>}
    </>
  );
}

function SyncButton({ name, busy, onClick }: { name: string; busy: boolean; onClick: () => void }) {
  return <Button size="sm" className="max-sm:h-9 max-sm:grow max-sm:shrink-0" icon={<LineIcon name="refresh" />} loading={busy} aria-label={`Sync ${name}`} onClick={onClick}>Sync</Button>;
}

function Files({ libs, onRemoved }: { libs: LibrariesApi; onRemoved: () => void }) {
  const { state } = useApp();
  if (state.connection === 'library') {
    const { local, localError } = state;
    return (
      <Row title={local?.fileName ?? 'The open file'} note={local ? contents(componentsIn(local), variablesIn(local)) : localError ?? 'Reading the file…'}>
        <Badge tone="blue" className="max-sm:self-start">Open file</Badge>
        <SyncButton name="the open file" busy={libs.busyKeys.has(LOCAL_BUSY_KEY)} onClick={() => void libs.refreshLocal()} />
      </Row>
    );
  }
  return (
    <>
      {state.libraries.map((f) => (
        <Row key={f.key} title={f.name} note={f.variablesError ?? contents(componentsIn(f), variablesIn(f))}>
          <span className="flex gap-1">
            {componentsIn(f) > 0 && <Badge tone="blue">Components</Badge>}
            {variablesIn(f) > 0 && <Badge tone="blue">Variables</Badge>}
          </span>
          <span className="flex gap-2">
            <SyncButton name={f.name} busy={libs.busyKeys.has(f.key)} onClick={() => void libs.sync(f)} />
            <Button size="sm" variant="ghost" className="max-sm:h-9" aria-label={`Remove ${f.name}`} onClick={() => { libs.remove(f); onRemoved(); }}>Remove</Button>
          </span>
        </Row>
      ))}
    </>
  );
}

function CollectionRow({ api }: { api: MappingBuilderApi }) {
  return (
    <Row title="Variable collection" note="The Figma modes above come from this collection.">
      <Select aria-label="Variable collection" value={api.modeCollectionId ?? ''} onChange={(e) => api.setModeCollection(e.target.value)} disabled={api.collections.length === 0} className="w-56 max-sm:w-full">
        {api.modeCollectionId === undefined && <option value="">{api.collections.length === 0 ? 'No collections' : 'Choose a collection'}</option>}
        {api.collections.map(({ collection: c, parentName }) => <option key={c.id} value={c.id}>{`${c.name}${parentName ? ` (extends ${parentName})` : ''}, ${plural(c.modes.length, 'mode')}`}</option>)}
      </Select>
    </Row>
  );
}

/** data-focus-target of "Add Figma file". */
const ADD = 'add-file';

function AddFile({ libs, onClosed }: { libs: LibrariesApi; onClosed: () => void }) {
  const { state, dispatch } = useApp();
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const close = (): void => {
    setOpen(false);
    onClosed();
  };
  const submit = async (e: FormEvent): Promise<void> => {
    e.preventDefault();
    if (!(await libs.add(url.trim(), 'auto'))) return;
    if (state.libraries.length === 0) dispatch({ type: 'connection', mode: 'rest', startedAt: state.settingsCancelled });
    setUrl('');
    close();
  };
  if (!open) {
    return (
      <CardNote action={<Button icon={<LineIcon name="plus" />} className="max-sm:w-full" data-focus-target={ADD} onClick={() => setOpen(true)}>Add Figma file</Button>}>
        Paste a link to another component or variable file.
      </CardNote>
    );
  }
  return (
    <form onSubmit={(e) => void submit(e)} className="flex flex-wrap items-center gap-2 px-4 py-3">
      <Input autoFocus type="url" aria-label="Figma file link" placeholder="https://www.figma.com/design/…" value={url} onChange={(e) => setUrl(e.target.value)} className="flex-1 min-w-52" />
      <Button type="submit" variant="primary" disabled={url.trim() === '' || state.token === ''} loading={libs.busyKeys.has('add')}>Add</Button>
      <Button variant="ghost" aria-label="Cancel adding a file" onClick={close}>Cancel</Button>
      {state.token === '' && <Text variant="caption" tone="subtle" className="w-full">Add an access token first.</Text>}
    </form>
  );
}

export function SettingsLibraries({ api, libs }: SettingsLibrariesProps): JSX.Element {
  const { state, dispatch } = useApp();
  const { root, focusOn } = useFocusTarget<HTMLDivElement>();
  const linked = state.libraries.length > 0 || state.connection === 'rest';
  return (
    <Card label="Figma libraries" className="shrink-0">
      <CardHeader title="Figma libraries" badge={state.tokenStatus.state === 'valid' ? <Badge tone="green">Token valid</Badge> : undefined} />
      <TokenRow libs={libs} />
      {linked && (
        <Row title="Read from" note="Components and variables come from one or the other.">
          <SegmentedControl label="Read from" value={state.connection} onChange={(mode) => dispatch({ type: 'connection', mode })} options={[{ value: 'library', label: 'Open file' }, { value: 'rest', label: 'Linked files' }]} />
        </Row>
      )}
      <div ref={root}>
        <Files libs={libs} onRemoved={() => focusOn(ADD)} />
        {libs.error && <div className="px-4 py-3 border-b border-default"><Alert variant="error" title="That did not work">{libs.error}</Alert></div>}
        <CollectionRow api={api} />
        <AddFile libs={libs} onClosed={() => focusOn(ADD)} />
      </div>
    </Card>
  );
}
