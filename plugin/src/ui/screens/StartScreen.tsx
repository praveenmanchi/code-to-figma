import type { ReactNode } from 'react';
import { Badge, Button, LineIcon, Screen, Surface, Text } from '../components';
import type { LineIconName } from '../components';
import { plural } from '../lib/diffFormat';
import { configuredSources, libraryLoaded } from '../state/reducer';
import type { AppState } from '../state/reducer';

export interface StartScreenProps {
  state: AppState;
  onSettings: () => void;
  /** Continues with what is set up. */
  onContinue: () => void;
  /** Development only: fills the settings with sample folders. */
  onSample?: () => void;
}

function SetupCard({ icon, title, badge, children }: { icon: LineIconName; title: string; badge: ReactNode; children: string }) {
  return (
    <Surface className="flex-1 flex items-start gap-3">
      <span className="inline-flex items-center justify-center w-9 h-9 rounded-control bg-subtle text-default"><LineIcon name={icon} size={20} /></span>
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2"><Text as="h3" weight="medium">{title}</Text>{badge}</div>
        <Text as="p" tone="subtle">{children}</Text>
      </div>
    </Surface>
  );
}

function libraryBadge(state: AppState): ReactNode {
  if (state.connection === 'library') return state.local ? <Badge tone="blue">Using the open file</Badge> : <Badge>Not set up</Badge>;
  return state.libraries.length > 0 ? <Badge tone="green">{plural(state.libraries.length, 'file')}</Badge> : <Badge>Not set up</Badge>;
}

export function StartScreen({ state, onSettings, onContinue, onSample }: StartScreenProps): JSX.Element {
  const folders = configuredSources(state).length;
  return (
    <Screen>
      <section className="welcome-backdrop shrink-0 min-h-[320px] flex flex-col items-center justify-center gap-5 px-6 py-14 rounded-dialog bg-welcome text-on-welcome text-center">
        <h1 className="text-display font-semibold max-sm:text-heading">Match Figma to your code</h1>
        <p className="text-lead max-w-[560px]">Link one Figma component to its iOS, Android and web code, see every difference, then update your variables and get a report.</p>
        <div className="flex flex-wrap justify-center gap-2">
          {folders > 0 && libraryLoaded(state) && <Button className="bg-on-welcome" onClick={onContinue}>Continue</Button>}
          <Button className="bg-on-welcome" icon={<LineIcon name="gear" />} disabled={!state.hydrated} onClick={onSettings}>Open settings</Button>
          {onSample && folders === 0 && <Button className="bg-on-welcome" disabled={!state.hydrated} onClick={onSample}>Use sample data</Button>}
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <Text as="h2" variant="lead" weight="semibold">Set up once, in settings</Text>
        <div className="flex gap-4 max-sm:flex-col">
          <SetupCard icon="folder" title="Source code" badge={folders > 0 ? <Badge tone="green">{plural(folders, 'folder')}</Badge> : <Badge>Not set up</Badge>}>
            Add your iOS, Android and web folders. Each folder becomes one Figma mode.
          </SetupCard>
          <SetupCard icon="swatches" title="Figma libraries" badge={libraryBadge(state)}>{state.connection === 'library' && state.localError ? `The open file could not be read: ${state.localError}` : 'Connect the files that hold your components and variables.'}</SetupCard>
        </div>
      </section>
    </Screen>
  );
}
