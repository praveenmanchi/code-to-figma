import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { AppState } from '../state/reducer';
import { demoState } from '../testing/demoView';
import { ScanScreen } from './ScanScreen';

const onContinue = vi.fn();
const show = (state: AppState, restoring = false) => render(
  <ScanScreen state={state} api={{ sources: [], collections: [], modeCollectionId: undefined }} restoring={restoring} onScan={vi.fn()} onContinue={onContinue} onEdit={vi.fn()} />,
);
const SKIP = 'Continue without scanning';

describe('ScanScreen', () => {
  it('lets a scan be skipped when there are results', async () => {
    show(await demoState());
    fireEvent.click(screen.getByRole('button', { name: SKIP }));
    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('does not offer that before the first scan or while it runs', async () => {
    const state = await demoState();
    const { unmount } = show({ ...state, sources: state.sources.map((s) => ({ ...s, state: { status: 'picked', rootLabel: 'x' } })) });
    expect(screen.queryByRole('button', { name: SKIP })).toBeNull();
    unmount();
    show(state, true);
    expect(screen.queryByRole('button', { name: SKIP })).toBeNull();
  });

  it('has a title that can take the focus', async () => {
    show(await demoState());
    expect(screen.getByRole('heading', { level: 1 })).toHaveAttribute('data-screen-title');
  });
});
