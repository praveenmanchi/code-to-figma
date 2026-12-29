import type { ReactNode } from 'react';
import { Alert, Badge, Button, Card, CardHeader, LineIcon, Progress, Screen, Surface, Text } from '../components';
import type { LineIconName } from '../components';
import { plural } from '../lib/diffFormat';
import { configuredSources, folderOf } from '../state/reducer';
import type { AppState, CodeSource } from '../state/reducer';
import type { MappingBuilderApi } from '../workflow/types';

export interface ScanScreenProps {
  state: AppState;
  api: Pick<MappingBuilderApi, 'sources' | 'collections' | 'modeCollectionId'>;
  /** The setup of the last run is being put back. */
  restoring?: boolean;
  onScan: () => void;
  onContinue: () => void;
  onEdit: () => void;
}

function Row({ icon, name, children }: { icon: LineIconName; name: string; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3 border-b border-default last:border-b-0">
      <LineIcon name={icon} className="text-muted" />
      <Text truncate title={name} className="flex-1">{name}</Text>
      {children}
    </li>
  );
}

const share = ({ state }: CodeSource): number => {
  if (state.status === 'scanning') return state.total > 0 ? state.done / state.total : 0;
  return state.status === 'ready' || state.status === 'error' ? 1 : 0;
};

function ScanCard({ sources, restoring, onScan }: { sources: readonly CodeSource[]; restoring: boolean; onScan: () => void }) {
  const running = restoring || sources.some((s) => s.state.status === 'scanning');
  const done = sources.reduce((sum, s) => sum + share(s), 0) / Math.max(1, sources.length);
  return (
    <Surface className="flex flex-col items-center gap-3 text-center px-6 py-10">
      <Text as="h1" variant="heading">{restoring ? 'Opening your last setup' : running ? 'Scanning your code' : 'Ready to scan'}</Text>
      <Text as="p" tone="subtle" className="max-w-[480px]">
        Finds every component in your {plural(sources.length, 'code folder')} and lines up the ones that belong together. Scanning only reads files.
      </Text>
      {running
        ? <Progress value={done} label="Scan progress" className="w-full max-w-[320px]" />
        : <Button variant="primary" icon={<LineIcon name="scan" />} disabled={sources.length === 0} onClick={onScan}>Scan components</Button>}
    </Surface>
  );
}

function Libraries({ state, api }: Pick<ScanScreenProps, 'state' | 'api'>) {
  const chosen = api.collections.find((c) => c.collection.id === api.modeCollectionId)?.collection;
  return (
    <ul>
      {state.connection === 'library'
        ? state.local && <Row icon="swatches" name={state.local.fileName}><Badge tone="blue">Open file</Badge></Row>
        : state.libraries.map((l) => <Row key={l.key} icon="swatches" name={l.name}><Badge tone="blue">{l.role === 'components' ? 'Components' : l.role === 'variables' ? 'Variables' : 'Components and variables'}</Badge></Row>)}
      {chosen && <Row icon="swatches" name={`${chosen.name}, ${plural(chosen.modes.length, 'mode')}`}><Badge>Collection</Badge></Row>}
    </ul>
  );
}

export function ScanScreen({ state, api, restoring = false, onScan, onContinue, onEdit }: ScanScreenProps): JSX.Element {
  const sources = configuredSources(state);
  const failed = sources.flatMap((s) => (s.state.status === 'error' ? [{ label: s.label, message: s.state.message }] : []));
  const usable = sources.some((s) => s.state.status === 'ready');
  const edit = <Button size="sm" onClick={onEdit} disabled={sources.some((s) => s.state.status === 'scanning')}>Edit</Button>;
  return (
    <Screen>
      <ScanCard sources={sources} restoring={restoring} onScan={onScan} />
      {failed.map((f) => (
        <Alert key={f.label} variant="error" title={`${f.label} could not be scanned`} action={usable ? <Button size="sm" onClick={onContinue}>Continue without it</Button> : undefined}>{f.message}</Alert>
      ))}
      <div className="flex items-start gap-4 max-sm:flex-col max-sm:items-stretch">
        <Card label="Source code" className="flex-1 min-w-0">
          <CardHeader title="Source code" action={edit} />
          <ul>
            {sources.map((s) => {
              const mode = api.sources.find((v) => v.id === s.id)?.modeName;
              return <Row key={s.id} icon="folder" name={`${s.label}${folderOf(s) ? `, ${folderOf(s)}` : ''}`}><Badge tone={mode ? 'neutral' : 'amber'}>{mode ? `Mode ${mode}` : 'No mode'}</Badge></Row>;
            })}
          </ul>
        </Card>
        <Card label="Figma libraries" className="flex-1 min-w-0">
          <CardHeader title="Figma libraries" action={edit} />
          <Libraries state={state} api={api} />
        </Card>
      </div>
    </Screen>
  );
}
