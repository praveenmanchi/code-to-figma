// The component list: what comes first, how a component is opened, what a filter shows, and the wrong-folder warning.
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEMO_SCENE } from '../dev/demoScene';
import { createMockBridge } from '../dev/mockMain';
import { AppProvider } from '../state/AppContext';
import type { AppState } from '../state/reducer';
import { demoState } from '../testing/demoView';
import { useWorkflow } from '../workflow/useWorkflow';
import { ComponentsScreen } from './ComponentsScreen';

const LARGE = window.innerWidth;
const resize = (width: number): void => act(() => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width });
  window.dispatchEvent(new Event('resize'));
});
afterEach(() => resize(LARGE));

const onOpen = vi.fn();
const onSettings = vi.fn();
function Host() {
  return <ComponentsScreen api={useWorkflow().builder} scanning={false} onOpen={onOpen} onScan={vi.fn()} onSettings={onSettings} />;
}
async function show(change: (state: AppState) => AppState = (s) => s): Promise<void> {
  const state = change({ ...(await demoState()), step: 3 });
  render(<AppProvider bridge={createMockBridge(0, DEMO_SCENE)} initial={state}><Host /></AppProvider>);
}
const button = (name: string) => screen.getByRole('button', { name });
const pick = (value: string) => fireEvent.change(screen.getByLabelText('Show'), { target: { value } });
const search = (value: string) => fireEvent.change(screen.getByLabelText('Search components'), { target: { value } });

describe('the summary', () => {
  it('is one line in a small window, and opens on demand', async () => {
    resize(400);
    await show();
    const line = button('2 in all folders, 4 missing somewhere');
    expect(line).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('1 missing: Badge')).toBeNull();
    fireEvent.click(line);
    expect(line).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('1 missing: Badge')).toBeInTheDocument();
    expect(button('2 In all 4 folders')).toBeInTheDocument();
  });

  it('keeps its numbers in a large window and folds the names away', async () => {
    await show();
    expect(button('2 In all 4 folders')).toBeInTheDocument();
    expect(screen.queryByText('1 missing: Badge')).toBeNull();
    const details = button('Show details');
    expect(details.firstElementChild?.tagName).toBe('svg');
    expect(details).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(details);
    expect(document.getElementById(details.getAttribute('aria-controls') ?? '')).toContainElement(screen.getByText('1 missing: Badge'));
    fireEvent.click(button('Hide details'));
    expect(screen.queryByText('1 missing: Badge')).toBeNull();
  });
});

describe('opening a component', () => {
  it('works from the button and from the name', async () => {
    await show();
    fireEvent.click(button('Open Card'));
    fireEvent.click(within(screen.getByRole('rowheader', { name: /^Card/ })).getByRole('button', { name: 'Card' }));
    expect(onOpen.mock.calls).toEqual([['card'], ['card']]);
  });

  it('never hides the button', async () => {
    await show();
    expect(button('Open Card').className).not.toMatch(/opacity-0/);
  });
});

describe('filtering', () => {
  it.each([400, LARGE])('says what is shown and offers all of it again at %i px', async (width) => {
    resize(width);
    await show();
    expect(screen.getByText('6 components found in 4 folders.')).toBeInTheDocument();
    pick('in-2');
    expect(screen.getByLabelText('Show')).toHaveDisplayValue('In 2 folders');
    expect(screen.getByText('Showing 1 of 6 components.')).toHaveAttribute('role', 'status');
    fireEvent.click(button('Show all'));
    expect(screen.getByLabelText('Show')).toHaveValue('all');
    expect(screen.getByLabelText('Search components')).toHaveFocus();
  });

  it('names the cause of an empty list and clears search and filter together', async () => {
    await show();
    pick('in-1');
    expect(screen.getByText('No component is in only 1 folder.')).toBeInTheDocument();
    pick('no-figma');
    expect(screen.getByText('No component is missing in Figma.')).toBeInTheDocument();
    search('zzz');
    expect(screen.getByText('No component matches “zzz” with the filter “Missing in Figma”.')).toBeInTheDocument();
    expect(screen.getByText('Showing 0 of 6 components.')).toHaveAttribute('role', 'status');
    fireEvent.click(button('Show all components'));
    expect(screen.getAllByRole('rowheader')).toHaveLength(6);
    search('zzz');
    expect(screen.getByText('No component matches “zzz”.')).toBeInTheDocument();
  });
});

describe('a folder with other code than expected', () => {
  it('is named, with the way to change it', async () => {
    await show((s) => ({ ...s, sources: s.sources.map((o) => (o.id === 'ios' && o.state.status === 'ready' ? { ...o, state: { ...o.state, looksLike: 'android' } } : o)) }));
    expect(screen.getByText('Check the folder for iOS')).toBeInTheDocument();
    expect(screen.getByText('This folder looks like Android code, not iOS.')).toBeInTheDocument();
    fireEvent.click(button('Open settings'));
    expect(onSettings).toHaveBeenCalled();
  });

  it('is not mentioned when every folder fits', async () => {
    await show();
    expect(screen.queryByText(/^Check the folder/)).toBeNull();
  });
});
