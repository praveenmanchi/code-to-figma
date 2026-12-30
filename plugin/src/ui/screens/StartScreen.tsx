import type { ReactNode } from 'react';
import { Badge, KeyButton, LineIcon, Screen, Text, WelcomeBanner } from '../components';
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

function SetupItem({ icon, title, badge, children }: { icon: LineIconName; title: string; badge: ReactNode; children: string }) {
  return (
    <div className="ticks flex-1 flex items-start gap-4 p-5">
      <LineIcon name={icon} size={20} className="mt-0.5 text-subtle" />
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2"><Text as="h3" variant="lead" weight="medium">{title}</Text>{badge}</div>
        <Text as="p" tone="subtle" className="max-w-[48ch]">{children}</Text>
      </div>
    </div>
  );
}

function libraryBadge(state: AppState): ReactNode {
  if (state.connection === 'library') return state.local ? <Badge tone="blue">Using the open file</Badge> : <Badge>Not set up</Badge>;
  return state.libraries.length > 0 ? <Badge tone="green">{plural(state.libraries.length, 'file')}</Badge> : <Badge>Not set up</Badge>;
}

/** The streams of the banner until folders are added. */
const EXAMPLES = ['iOS', 'Android', 'Web'];

export function StartScreen({ state, onSettings, onContinue, onSample }: StartScreenProps): JSX.Element {
  const sources = configuredSources(state);
  const folders = sources.length;
  const ready = folders > 0 && libraryLoaded(state);
  return (
    <Screen onboarding>
      <WelcomeBanner
        title="Match Figma to your code" sources={folders > 0 ? sources.map((s) => s.label) : EXAMPLES}
        actions={(
          <>
            {ready && <KeyButton primary onClick={onContinue}>Continue</KeyButton>}
            <KeyButton primary={!ready} icon={<LineIcon name="gear" />} disabled={!state.hydrated} onClick={onSettings}>Open settings</KeyButton>
            {onSample && folders === 0 && <KeyButton disabled={!state.hydrated} onClick={onSample}>Use sample data</KeyButton>}
          </>
        )}
      >
        Link one Figma component to its iOS, Android and web code, see every difference, then update your variables and get a report.
      </WelcomeBanner>
      <section className="flex flex-col gap-4 pt-2">
        <Text as="h2" variant="stat">Set up once, in settings</Text>
        <div className="flex gap-6 max-sm:flex-col max-sm:gap-4">
          <SetupItem icon="folder" title="Source code" badge={folders > 0 ? <Badge tone="green">{plural(folders, 'folder')}</Badge> : <Badge>Not set up</Badge>}>
            Add your iOS, Android and web folders. Each folder can be matched to a Figma mode.
          </SetupItem>
          <SetupItem icon="swatches" title="Figma libraries" badge={libraryBadge(state)}>{state.connection === 'library' && state.localError ? `The open file could not be read: ${state.localError}` : 'Connect the files that hold your components and variables.'}</SetupItem>
        </div>
      </section>
    </Screen>
  );
}
