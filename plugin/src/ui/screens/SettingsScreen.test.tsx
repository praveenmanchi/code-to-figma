import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMockBridge } from '../dev/mockMain';
import { DEMO_SCENE } from '../dev/demoScene';
import type { LibraryFile } from '../../shared/types';
import { AppProvider, useApp } from '../state/AppContext';
import { initialState } from '../state/reducer';
import type { AppState } from '../state/reducer';
import { demoState } from '../testing/demoView';
import { useWorkflow } from '../workflow/useWorkflow';
import { readiness, SettingsScreen } from './SettingsScreen';

const service = vi.hoisted(() => ({ checkToken: vi.fn(), fetchLibrary: vi.fn() }));
vi.mock('../services/libraries', async (original) => ({ ...(await original<typeof import('../services/libraries')>()), ...service }));

const URL = 'https://www.figma.com/design/KEY/Icons';
const linked: LibraryFile = { key: 'KEY', url: URL, name: 'Icons', role: 'components', componentCount: 3, components: [] };

let current: AppState;
function Host() {
  const { builder } = useWorkflow();
  current = useApp().state;
  return <SettingsScreen api={builder} onCancel={vi.fn()} onSave={vi.fn()} />;
}
async function open(state: AppState = initialState): Promise<void> {
  render(<AppProvider bridge={createMockBridge(0, DEMO_SCENE)} initial={state}><Host /></AppProvider>);
  await screen.findByText(DEMO_SCENE.fileName);
}
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

beforeEach(() => { service.checkToken.mockReset(); service.fetchLibrary.mockReset(); });

describe('code folders', () => {
  it('adds a named folder, takes files for it and removes it', async () => {
    await open();
    click('Add code folder');
    type('Folder name', 'Shop');
    click('Add');
    const file = new File(['x'], 'A.tsx');
    Object.defineProperty(file, 'webkitRelativePath', { value: 'acme-shop/A.tsx' });
    fireEvent.change(screen.getByLabelText('Folder for Shop'), { target: { files: [file] } });
    expect(screen.getByText('acme-shop')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Change folder for Shop' })).toBeInTheDocument();
    expect(screen.getByText('1 folder and 1 Figma file are ready.')).toBeInTheDocument();
    click('Remove Shop');
    expect(screen.queryByText('acme-shop')).toBeNull();
  });

  it('takes a dropped folder', async () => {
    await open();
    const row = screen.getByText('Android', { selector: 'span' }).closest('li')!;
    fireEvent.dragOver(row);
    fireEvent.drop(row, { dataTransfer: { items: [{ webkitGetAsEntry: () => ({ name: 'acme-android', isDirectory: true }) }] } });
    expect(screen.getByText('acme-android')).toBeInTheDocument();
  });

  it('does not take the focus when it opens', async () => {
    await open(await demoState());
    expect(document.body).toHaveFocus();
  });

  it('names a new mode, or goes back without one', async () => {
    await open(await demoState());
    const select = () => screen.getByLabelText('Figma mode for Shop');
    fireEvent.change(select(), { target: { value: 'new-mode' } });
    fireEvent.keyDown(screen.getByLabelText('New mode name: Figma mode for Shop'), { key: 'Escape' });
    expect(select()).toHaveFocus();
    expect(select()).toHaveDisplayValue('Shop');
    fireEvent.change(select(), { target: { value: 'new-mode' } });
    type('New mode name: Figma mode for Shop', 'Promo');
    click('Use');
    expect(select()).toHaveDisplayValue('Promo (new)');
    fireEvent.change(select(), { target: { value: '' } });
    expect(current.sourceModes['web-2']).toBeUndefined();
  });
});

describe('Figma files', () => {
  it('checks the token and lets a wrong one be corrected at once', async () => {
    await open();
    service.checkToken.mockRejectedValueOnce(new Error('nope')).mockResolvedValueOnce({ handle: 'D' });
    type('Figma access token', 'figd_wrong');
    click('Check');
    expect(await screen.findByText('This token does not work')).toBeInTheDocument();
    expect(screen.getByLabelText('Figma access token')).toBeEnabled();
    type('Figma access token', 'figd_right');
    click('Check');
    expect(await screen.findByText('Token valid')).toBeInTheDocument();
    expect(screen.getByLabelText('Figma access token')).toBeDisabled();
    click('Replace');
    expect(screen.getByLabelText('Figma access token')).toBeEnabled();
  });

  it('links a file, reads from it, syncs and removes it', async () => {
    await open({ ...initialState, token: 'figd_x' });
    click('Add Figma file');
    service.fetchLibrary.mockRejectedValueOnce(new Error('No such file')).mockResolvedValue(linked);
    type('Figma file link', URL);
    click('Add');
    expect(await screen.findByText('That did not work')).toBeInTheDocument();
    click('Add');
    expect(await screen.findByRole('button', { name: 'Sync Icons' })).toBeInTheDocument();
    expect(current.connection).toBe('rest');
    click('Sync Icons');
    await waitFor(() => expect(service.fetchLibrary).toHaveBeenCalledTimes(3));
    fireEvent.click(within(screen.getByRole('radiogroup', { name: 'Read from' })).getByRole('radio', { name: 'Open file' }));
    expect(current.connection).toBe('library');
    fireEvent.click(screen.getByRole('radio', { name: 'Linked files' }));
    click('Remove Icons');
    expect(current.libraries).toEqual([]);
  });

  it('syncs the open file and changes the collection', async () => {
    await open(await demoState());
    const before = current.localReads;
    await act(async () => { click('Sync the open file'); });
    await waitFor(() => expect(current.localReads).toBeGreaterThan(before));
    const primitives = DEMO_SCENE.catalog.collections[0];
    type('Variable collection', primitives.id);
    expect(current.modeCollectionId).toBe(primitives.id);
  });
});

describe('slow answers from Figma', () => {
  it('does not accept a token that was not the one checked', async () => {
    await open();
    let accept: (v: { handle: string }) => void = () => undefined;
    service.checkToken.mockReturnValueOnce(new Promise((resolve) => { accept = resolve; }));
    type('Figma access token', 'figd_a');
    click('Check');
    expect(screen.getByLabelText('Figma access token')).toHaveAttribute('readonly');
    type('Figma access token', 'figd_b');
    await act(async () => { accept({ handle: 'D' }); });
    expect(screen.queryByText('Token valid')).toBeNull();
  });

  it('keeps a file removed when its sync ends later', async () => {
    render(<AppProvider bridge={createMockBridge(0, DEMO_SCENE)} initial={{ ...initialState, token: 'figd_x', connection: 'rest', libraries: [linked] }}><Host /></AppProvider>);
    await waitFor(() => expect(current.hydrated).toBe(true));
    let finish: (f: LibraryFile) => void = () => undefined;
    service.fetchLibrary.mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }));
    click('Sync Icons');
    click('Remove Icons');
    await act(async () => { finish(linked); });
    expect(current.libraries).toEqual([]);
  });
});

describe('readiness', () => {
  it('names the first thing that is missing', async () => {
    expect(readiness(initialState)).toBe('Add at least one code folder.');
    expect(readiness({ ...(await demoState()), local: undefined })).toBe('Connect a Figma file.');
  });
});
