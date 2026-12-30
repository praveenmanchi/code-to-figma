import type { ReactNode } from 'react';
import { Alert, Badge, Button, Card, CardHeader, LineIcon, Progress, ScanCloud, Screen, Text } from '../components';
import type { LineIconName } from '../components';
import { plural } from '../lib/diffFormat';
import { SCREEN_TITLE } from '../lib/screenTitle';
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

interface StageProps {
  sources: readonly CodeSource[];
  restoring: boolean;
  onScan: () => void;
  /** Goes on with the results of the last scan. */
  onSkip?: () => void;
}

function ScanStage({ sources, restoring, onScan, onSkip }: StageProps) {
  const running = restoring || sources.some((s) => s.state.status === 'scanning');
  const done = sources.reduce((sum, s) => sum + share(s), 0) / Math.max(1, sources.length);
  return (
    <section className="scan-stage shrink-0">
      <div className="flex flex-col items-start justify-center gap-5 py-6 pr-6 max-sm:gap-4 max-sm:py-2 max-sm:pr-0">
        <h1 {...SCREEN_TITLE} className="vantage-title outline-none">{restoring ? 'Opening your last setup' : running ? 'Scanning your code' : 'Ready to scan'}</h1>
        <Text as="p" variant="lead" tone="subtle" className="max-w-[44ch]">
          Finds every component in your {plural(sources.length, 'code folder')} and lines up the ones that belong together. Scanning only reads files.
        </Text>
        <div className="w-full min-h-12 flex items-center">
          {running
            ? <Progress value={done} label="Scan progress" className="w-full max-w-[320px]" />
            : (
              <div className="flex flex-wrap gap-3 max-sm:w-full max-sm:flex-col">
                <Button variant="primary" className="h-12 px-6 text-lead" icon={<LineIcon name="scan" />} disabled={sources.length === 0} onClick={onScan}>Scan components</Button>
                {onSkip && <Button className="h-12 px-6 text-lead" onClick={onSkip}>Continue without scanning</Button>}
              </div>
            )}
        </div>
      </div>
      <ScanCloud layers={sources.map((s) => ({ name: s.label, found: s.state.status === 'ready' }))} progress={running ? done : undefined} />
    </section>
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
    <Screen onboarding>
      <ScanStage sources={sources} restoring={restoring} onScan={onScan} onSkip={usable && failed.length === 0 ? onContinue : undefined} />
      {failed.map((f) => (
        <Alert key={f.label} variant="error" title={`${f.label} could not be scanned`} action={usable ? <Button size="sm" onClick={onContinue}>Continue without it</Button> : undefined}>{f.message}</Alert>
      ))}
      <div className="shrink-0 flex items-start gap-6 max-sm:flex-col max-sm:gap-4 max-sm:items-stretch">
        <Card label="Source code" className="flex-1 min-w-0 max-sm:flex-none">
          <CardHeader title="Source code" action={edit} />
          <ul>
            {sources.map((s) => {
              const mode = api.sources.find((v) => v.id === s.id)?.modeName;
              return <Row key={s.id} icon="folder" name={`${s.label}${folderOf(s) ? `, ${folderOf(s)}` : ''}`}>{mode && <Badge>Mode {mode}</Badge>}</Row>;
            })}
          </ul>
        </Card>
        <Card label="Figma libraries" className="flex-1 min-w-0 max-sm:flex-none">
          <CardHeader title="Figma libraries" action={edit} />
          <Libraries state={state} api={api} />
        </Card>
      </div>
    </Screen>
  );
}
