// Code folders in Settings: where the focus goes after adding and removing, and the wrong-folder warning.
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEMO_SCENE } from '../dev/demoScene';
import { createMockBridge } from '../dev/mockMain';
import { AppProvider } from '../state/AppContext';
import type { AppState } from '../state/reducer';
import { demoState } from '../testing/demoView';
import { useWorkflow } from '../workflow/useWorkflow';
import { SettingsScreen } from './SettingsScreen';

function Host() {
  return <SettingsScreen api={useWorkflow().builder} onCancel={vi.fn()} onSave={vi.fn()} />;
}
async function open(change: (state: AppState) => AppState = (s) => s): Promise<void> {
  const state = change(await demoState());
  render(<AppProvider bridge={createMockBridge(0, DEMO_SCENE)} initial={state}><Host /></AppProvider>);
  await screen.findAllByText(DEMO_SCENE.fileName);
}
const button = (name: string) => screen.getByRole('button', { name });
const click = (name: string) => fireEvent.click(button(name));

describe('the keyboard focus', () => {
  it('goes to the new folder, and back to the button when nothing is added', async () => {
    await open();
    click('Add code folder');
    fireEvent.click(button('Cancel adding a folder'));
    expect(button('Add code folder')).toHaveFocus();
    click('Add code folder');
    fireEvent.change(screen.getByLabelText('Folder name'), { target: { value: 'Outlet' } });
    click('Add');
    expect(button('Choose folder for Outlet')).toHaveFocus();
  });

  it('goes to the next folder, then to "Add code folder", when one is removed', async () => {
    await open((s) => ({ ...s, sources: [...s.sources, { id: 'web-3', platform: 'web', label: 'Outlet', state: { status: 'empty' } }] }));
    click('Remove Shop');
    expect(button('Choose folder for Outlet')).toHaveFocus();
    click('Remove Outlet');
    expect(button('Add code folder')).toHaveFocus();
  });

  it('stays on the row when only its folder is cleared', async () => {
    await open();
    click('Remove iOS');
    expect(button('Choose folder for iOS')).toHaveFocus();
  });

  it('goes back to "Add Figma file" when no file is added', async () => {
    await open();
    click('Add Figma file');
    fireEvent.click(button('Cancel adding a file'));
    expect(button('Add Figma file')).toHaveFocus();
  });
});

describe('a folder with other code than expected', () => {
  it('asks to check the folder instead of calling it connected', async () => {
    await open((s) => ({ ...s, sources: s.sources.map((o) => (o.id === 'ios' && o.state.status === 'ready' ? { ...o, state: { ...o.state, looksLike: 'android' } } : o)) }));
    const row = within(button('Change folder for iOS').closest('li')!);
    expect(row.getByText('Check folder')).toBeInTheDocument();
    expect(row.queryByText('Connected')).toBeNull();
    expect(row.getByText('This folder looks like Android code, not iOS.')).toBeInTheDocument();
    expect(screen.getAllByText('Connected')).toHaveLength(3);
  });
});
