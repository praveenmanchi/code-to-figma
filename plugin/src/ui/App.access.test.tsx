// Where the focus goes and what is said when the screens change.
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import type { Bridge } from './bridge';
import { sampleFolders } from './dev/demoCode';
import { DEMO_SCENE } from './dev/demoScene';
import { createMockBridge } from './dev/mockMain';
import { demoState } from './testing/demoView';

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const title = (name: string) => screen.findByRole('heading', { level: 1, name }, { timeout: 5000 });
const announcer = (): Element => document.querySelector('[data-announcer]')!;

/** Everything the announcer says, in order. */
function listen(): string[] {
  const said: string[] = [];
  new MutationObserver(() => { const text = announcer().textContent; if (text) said.push(text); }).observe(announcer(), { childList: true, subtree: true, characterData: true });
  return said;
}
const start = async (step: 1 | 3, bridge = createMockBridge(0, DEMO_SCENE)): Promise<void> => {
  const state = await demoState();
  render(<App bridge={bridge} initial={{ ...state, step, hydrated: true }} />);
};
async function toUpdate(): Promise<void> {
  click('Open Button');
  await title('Button');
  await screen.findByRole('button', { name: 'Background, Android: blue/500' });
  click('Match all to code');
  click('Update variables');
  await screen.findByRole('radio', { name: /button-code-sync/ });
}
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('the focus', () => {
  it('goes to the title of every new screen, but not on the first load', async () => {
    render(<App bridge={createMockBridge(0, DEMO_SCENE)} samples={sampleFolders} />);
    await screen.findByText('Using the open file');
    expect(document.body).toHaveFocus();
    click('Use sample data');
    expect(await title('Settings')).toHaveFocus();
    await waitFor(() => expect(screen.getByLabelText('Figma mode for Shop')).toHaveDisplayValue('Shop'));
    click('Save settings');
    expect(await title('Ready to scan')).toHaveFocus();
    const said = listen();
    click('Scan components');
    expect(await title('Components in your code')).toHaveFocus();
    await waitFor(() => expect(said).toEqual(['Scanning 4 folders', 'Scan done, 6 components found']));
    // The logo stays on the screen, but it was what opened the other one.
    screen.getByRole('button', { name: 'Code to Figma, start' }).focus();
    click('Code to Figma, start');
    expect(await title('Match Figma to your code')).toHaveFocus();
    click('Continue');
    expect(await title('Components in your code')).toHaveFocus();
  });

  it('stays where the user went while a scan was running', async () => {
    await start(3);
    click('Open Button');
    await title('Button');
    const help = screen.getByRole('button', { name: 'Help' });
    help.focus();
    // Going on without a press on Help, as the end of a scan does.
    fireEvent.click(screen.getByRole('button', { name: /All components/ }));
    await title('Components in your code');
    expect(help).toHaveFocus();
  });

  it('is on the title while a scan runs', async () => {
    const state = await demoState();
    render(<App bridge={createMockBridge(0, DEMO_SCENE)} initial={{ ...state, step: 2, hydrated: true, sources: state.sources.map((s) => ({ ...s, read: () => new Promise<never>(() => undefined) })) }} />);
    screen.getByRole('button', { name: 'Scan components' }).focus();
    click('Scan components');
    expect(await title('Scanning your code')).toHaveFocus();
  });

  it('stays on Scan again until the scan is done, and after it', async () => {
    const state = await demoState();
    let fail: (e: Error) => void = () => undefined;
    const reads = state.sources.map((s) => ({ ...s, read: s.id === 'ios' ? () => new Promise<never>((_, reject) => { fail = reject; }) : undefined }));
    render(<App bridge={createMockBridge(0, DEMO_SCENE)} initial={{ ...state, step: 3, hydrated: true, sources: reads }} />);
    const again = screen.getByRole('button', { name: 'Scan again' });
    again.focus();
    click('Scan again');
    expect(again).toHaveAttribute('aria-busy', 'true');
    // A browser takes the focus from a button that is switched off; jsdom does not.
    expect(again).toBeEnabled();
    expect(again).toHaveFocus();
    await act(async () => fail(new Error('Folder is gone')));
    // The failure is explained on the Scan screen.
    expect(await title('Ready to scan')).toHaveFocus();
  });

  it('is on the title after an update, which is not said a second time', async () => {
    await start(3);
    await toUpdate();
    const said = listen();
    const dialog = within(screen.getByRole('dialog'));
    const live = dialog.getAllByRole('status').find((s) => s.textContent === '')!;
    const heard: string[] = [];
    new MutationObserver(() => heard.push(live.textContent ?? '')).observe(live, { childList: true, characterData: true, subtree: true });
    click('Update and create report');
    expect(await title('Variables updated and report created')).toHaveFocus();
    expect(heard).toContain('Updating 11 values. This cannot be stopped once it has started.');
    await act(async () => { await Promise.resolve(); });
    expect(said).toEqual([]);
    click('Open report');
    expect(await title('Button')).toHaveFocus();
    click('Back to the update');
    expect(await title('Variables updated and report created')).toHaveFocus();
    expect(said).toEqual([]);
  });

  it('is told of an update while the user is on the canvas, once', async () => {
    await start(3);
    await toUpdate();
    const said = listen();
    click('Update and create report');
    vi.spyOn(document, 'hasFocus').mockReturnValue(false);
    await title('Variables updated and report created');
    await waitFor(() => expect(said).toEqual(['Variables updated and report created']));
    click('Open report');
    click('Back to the update');
    await title('Variables updated and report created');
    expect(said).toEqual(['Variables updated and report created']);
  });
});

describe('Continue on Start', () => {
  it('goes back to the open component instead of scanning again', async () => {
    await start(3);
    click('Open Button');
    await title('Button');
    click('Code to Figma, start');
    await title('Match Figma to your code');
    click('Code to Figma, start');
    click('Continue');
    expect(await title('Button')).toBeInTheDocument();
  });
  it('goes to the components when no component was open', async () => {
    await start(1);
    click('Continue');
    expect(await title('Components in your code')).toBeInTheDocument();
  });
});

describe('inside Figma', () => {
  it('has a button that changes the size of the window', async () => {
    vi.stubGlobal('parent', {});
    const bridge = createMockBridge(0, DEMO_SCENE);
    const request = vi.spyOn(bridge, 'request');
    await start(1, bridge as Bridge);
    await act(async () => click(/^Window size/));
    expect(request).toHaveBeenCalledWith('ui:resize', expect.objectContaining({ width: expect.any(Number), height: expect.any(Number) }));
    expect(screen.getByTestId('resize-handle')).toBeInTheDocument();
  });
});
