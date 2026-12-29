// What the full flow in App.test.tsx does not reach.
import { fireEvent, render, screen, within } from '@testing-library/react';
import { useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { DEMO_SCENE } from '../dev/demoScene';
import { createMockBridge } from '../dev/mockMain';
import { AppProvider, useApp } from '../state/AppContext';
import type { AppState } from '../state/reducer';
import { demoInput, demoState } from '../testing/demoView';
import { ResizeHandle } from '../components';
import { useWorkflow } from '../workflow/useWorkflow';
import type { UpdateSummary } from '../workflow/types';
import { buildView } from '../workflow/variables/rows';
import { ComponentsScreen } from './ComponentsScreen';
import { ReportScreen } from './ReportScreen';
import { ScanScreen } from './ScanScreen';
import { createdText } from './UpdateDialog';
import { UpdatedScreen } from './UpdatedScreen';
import { VariablesScreen } from './VariablesScreen';

function Host({ openId }: { openId: string }) {
  const { state } = useApp();
  const { builder, variables } = useWorkflow();
  useEffect(() => variables.open(openId), []);
  return state.step === 3
    ? <ComponentsScreen api={builder} scanning={false} onOpen={vi.fn()} onScan={vi.fn()} />
    : <VariablesScreen api={variables} builder={builder} onBack={vi.fn()} onSettings={vi.fn()} onUpdate={vi.fn()} />;
}
const show = (state: AppState, openId = 'button') => render(<AppProvider bridge={createMockBridge(0, DEMO_SCENE)} initial={state}><Host openId={openId} /></AppProvider>);

describe('ComponentsScreen', () => {
  it('searches, filters and changes the file of a folder', async () => {
    show({ ...(await demoState()), step: 3 });
    const names = () => screen.getAllByRole('rowheader').map((h) => h.getAttribute('title'));
    expect(names()).toHaveLength(6);
    fireEvent.change(screen.getByLabelText('Show'), { target: { value: 'in-4' } });
    expect(names().sort()).toEqual(['Button', 'Card']);
    fireEvent.change(screen.getByLabelText('Show'), { target: { value: 'incomplete' } });
    expect(names()).not.toContain('Button');
    fireEvent.change(screen.getByLabelText('Search components'), { target: { value: 'nothing like it' } });
    expect(screen.getByText(/No component matches/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Search components'), { target: { value: 'badge' } });
    fireEvent.click(screen.getByRole('button', { name: 'Shop file for Badge: Choose file' }));
    fireEvent.click(within(screen.getByRole('listbox')).getByRole('option', { name: /Card/ }));
    fireEvent.change(screen.getByLabelText('Show'), { target: { value: 'all' } });
    expect(screen.getByRole('button', { name: 'Web file for Badge: Badge.tsx' })).toBeInTheDocument();
  });
});

describe('VariablesScreen', () => {
  it('asks for the Figma component when none fits, then compares with the chosen one', async () => {
    const state = await demoState();
    const mappings = state.mappings.map((m) => (m.id === 'button' ? { ...m, figma: undefined, figmaOrigin: 'manual' as const } : m));
    show({ ...state, step: 4, mappings });
    expect(await screen.findByText('Choose the Figma component for Button')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Figma component for Button/ }));
    fireEvent.click(within(screen.getByRole('listbox')).getByRole('option', { name: /^Button/ }));
    expect(await screen.findByRole('button', { name: 'Background, Android: blue/500' })).toBeInTheDocument();
  });

  it('switches the variant and says which code has no such variant', async () => {
    show({ ...(await demoState()), step: 4 });
    const variant = await screen.findByRole('combobox', { name: 'Variant' });
    fireEvent.change(variant, { target: { value: [...(variant as HTMLSelectElement).options].find((o) => o.text.startsWith('Secondary'))!.value } });
    fireEvent.click(screen.getByRole('button', { name: /^iOS/, pressed: false }));
    expect(screen.getByText(/The iOS code has no Secondary variant/)).toBeInTheDocument();
  });

  it('says so when the component is gone', async () => {
    show({ ...(await demoState()), step: 4 }, 'gone');
    expect(await screen.findByText('This component is no longer in the scanned code.')).toBeInTheDocument();
  });

  it('compares every folder when none has a mode, and only locks the values they share', async () => {
    show({ ...(await demoState()), step: 4, sourceModes: {}, modeCollectionId: DEMO_SCENE.catalog.collections[0].id });
    expect((await screen.findAllByText(/Default mode \(/)).length).toBeGreaterThan(0);
    expect(screen.queryByText('Nothing to compare yet')).not.toBeInTheDocument();
    const cells = screen.getAllByRole('button', { name: /^Background, / });
    expect(cells.length).toBeGreaterThan(0);
    cells.forEach((c) => expect(c).toBeDisabled());
  });
});

describe('ScanScreen', () => {
  it('offers to go on without a folder that failed', async () => {
    const state = await demoState();
    const onContinue = vi.fn();
    const sources = state.sources.map((s, i) => (i === 0 ? { ...s, state: { status: 'error', message: 'Bad zip' } as const } : s));
    render(<ScanScreen state={{ ...state, sources }} api={{ sources: [], collections: [], modeCollectionId: undefined }} onScan={vi.fn()} onContinue={onContinue} onEdit={vi.fn()} />);
    expect(screen.getByText('iOS could not be scanned')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Continue without it' }));
    expect(onContinue).toHaveBeenCalled();
  });
});

describe('after an update', () => {
  const summary = async (over: Partial<UpdateSummary> = {}): Promise<UpdateSummary> => ({
    componentName: 'Button', figmaName: 'Button', fileName: 'DS', collectionName: 'Platform', branch: 'b', updatedAt: '2026-12-29T10:00:00Z', simulated: false, edits: [],
    view: buildView(await demoInput())!, ...over,
  });
  it('lists what still differs in the report', async () => {
    render(<ReportScreen summary={await summary()} onBack={vi.fn()} />);
    const list = screen.getByRole('region', { name: 'Still different' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(11);
    expect(within(list).getByText('Code #1A73E8')).toBeInTheDocument();
    expect(screen.queryByText(/not added to Figma/)).toBeNull();
  });
  it('says where the report is', async () => {
    render(<UpdatedScreen summary={await summary({ reportPage: 'Current page' })} onReport={vi.fn()} onAnother={vi.fn()} />);
    expect(screen.getByText(/The report is on the current page/)).toBeInTheDocument();
    expect(screen.queryByText('Simulated update')).toBeNull();
  });
  it('writes when a branch was made', () => {
    const now = new Date(2026, 11, 29, 12);
    expect(createdText(new Date(2026, 11, 29, 1).toISOString(), now)).toBe('Created today');
    expect(createdText(new Date(2026, 11, 12).toISOString(), now)).toBe('Created 12 Dec 2026');
    expect(createdText('?', now)).toBe('');
  });
});

describe('ResizeHandle', () => {
  it('reports the new size while it is dragged', () => {
    const onResize = vi.fn();
    render(<ResizeHandle onResize={onResize} />);
    const handle = screen.getByTestId('resize-handle');
    handle.setPointerCapture = vi.fn();
    const at = (type: string, x: number, y: number) => fireEvent(handle, new MouseEvent(type, { bubbles: true, clientX: x, clientY: y }));
    at('pointermove', 5, 5);
    expect(onResize).not.toHaveBeenCalled();
    at('pointerdown', window.innerWidth - 4, window.innerHeight - 4);
    at('pointermove', window.innerWidth + 46, window.innerHeight + 16);
    expect(onResize).toHaveBeenCalledWith(window.innerWidth + 50, window.innerHeight + 20);
    at('pointerup', 0, 0);
    at('pointermove', 9, 9);
    expect(onResize).toHaveBeenCalledTimes(1);
  });
});
