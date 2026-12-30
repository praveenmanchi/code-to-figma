// The detailed report on the sample data, from the button to what is sent to Figma.
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReportPayload } from '../../../shared/spec';
import { App } from '../../App';
import { BridgeTimeout } from '../../bridge';
import type { Bridge } from '../../bridge';
import { DEMO_SCENE } from '../../dev/demoScene';
import { createMockBridge } from '../../dev/mockMain';
import * as specRender from '../../lib/specRender';
import type { AppState } from '../../state/reducer';
import { demoState } from '../../testing/demoView';
import { collectionsOf } from '../useCatalog';

const drawn = { png: new Uint8Array([1]), width: 1, height: 1, image: {} as ImageData };
beforeEach(() => { vi.restoreAllMocks(); vi.spyOn(specRender, 'renderSpec').mockResolvedValue(drawn); });

type Answer = (type: string, payload: never) => unknown;
function bridgeWith(answer: Answer): Bridge & { readonly sent: ReportPayload[] } {
  const mock = createMockBridge(0, DEMO_SCENE);
  const sent: ReportPayload[] = [];
  const request = ((type: never, payload: never, ...rest: []) => {
    if (type === 'report:place') sent.push(payload);
    const own = answer(type, payload);
    return own === undefined ? mock.request(type, payload, ...rest) : Promise.resolve(own);
  }) as Bridge['request'];
  return { ...mock, request, sent };
}
const PLACED: Answer = (t, p) => (t === 'report:place' ? { pageId: '1:1', frameIds: [`f${(p as ReportPayload).options.placedIds?.length ?? 0}`] } : undefined);
const whole = (sent: readonly ReportPayload[]): ReportPayload => ({ ...sent[0], frames: sent.flatMap((p) => p.frames ?? []) });
const dialog = () => within(screen.getByRole('dialog'));
const create = () => fireEvent.click(dialog().getByRole('button', { name: 'Create report' }));
const show = (bridge: Bridge, state: AppState) => render(<App bridge={bridge} initial={{ ...state, step: 3 }} />);
const cellTexts = (p: ReportPayload, frame: number, table: string) => p.frames![frame].tables!.find((t) => t.title.startsWith(table))!.rows.map((r) => r.map((c) => c.text));

async function openButton(): Promise<void> {
  fireEvent.click(await screen.findByRole('button', { name: 'Open Button' }));
  await screen.findByRole('region', { name: 'All variables of this component' });
}

describe('Create report', () => {
  it('reports on every component, with the matrix first', async () => {
    const bridge = bridgeWith(PLACED);
    show(bridge, await demoState());
    await screen.findByRole('button', { name: 'Open Button' });
    fireEvent.click(screen.getByRole('button', { name: 'Create report' }));
    create();
    expect(await screen.findByText('7 frames added to the Audits page and selected.')).toBeInTheDocument();
    expect(bridge.sent.every((p) => p.frames!.length === 1)).toBe(true);
    expect(bridge.sent[0].options).toMatchObject({ pageName: 'Audits', reusePage: true });
    // One by one to the page of the first, and all selected at the end.
    expect(bridge.sent[6].options).toMatchObject({ pageId: '1:1', placedIds: ['f0', 'f1', 'f2', 'f3', 'f4', 'f5'] });
    expect(bridge.sent.map((p) => p.options.more)).toEqual([true, true, true, true, true, true, false]);
    const payload = whole(bridge.sent);
    expect(payload.frames!.map((f) => f.title)).toEqual(['All components', 'Button', 'Card', 'Chip', 'TextField', 'Toggle', 'Badge']);
    expect(cellTexts(payload, 0, 'Component matrix').find((r) => r[0] === 'Badge')).toEqual(['Badge', 'Yes', 'Missing', 'Yes', 'Missing', 'Yes']);
    const pictures = payload.frames![1].galleries![0].rows;
    expect(pictures.map((row) => row.map((p) => p.label))).toEqual([['Figma · iOS', 'Figma · Android', 'Figma · Web', 'Figma · Shop'], ['Code · iOS', 'Code · Android', 'Code · Web', 'Code · Shop']]);
    expect(pictures.flat().every((p) => p.png)).toBe(true);
    expect(cellTexts(payload, 1, 'Not found in code')[0][0]).toBe('gray/300');
    fireEvent.click(dialog().getAllByRole('button', { name: 'Close' })[1]);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('reports on the open component only, with the planned changes, on the current page', async () => {
    const bridge = bridgeWith(PLACED);
    show(bridge, await demoState());
    await openButton();
    fireEvent.click(screen.getByRole('button', { name: 'Match all to code' }));
    fireEvent.click(screen.getByRole('button', { name: 'Create report' }));
    fireEvent.change(dialog().getByLabelText('Add to page'), { target: { value: 'current' } });
    create();
    expect(await screen.findByText('1 frame added to the current page and selected.')).toBeInTheDocument();
    const [payload] = bridge.sent;
    expect(payload.options.currentPage).toBe(true);
    expect(payload.frames!.map((f) => f.title)).toEqual(['Button']);
    // Compared with Figma as it is, not with the edits.
    expect(cellTexts(payload, 0, 'Differences').length).toBeGreaterThan(0);
    expect(cellTexts(payload, 0, 'Planned changes')).toHaveLength(11);
  });

  it('draws what Figma cannot export, and lists what cannot be compared', async () => {
    const bridge = bridgeWith((t, p) => {
      if (t === 'figma:render') return Promise.reject(new Error('Export failed'));
      return PLACED(t, p);
    });
    const state = await demoState();
    show(bridge, { ...state, mappings: state.mappings.map((m) => (m.name === 'Chip' ? { ...m, figma: undefined, figmaOrigin: 'manual' as const } : m)) });
    await screen.findByRole('button', { name: 'Open Button' });
    fireEvent.click(screen.getByRole('button', { name: 'Create report' }));
    create();
    await screen.findByText('The report is in Figma');
    const payload = whole(bridge.sent);
    expect(cellTexts(payload, 0, 'Not compared')).toEqual([['Chip', 'It has no Figma component.']]);
    expect(payload.frames![1].galleries![0].rows[0][0].caption).toContain('Drawn from its values. Export failed');
  });

  it('says why it was not created, and lets the user try again', async () => {
    vi.mocked(specRender.renderSpec).mockRejectedValue(new Error('No canvas'));
    const bridge = bridgeWith((t) => (t === 'report:place' ? Promise.reject(new Error('The file is read only')) : undefined));
    show(bridge, await demoState());
    await openButton();
    fireEvent.click(screen.getByRole('button', { name: 'Create report' }));
    create();
    expect(await screen.findByText('The file is read only')).toBeInTheDocument();
    expect(bridge.sent[0].frames![0].galleries![0].rows.flat().slice(-1)[0]).toMatchObject({ caption: 'No picture could be made. No canvas' });
    await waitFor(() => expect(dialog().getByRole('button', { name: 'Create report' })).toBeEnabled());
  });
});

describe('a report that stops halfway', () => {
  const stopAt = (n: number, error: Error): Answer => {
    let calls = 0;
    return (t, p) => {
      if (t !== 'report:place') return undefined;
      calls += 1;
      return calls === n ? Promise.reject(error) : PLACED(t, p);
    };
  };
  const all = async (bridge: Bridge) => {
    show(bridge, await demoState());
    await screen.findByRole('button', { name: 'Open Button' });
    fireEvent.click(screen.getByRole('button', { name: 'Create report' }));
    create();
  };
  it('says how much is in Figma', async () => {
    await all(bridgeWith(stopAt(3, new Error('Out of memory'))));
    expect(await screen.findByText('The report is not complete')).toBeInTheDocument();
    expect(screen.getByText('Out of memory. 2 of 7 frames were added before that. Delete them, if they are still there, before you try again.')).toBeInTheDocument();
  });
  it('says that a late part can still appear', async () => {
    await all(bridgeWith(stopAt(1, new BridgeTimeout('late'))));
    expect(await screen.findByText('Figma did not answer in time, so the last part can still appear. Look at the page before you try again.')).toBeInTheDocument();
    expect(screen.getByText('Figma has not answered yet')).toBeInTheDocument();
  });
  it('is not made without the variables', async () => {
    const bridge = bridgeWith((t) => (t === 'variables:catalog' ? Promise.reject(new Error('Too many variables')) : undefined));
    await all(bridge);
    expect(await screen.findByText('The report was not created')).toBeInTheDocument();
    expect(dialog().getByText('Too many variables')).toBeInTheDocument();
    expect(bridge.sent).toEqual([]);
  });
});

describe('a report that is stopped', () => {
  it('ends after the frame that is being added', async () => {
    let answer: () => void = () => undefined;
    const held = new Promise<void>((resolve) => { answer = resolve; });
    const mock = bridgeWith(PLACED);
    const bridge = { ...mock, request: (async (t: never, p: never) => {
      const placed = await mock.request(t, p);
      if (t === 'report:place' && mock.sent.length === 2) await held;
      return placed;
    }) as Bridge['request'] };
    show(bridge, await demoState());
    await screen.findByRole('button', { name: 'Open Button' });
    fireEvent.click(screen.getByRole('button', { name: 'Create report' }));
    create();
    await screen.findByText('Adding Button to Figma (2 of 7)…');
    fireEvent.click(dialog().getByRole('button', { name: 'Stop after this frame' }));
    answer();
    expect(await screen.findByText('The report was stopped')).toBeInTheDocument();
    expect(screen.getByText(/^2 of 7 frames were added to the Audits page\./)).toBeInTheDocument();
    expect(mock.sent.filter((p) => p.frames!.length > 0)).toHaveLength(2);
    // Nothing more is added: the last message only ends the undo step.
    expect(mock.sent.slice(2)).toMatchObject([{ frames: [], options: { pageId: '1:1', placedIds: ['f0', 'f1'], more: false } }]);
  });
  it('adds nothing when it is stopped while the components are read', async () => {
    const mock = bridgeWith(PLACED);
    let answer: () => void = () => undefined;
    const held = new Promise<void>((resolve) => { answer = resolve; });
    const state = await demoState();
    const bridge = { ...mock, request: (async (t: never, p: never) => { if (t === 'variables:catalog') await held; return mock.request(t, p); }) as Bridge['request'] };
    show(bridge, state);
    fireEvent.click(await screen.findByRole('button', { name: 'Create report' }));
    create();
    fireEvent.click(dialog().getByRole('button', { name: 'Stop' }));
    answer();
    expect(await screen.findByText('Nothing was added to Figma.')).toBeInTheDocument();
    expect(mock.sent).toEqual([]);
  });
});

describe('without the variables read yet', () => {
  it('uses the collections that are read for the report', async () => {
    const state = await demoState();
    const { catalog } = DEMO_SCENE;
    const names = collectionsOf(catalog, state).map((c) => c.name);
    expect(names).toContain('Platform');
    const remote = { ...catalog.collections[0], id: 'far', remote: true };
    expect(collectionsOf({ ...catalog, collections: [...catalog.collections, remote] }, state).map((c) => c.name)).toEqual(names);
  });
});

describe('on the screens', () => {
  it('filters by the matrix and lists the variables by group', async () => {
    show(bridgeWith(() => undefined), await demoState());
    const matrix = within(await screen.findByRole('region', { name: 'What your folders have in common' }));
    fireEvent.click(matrix.getByRole('button', { name: /Show details/ }));
    expect(matrix.getByText('4 missing: Chip, TextField, Toggle, Badge')).toBeInTheDocument();
    fireEvent.click(matrix.getByRole('button', { name: '2 In all 4 folders' }));
    expect(screen.getAllByRole('rowheader').map((h) => h.getAttribute('title'))).toEqual(['Button', 'Card']);
    fireEvent.click(matrix.getByRole('button', { name: '2 In all 4 folders' }));
    expect(screen.getAllByRole('rowheader')).toHaveLength(6);
    await openButton();
    const inventory = within(screen.getByRole('region', { name: 'All variables of this component' }));
    fireEvent.click(inventory.getByRole('radio', { name: /Missing in Figma/ }));
    expect(inventory.getByText('Suggested name: button/bg/pressed')).toBeInTheDocument();
    fireEvent.click(inventory.getByRole('radio', { name: /Not found in code/ }));
    expect(inventory.getByText('gray/300')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Where this component is' })).toHaveTextContent('Found in 4 of 4 folders');
  });
});
