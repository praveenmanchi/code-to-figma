// The whole flow on the sample data, in a large and a small window.
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { parseSetup } from './state/savedSetup';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App, stepAfterSettings } from './App';
import type { Bridge } from './bridge';
import { sampleFolders } from './dev/demoCode';
import { DEMO_SCENE } from './dev/demoScene';
import { createMockBridge } from './dev/mockMain';
import { initialState } from './state/reducer';
import { demoState } from './testing/demoView';

const LARGE = window.innerWidth;
const SMALL = 400;
const resize = (width: number): void => act(() => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width });
  window.dispatchEvent(new Event('resize'));
});
afterEach(() => resize(LARGE));

const button = (name: string | RegExp) => screen.getByRole('button', { name });
const click = (name: string | RegExp) => fireEvent.click(button(name));
const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name }, { timeout: 5000 });
/** The line above the buttons that counts the changes. */
const counts = () => within(screen.getByRole('contentinfo')).getByRole('status');
const failing = (type: string, message: string): Bridge => {
  const bridge = createMockBridge(0, DEMO_SCENE);
  return { ...bridge, request: ((t: never, ...rest: [never]) => (t === type ? Promise.reject(new Error(message)) : bridge.request(t, ...rest))) as Bridge['request'] };
};

async function openSamples(bridge = createMockBridge(0, DEMO_SCENE)): Promise<void> {
  render(<App bridge={bridge} samples={sampleFolders} />);
  await screen.findByText('Using the open file');
  click('Use sample data');
  await screen.findByText('4 folders and 1 Figma file are ready.');
  await waitFor(() => expect(screen.getByLabelText('Figma mode for Shop')).toHaveDisplayValue('Shop'));
}
async function openButton(bridge?: Bridge): Promise<void> {
  await openSamples(bridge);
  click('Save settings');
  await heading('Ready to scan');
  click('Scan components');
  await heading('Components in your code');
  click('Open Button');
  await heading('Button');
}

describe('App', () => {
  it('goes from the start to a report', async () => {
    await openButton();
    const background = await screen.findByRole('button', { name: 'Background, Android: blue/500' });
    expect(counts()).toHaveTextContent('0 values changed. Primary, medium: 11 differ from code. Other variants: 1 more.');
    expect(button('Update variables')).toBeDisabled();

    fireEvent.click(background);
    const picker = screen.getByRole('dialog', { name: 'Background, Android' });
    fireEvent.click(within(picker).getByRole('option', { name: /blue\/550/ }));
    expect(button('Background, Android: blue/550')).toHaveFocus();
    expect(counts()).toHaveTextContent('1 value changed. Primary, medium: 10 differ from code.');

    click('Discard 1 change');
    click('Match all to code');
    expect(counts()).toHaveTextContent('11 values changed. Primary, medium: 0 differ from code. Other variants: 1 differs.');
    click('Update variables');
    expect(await screen.findByText('Sample branches')).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('radio', { name: /spring-refresh/ }));
    click('Update and create report');

    await heading('Variables updated and report created');
    expect(screen.getByText('Simulated update')).toBeInTheDocument();
    expect(screen.getByText(/on the branch spring-refresh/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Open branch' })).toBeNull();
    click('Open report');
    expect(screen.getByText('Preview of the report. It was not added to Figma.')).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Updated variables' })).getAllByRole('listitem')).toHaveLength(11);
    fireEvent.click(screen.getAllByRole('button', { name: /^Back/ })[0]);
    click('Choose another component');
    click('Open Button');
    await waitFor(() => expect(counts()).toHaveTextContent('0 values changed. Primary, medium: 0 differ from code.'));
  });

  it.each(['update', 'report'])('opens the variant that is left from the %s screen', async (from) => {
    await openButton();
    await screen.findByRole('button', { name: 'Background, Android: blue/500' });
    click('Match all to code');
    click('Update variables');
    fireEvent.click(await screen.findByRole('radio', { name: /spring-refresh/ }));
    click('Update and create report');
    await heading('Variables updated and report created');
    if (from === 'report') click('Open report');
    const left = screen.getByRole('region', { name: 'Other variants' });
    const open = within(left).getByRole('button', { name: /^Open Primary, small/ });
    open.focus();
    fireEvent.click(open);
    const title = await heading('Button');
    await waitFor(() => expect(title).toHaveFocus());
    expect(counts()).toHaveTextContent(/^0 values changed\. Primary, small: 1 differs from code\./);
    expect(screen.queryByRole('button', { name: 'Back to the update' })).toBeNull();
  });

  it('shows one mode at a time in a small window', async () => {
    resize(SMALL);
    await openButton();
    fireEvent.click(await screen.findByRole('radio', { name: /^iOS/ }));
    expect(button(/^Background, iOS: /)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Background, Android: / })).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: /^Android/ }));
    fireEvent.click(button('Background, Android: blue/500'));
    fireEvent.click(screen.getByRole('radio', { name: 'Custom value' }));
    const field = screen.getByRole('textbox', { name: 'Custom value: Background, Android' });
    fireEvent.change(field, { target: { value: 'blueish' } });
    click('Use value');
    expect(screen.getByText(/That is not a value/)).toBeInTheDocument();
    fireEvent.change(field, { target: { value: '#1A73E8' } });
    click('Use value');
    expect(button('Background, Android: #1A73E8')).toBeInTheDocument();
    click('Update variables');
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Create a report in Figma' }));
    await screen.findByRole('radio', { name: /button-code-sync/ });
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Update variables' }));
    await heading('Variables updated');
    expect(screen.queryByRole('button', { name: 'Open report' })).toBeNull();
  });

  it('Cancel in Settings undoes what was changed there', async () => {
    await openSamples();
    click('Cancel');
    await heading('Match Figma to your code');
    expect(button('Use sample data')).toBeInTheDocument();
    click('Settings');
    expect(screen.getByText('Add at least one code folder.')).toBeInTheDocument();
    expect(screen.queryByLabelText('Figma mode for Shop')).toBeNull();
  });

  it('keeps the edits and says why when a branch cannot be updated', async () => {
    await openButton(failing('branches:update', 'No edit access'));
    await screen.findByRole('button', { name: 'Background, Android: blue/500' });
    click('Match all to code');
    click('Update variables');
    await screen.findByRole('radio', { name: /button-code-sync/ });
    click('Update and create report');
    expect(await screen.findByText('No edit access')).toBeInTheDocument();
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }));
    expect(counts()).toHaveTextContent('11 values changed.');
  });

  it('cannot update when there are no branches to choose from', async () => {
    await openButton(failing('branches:list', 'Not available'));
    await screen.findByRole('button', { name: 'Background, Android: blue/500' });
    click('Match all to code');
    click('Update variables');
    expect(await screen.findByText('Not available')).toBeInTheDocument();
    expect(button('Update and create report')).toBeDisabled();
  });

  it('previews the changes and the report before anything is sent', async () => {
    const bridge = createMockBridge(0, DEMO_SCENE);
    const request = vi.spyOn(bridge, 'request');
    await openButton(bridge);
    await screen.findByRole('button', { name: 'Background, Android: blue/500' });
    click('Match all to code');
    click('Update variables');
    await screen.findByRole('radio', { name: /spring-refresh/, checked: false });
    fireEvent.click(screen.getByRole('radio', { name: /spring-refresh/ }));
    const modes = within(screen.getByRole('list', { name: 'Preview of the changes' })).getAllByRole('listitem');
    expect(modes.length).toBeGreaterThan(1);
    expect(within(modes[0]).getByText(/^Will match/)).toBeInTheDocument();
    // The focus is lost to the page, as after a click on the title: the dialog still has the keyboard.
    (document.activeElement as HTMLElement).blur();
    fireEvent.keyDown(document.body, { key: 'Tab', shiftKey: true });
    expect(screen.getByRole('dialog')).toContainElement(document.activeElement as HTMLElement);
    click('Preview report');
    const report = screen.getByRole('dialog', { name: 'Report preview' });
    expect(within(report).getByText('Nothing has been updated or added to Figma yet.')).toBeInTheDocument();
    expect(within(report).getByText('spring-refresh')).toBeInTheDocument();
    expect(within(report).getByRole('button', { name: 'Close' })).toHaveFocus();
    expect(within(report).getByRole('region', { name: 'Report preview' })).toHaveAttribute('tabindex', '0');
    fireEvent.click(within(report).getByRole('button', { name: 'Back to the update' }));
    expect(screen.getByRole('radio', { name: /spring-refresh/ })).toBeChecked();
    expect(request.mock.calls.map(([type]) => type)).not.toContain('branches:update');
  });

  it('keeps the preview layout when another component is opened', async () => {
    await openButton();
    fireEvent.click(await screen.findByRole('radio', { name: 'Side by side' }));
    expect(screen.getAllByRole('region', { name: /^(iOS|Android|Web|Shop)$/ })).toHaveLength(4);
    click('All components');
    click('Open Card');
    expect(await screen.findByRole('radio', { name: 'Side by side' })).toBeChecked();
    resize(SMALL);
    fireEvent.change(screen.getByRole('combobox', { name: 'Preview layout' }), { target: { value: 'parts' } });
    expect(screen.getByRole('table', { name: /Parts of the component/ })).toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox', { name: 'Preview layout' }), { target: { value: 'layers' } });
    expect(screen.getByRole('img', { name: /^On top of each other/ })).toBeInTheDocument();
  });

  it('shows when Figma cannot be read', async () => {
    await openButton(failing('figma:inspect', 'The component is gone'));
    expect(await screen.findByText('The component is gone')).toBeInTheDocument();
    expect(button('Try again')).toBeInTheDocument();
  });

  it('opens help and runs the checks', async () => {
    render(<App bridge={createMockBridge(0, DEMO_SCENE)} />);
    click('Help');
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))));
    click('Run checks');
    expect(await screen.findByRole('list', { name: 'Check results' })).toHaveTextContent('Main thread');
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    vi.unstubAllGlobals();
  });

  it('keeps unsaved values when Settings change and are cancelled', async () => {
    await openButton();
    await screen.findByRole('button', { name: 'Background, Android: blue/500' });
    click('Match all to code');
    click('Settings');
    await act(async () => { click('Sync the open file'); });
    click('Cancel');
    await waitFor(() => expect(counts()).toHaveTextContent('11 values changed. Primary, medium: 0 differ from code. Other variants: 1 differs.'));
  });

  it('does not carry values over to another Figma component', async () => {
    await openButton();
    await screen.findByRole('button', { name: 'Background, Android: blue/500' });
    click('Match all to code');
    const choose = (name: RegExp): void => {
      click(/^Figma component for Button/);
      fireEvent.click(within(screen.getByRole('listbox')).getByRole('option', { name }));
    };
    choose(/^Card/);
    await waitFor(() => expect(counts()).toHaveTextContent(/^0 values changed/));
    expect(button('Update variables')).toBeDisabled();
    choose(/^Button/);
    await waitFor(() => expect(counts()).toHaveTextContent(/^11 values changed/));
  });

  it('never leaves a scan hanging when Settings are opened during it', async () => {
    await openSamples();
    click('Save settings');
    await heading('Ready to scan');
    click('Scan components');
    click('Code to Figma, start');
    click('Open settings');
    expect(screen.queryByRole('button', { name: 'Save settings' })).toBeNull();
    await heading('Components in your code');
    expect(button('Settings')).toBeEnabled();
  });

  it('does not pull the user away when a second scan ends', async () => {
    await openButton();
    click(/Components/);
    await heading('Components in your code');
    click('Scan again');
    click('Open Button');
    await waitFor(() => expect(button('Settings')).toBeEnabled(), { timeout: 5000 });
    expect(await heading('Button')).toBeInTheDocument();
  });

  it('opens Settings only once the saved ones were read', async () => {
    const bridge = createMockBridge(0, DEMO_SCENE);
    let read: () => void = () => undefined;
    const waiting = new Promise<void>((resolve) => { read = resolve; });
    const slow = { ...bridge, request: (async (t: never, ...rest: [never]) => { if (t === 'storage:get') await waiting; return bridge.request(t, ...rest); }) as Bridge['request'] };
    render(<App bridge={slow} samples={sampleFolders} />);
    expect(button('Settings')).toBeDisabled();
    expect(button('Open settings')).toBeDisabled();
    await act(async () => read());
    await waitFor(() => expect(button('Open settings')).toBeEnabled());
  });

  it('goes on where it was after the plugin was closed', async () => {
    const store = new Map<string, unknown>();
    const run = () => render(<App bridge={createMockBridge(0, DEMO_SCENE, store)} samples={sampleFolders} />);
    const first = run();
    await screen.findByText('Using the open file');
    click('Use sample data');
    await waitFor(() => expect(screen.getByLabelText('Figma mode for Shop')).toHaveDisplayValue('Shop'));
    expect(store.size).toBe(0);
    click('Save settings');
    await heading('Ready to scan');
    click('Scan components');
    await heading('Components in your code');
    expect(screen.queryByText(/^Using your code from/)).toBeNull();
    click('Open Button');
    await screen.findByRole('button', { name: 'Background, Android: blue/500' });
    click('Match all to code');
    await waitFor(() => expect(parseSetup(store.get('c2f.file.mock'))).toMatchObject({ openId: 'button', edits: expect.objectContaining({}) }));
    await waitFor(() => expect(JSON.stringify(store.get('c2f.sources'))).toContain('"label":"Shop","folder"'));
    first.unmount();

    const second = run();
    await heading('Button');
    await waitFor(() => expect(counts()).toHaveTextContent('11 values changed. Primary, medium: 0 differ from code. Other variants: 1 differs.'));
    click(/All components/);
    expect(await screen.findByText(/^Using your code from/)).toBeInTheDocument();
    click('Settings');
    expect(screen.getByLabelText('Figma mode for Shop')).toHaveDisplayValue('Shop');
    expect(screen.getByText('4 folders and 1 Figma file are ready.')).toBeInTheDocument();
    click('Remove Shop');
    click('Save settings');
    await waitFor(() => expect(store.has('c2f.code.web-2')).toBe(false));
    await waitFor(() => expect(JSON.stringify(store.get('c2f.sources'))).not.toContain('Shop'));
    second.unmount();

    store.delete('c2f.code.ios');
    run();
    expect(await screen.findByText(/The plugin has no copy of/)).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: 'Continue without it' }));
    await heading('Components in your code');
  }, 20_000);

  it('says on the start screen that the open file could not be read', async () => {
    const state = await demoState();
    render(<App bridge={failing('library:local-summary', 'No access')} initial={{ ...state, local: undefined, step: 1, hydrated: true }} />);
    expect(await screen.findByText(/could not be read: No access/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Continue' })).toBeNull();
  });
});

describe('stepAfterSettings', () => {
  it('goes to what is missing, else back to where the user was', async () => {
    const ready = await demoState();
    expect(stepAfterSettings(initialState)).toBe(1);
    expect(stepAfterSettings({ ...ready, step: 4 })).toBe(4);
    expect(stepAfterSettings({ ...ready, step: 1 })).toBe(3);
    expect(stepAfterSettings({ ...ready, step: 1 }, 4)).toBe(4);
    const changed = ready.sources.map((s, i) => (i === 0 ? { ...s, state: { status: 'picked', rootLabel: 'x' } as const } : s));
    expect(stepAfterSettings({ ...ready, step: 4, sources: changed })).toBe(2);
  });
});
