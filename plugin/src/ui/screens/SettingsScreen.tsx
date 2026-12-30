import { Alert, Button, FooterBar, PageTitle, Screen } from '../components';
import { useLibraries } from '../hooks/useLibraries';
import { useScan } from '../hooks/useScan';
import { plural } from '../lib/diffFormat';
import { useApp } from '../state/AppContext';
import { configuredSources, libraryLoaded } from '../state/reducer';
import type { AppState } from '../state/reducer';
import type { MappingBuilderApi } from '../workflow/types';
import { SettingsLibraries } from './SettingsLibraries';
import { SettingsSources } from './SettingsSources';

export interface SettingsScreenProps {
  api: MappingBuilderApi;
  onCancel: () => void;
  onSave: () => void;
}

/** What the footer says: ready, or the first thing that is missing. */
export function readiness(state: AppState): string {
  const folders = configuredSources(state).length;
  if (folders === 0) return 'Add at least one code folder.';
  if (!libraryLoaded(state)) return 'Connect a Figma file.';
  const files = state.connection === 'library' ? 1 : state.libraries.length;
  return `${plural(folders, 'folder')} and ${plural(files, 'Figma file')} ${folders + files === 1 ? 'is' : 'are'} ready.`;
}

export function SettingsScreen({ api, onCancel, onSave }: SettingsScreenProps): JSX.Element {
  const { state } = useApp();
  const scan = useScan();
  const libs = useLibraries();
  return (
    <Screen
      onboarding
      footer={(
        <FooterBar message={readiness(state)}>
          <Button onClick={onCancel}>Cancel</Button>
          <Button variant="primary" onClick={onSave}>Save settings</Button>
        </FooterBar>
      )}
    >
      <PageTitle title="Settings" subtitle="Choose the code and the Figma files to compare. The plugin remembers this and keeps a copy of your code on this device. Choose a folder again when its code has changed." />
      {state.storageError && <Alert variant="warning" title="Some settings are not saved">{state.storageError}</Alert>}
      <SettingsSources state={state} api={api} scan={scan} />
      <SettingsLibraries api={api} libs={libs} />
    </Screen>
  );
}
