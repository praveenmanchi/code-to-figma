// Opening the plugin again when something changed in between, in another Figma file.
import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { Bridge } from './bridge';
import { App } from './App';
import { sampleFolders } from './dev/demoCode';
import { DEMO_SCENE } from './dev/demoScene';
import { createMockBridge } from './dev/mockMain';
import { parseSetup } from './state/savedSetup';

const LIBRARY = { key: 'L', url: 'https://www.figma.com/design/L', name: 'Other library', role: 'both' };
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }));
const heading = (name: string) => screen.findByRole('heading', { name, level: 1 });
const setupIn = (store: Map<string, unknown>) => parseSetup(store.get('c2f.file.mock'));

/** A store with four folders set up and scanned. */
async function savedStore(): Promise<Map<string, unknown>> {
  const store = new Map<string, unknown>();
  const { unmount } = render(<App bridge={createMockBridge(0, DEMO_SCENE, store)} samples={sampleFolders} />);
  await screen.findByText('Using the open file');
  click('Use sample data');
  await waitFor(() => expect(screen.getByLabelText('Figma mode for Shop')).toHaveDisplayValue('Shop'));
  click('Save settings');
  await heading('Ready to scan');
  click('Scan components');
  await heading('Components in your code');
  await waitFor(() => expect(setupIn(store)?.mappings.length).toBeGreaterThan(0));
  await waitFor(() => expect(JSON.stringify(store.get('c2f.sources'))).toContain('acme-shop'));
  unmount();
  // A copy: the closed plugin may still be saving, which must not reach the one that is opened next.
  return new Map(store);
}

describe('opening the plugin again', () => {
  it('keeps the modes and links when another Figma file is compared with other files', async () => {
    const store = await savedStore();
    const before = setupIn(store);
    store.set('c2f.connectionMode', 'rest');
    store.set('c2f.libraries', [LIBRARY]);
    store.set('c2f.variablesFileKey', 'L');
    render(<App bridge={createMockBridge(0, DEMO_SCENE, store)} />);
    await heading('Components in your code');
    click('Open Button');
    await waitFor(() => expect(setupIn(store)?.openId).toBe('button'));
    expect(Object.keys(before?.sourceModes ?? {})).toHaveLength(4);
    expect(setupIn(store)?.sourceModes).toEqual(before?.sourceModes);
    expect(setupIn(store)?.connection).toBe('library');
    expect(setupIn(store)?.mappings.map((m) => m.figma?.key)).toEqual(before?.mappings.map((m) => m.figma?.key));
  }, 20_000);

  it('does not remember a Figma file that is only looked at', async () => {
    const store = await savedStore();
    store.delete('c2f.file.mock');
    render(<App bridge={createMockBridge(0, DEMO_SCENE, store)} />);
    await heading('Components in your code');
    await new Promise((r) => setTimeout(r, 50));
    expect(store.has('c2f.file.mock')).toBe(false);
    click('Open Button');
    await waitFor(() => expect(store.has('c2f.file.mock')).toBe(true));
  }, 20_000);

  it('shows a folder added in another Figma file when Settings open', async () => {
    const store = await savedStore();
    const all = store.get('c2f.sources') as { version: number; sources: { id: string }[] };
    store.set('c2f.sources', { ...all, sources: all.sources.filter((s) => s.id !== 'web-2') });
    render(<App bridge={createMockBridge(0, DEMO_SCENE, store)} />);
    await heading('Components in your code');
    store.set('c2f.sources', all);
    click('Settings');
    expect(await screen.findByRole('button', { name: 'Remove Shop' })).toBeInTheDocument();
    click('Cancel');
    await heading('Components in your code');
    expect(store.get('c2f.sources')).toEqual(all);
    click('Settings');
    fireEvent.click(await screen.findByRole('button', { name: 'Remove Shop' }));
    click('Save settings');
    await waitFor(() => expect(store.has('c2f.code.web-2')).toBe(false));
    await waitFor(() => expect(JSON.stringify(store.get('c2f.sources'))).not.toContain('Shop'));
  }, 20_000);

  it('links the Figma components when Settings are cancelled while the open file is being read', async () => {
    const store = await savedStore();
    store.delete('c2f.file.mock');
    const mock = createMockBridge(0, DEMO_SCENE, store);
    let read: () => void = () => undefined;
    const wait = new Promise<void>((resolve) => { read = resolve; });
    const slow = { ...mock, request: async (type, payload, ms) => { if (type === 'library:local-summary') await wait; return mock.request(type, payload, ms); } } as Bridge;
    render(<App bridge={slow} />);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Settings' })).toBeEnabled());
    await waitFor(() => { click('Settings'); expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument(); });
    read();
    await screen.findByText(/Acme DS/);
    click('Cancel');
    await heading('Components in your code');
    click('Open Button');
    await waitFor(() => expect(setupIn(store)?.mappings.every((m) => m.figma)).toBe(true));
  }, 20_000);

  it('does not get stuck when Settings are saved while the open file is still being read', async () => {
    const store = await savedStore();
    const mock = createMockBridge(0, DEMO_SCENE, store);
    const slow = { ...mock, request: (type, payload, ms) => (type === 'library:local-summary' ? new Promise(() => undefined) : mock.request(type, payload, ms)) } as Bridge;
    render(<App bridge={slow} />);
    await heading('Opening your last setup');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Settings' })).toBeEnabled());
    click('Settings');
    click('Save settings');
    fireEvent.click(await screen.findByRole('button', { name: /Settings/ }));
    click('Cancel');
    await waitFor(() => expect(screen.queryByText('Opening your last setup')).toBeNull());
  }, 20_000);
});
