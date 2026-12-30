// The update and report dialogs, and the screens after them.
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { demoInput } from '../testing/demoView';
import type { ReportApi, UpdateSummary, VariablesApi } from '../workflow/types';
import { buildView } from '../workflow/variables/rows';
import { ReportDialog } from './ReportDialog';
import { ReportScreen } from './ReportScreen';
import { UpdateDialog } from './UpdateDialog';
import { UpdatedScreen } from './UpdatedScreen';

const reportApi = (state: ReportApi['state']): ReportApi => ({ state, create: vi.fn(async () => undefined), stop: vi.fn(), reset: vi.fn() });
const dialog = (api: ReportApi): JSX.Element => <ReportDialog api={api} total={6} onClose={vi.fn()} />;
const button = (name: string) => screen.getByRole('button', { name });
const summary = async (over: Partial<UpdateSummary> = {}): Promise<UpdateSummary> => ({
  componentName: 'Button', figmaName: 'Button', fileName: 'DS', collectionName: 'Platform', branch: 'button-code-sync', updatedAt: '2026-12-29T10:00:00Z', simulated: false, edits: [],
  view: buildView(await demoInput())!, ...over,
});

describe('ReportDialog while it works', () => {
  it('can be stopped after the frame that is being added', () => {
    const api = reportApi({ status: 'working', text: 'Adding Card to Figma (3 of 7)…', frame: { at: 3, of: 7 }, stopping: false });
    const { rerender } = render(dialog(api));
    expect(button('Close')).toBeDisabled();
    expect(screen.getByText(/To close this, stop the report first/)).toBeInTheDocument();
    fireEvent.click(button('Stop after this frame'));
    expect(api.stop).toHaveBeenCalled();
    rerender(dialog(reportApi({ status: 'working', text: 'Adding Card to Figma (3 of 7)…', frame: { at: 3, of: 7 }, stopping: true })));
    expect(button('Stop after this frame')).toBeDisabled();
    expect(screen.getByText('It stops after this frame.')).toBeInTheDocument();
  });

  it('says that the last frame has to be waited for', () => {
    render(dialog(reportApi({ status: 'working', text: 'Adding Button to Figma…', frame: { at: 1, of: 1 }, stopping: false })));
    expect(screen.queryByRole('button', { name: /^Stop/ })).toBeNull();
    expect(screen.getByText('The last frame is being added. Wait until it is done.')).toBeInTheDocument();
  });

  it('says what is in Figma after it was stopped, with the focus on Close', () => {
    render(dialog(reportApi({ status: 'stopped', frames: 3, of: 7, pageName: 'Audits', simulated: false })));
    expect(screen.getByText('3 of 7 frames were added to the Audits page. They stay there until you delete them.')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Close' })[1]).toHaveFocus();
  });

  it.each<ReportApi['state']>([
    { status: 'stopped', frames: 0, simulated: false },
    { status: 'done', frames: 2, simulated: true },
    { status: 'done', frames: 2, simulated: false },
  ])('has its result in one live region: %o', (state) => {
    render(dialog(reportApi(state)));
    const title = screen.getByText(/^The report (was stopped|is ready|is in Figma)$/);
    const regions = screen.getAllByRole('status').filter((r) => r.contains(title));
    expect(regions).toHaveLength(1);
  });

  it('says when nothing was added', () => {
    render(dialog(reportApi({ status: 'stopped', frames: 0, simulated: false })));
    expect(screen.getByText('Nothing was added to Figma.')).toBeInTheDocument();
  });
});

describe('UpdateDialog', () => {
  const api = (over: Partial<VariablesApi>): VariablesApi => ({
    branches: { status: 'ready', value: { branches: [], simulated: false } }, loadBranches: vi.fn(), edits: [], updating: false,
    fileName: 'DS', collectionName: 'Platform', changePreviews: () => [], view: { status: 'idle' }, ...over,
  } as unknown as VariablesApi);

  it('explains a file without branches, with the way out next to it', () => {
    const loadBranches = vi.fn();
    const none = api({ loadBranches });
    const { rerender } = render(<UpdateDialog api={none} onClose={vi.fn()} onDone={vi.fn()} />);
    expect(screen.getByText('This file has no branches yet')).toBeInTheDocument();
    expect(screen.getByText('In Figma, choose Create branch from the file menu, then press Refresh.')).toBeInTheDocument();
    loadBranches.mockClear();
    fireEvent.click(button('Refresh'));
    expect(loadBranches).toHaveBeenCalledTimes(1);
    rerender(<UpdateDialog api={{ ...none, branches: { status: 'loading' } }} onClose={vi.fn()} onDone={vi.fn()} />);
    rerender(<UpdateDialog api={{ ...none, branches: { status: 'ready', value: { branches: [{ id: 'b', name: 'sync', createdAt: '2026-12-29T10:00:00Z' }], simulated: false } } }} onClose={vi.fn()} onDone={vi.fn()} />);
    expect(button('Refresh')).toHaveFocus();
    expect(screen.queryByText('This file has no branches yet')).toBeNull();
  });

  it('cannot be closed during an update, and says so', () => {
    render(<UpdateDialog api={api({ updating: true })} onClose={vi.fn()} onDone={vi.fn()} />);
    expect(button('Close')).toBeDisabled();
    expect(screen.getByText('Updating 0 values. This cannot be stopped once it has started.')).toBeInTheDocument();
  });
});

describe('after an update', () => {
  it('says how to open the branch instead of showing a button that never works', async () => {
    const { rerender } = render(<UpdatedScreen summary={await summary()} onReport={vi.fn()} onAnother={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Open branch' })).toBeNull();
    expect(screen.getByText('Open button-code-sync from Figma’s branch menu to review and merge.')).toBeInTheDocument();
    rerender(<UpdatedScreen summary={await summary({ simulated: true })} onReport={vi.fn()} onAnother={vi.fn()} />);
    expect(screen.queryByText(/^Open button-code-sync/)).toBeNull();
  });

  it('shows the whole name of what still differs', async () => {
    render(<ReportScreen summary={await summary()} onBack={vi.fn()} />);
    const rows = within(screen.getByRole('region', { name: 'Still different' })).getAllByRole('listitem');
    expect(within(rows[0]).getByTitle(/^button\//)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back to the update' })).toHaveClass('min-h-6');
  });
});
