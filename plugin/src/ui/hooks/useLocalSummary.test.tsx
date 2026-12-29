import { describe, expect, it, vi } from 'vitest';
import { waitFor } from '@testing-library/react';
import { loadLocalSummary } from '../services/localSummary';
import { initialState } from '../state/reducer';
import type { Action } from '../state/reducer';
import { createFakeBridge } from '../testing/fakeBridge';
import { renderWorkflow } from '../testing/renderWorkflow';
import { FIXTURE_IOS } from '../testing/fixtureIndexes';

describe('early local summary', () => {
  it('is read on screen 1 in library mode, so masters can be chosen and are suggested there', async () => {
    const { result, bridge } = renderWorkflow(initialState);
    await waitFor(() => expect(result.current.wf.builder.libraryLoaded).toBe(true));
    expect(result.current.app.state.step).toBe(1);
    expect(result.current.wf.builder.figmaComponents.map((c) => c.name)).toContain('Button');
    expect(bridge.calls.filter((c) => c.type === 'library:local-summary')).toHaveLength(1);
    expect(bridge.calls.some((c) => c.type === 'variables:catalog')).toBe(false);
    result.current.app.dispatch({ type: 'source', id: 'ios', state: { status: 'ready', index: FIXTURE_IOS } });
    await waitFor(() => expect(result.current.wf.builder.mappings.find((m) => m.mapping.id === 'button')?.mapping.figma?.name).toBe('Button'));
  });

  it('keeps the reason when the file cannot be read, without asking again', async () => {
    const { result, bridge } = renderWorkflow(initialState, { 'library:local-summary': () => Promise.reject(new Error('Timed out')) });
    await waitFor(() => expect(result.current.wf.builder.collectionsError).toMatch(/Timed out/));
    expect(bridge.calls.filter((c) => c.type === 'library:local-summary')).toHaveLength(1);
  });
});

describe('loadLocalSummary', () => {
  it('joins a read in progress; a fresh one replaces it', async () => {
    const releases: Array<(name: string) => void> = [];
    const bridge = createFakeBridge({ 'library:local-summary': () => new Promise((resolve) => { releases.push((fileName) => resolve({ fileName })); }) });
    const dispatch = vi.fn<(a: Action) => void>();
    const first = loadLocalSummary(bridge, dispatch);
    expect(loadLocalSummary(bridge, dispatch)).toBe(first);
    const fresh = loadLocalSummary(bridge, dispatch, { fresh: true });
    releases[1]('new');
    await fresh;
    releases[0]('old');
    await first;
    expect(dispatch.mock.calls.map(([a]) => a)).toEqual([{ type: 'local', summary: { fileName: 'new' } }]);
    void loadLocalSummary(bridge, dispatch);
    expect(releases).toHaveLength(3);
  });
});
