import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SCREEN_TITLE } from '../../lib/screenTitle';
import { Dialog } from './Dialog';

const WAIT = 'Updating 3 values. This cannot be stopped once it has started.';

describe('Dialog', () => {
  it('cannot be closed while it is busy, says why, and keeps the focus', () => {
    const onClose = vi.fn();
    const dialog = (busy: string): JSX.Element => <Dialog title="Update" busy={busy} onClose={onClose} footer={<button type="button" disabled={busy !== ''}>Go</button>}>Text</Dialog>;
    const { rerender } = render(dialog(''));
    const status = screen.getByRole('status');
    expect(status).toBeEmptyDOMElement();
    screen.getByRole('button', { name: 'Go' }).focus();
    rerender(dialog(WAIT));
    const cross = screen.getByRole('button', { name: 'Close' });
    expect(cross).toBeDisabled();
    expect(cross).toHaveAttribute('title', WAIT);
    expect(screen.getByRole('status')).toBe(status);
    expect(status).toHaveTextContent(WAIT);
    expect(screen.getByRole('region', { name: 'Update' })).toHaveFocus();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
    rerender(dialog(''));
    fireEvent.click(cross);
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('has no status line when it never works', () => {
    render(<Dialog title="Help" onClose={() => undefined}>Text</Dialog>);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('gives the focus back, or to the title of the screen when its button is gone', () => {
    const page = (open: boolean, trigger: boolean): JSX.Element => (
      <><h1 {...SCREEN_TITLE}>Screen</h1>{trigger && <button type="button">Open</button>}{open && <Dialog title="Help" onClose={() => undefined}>Text</Dialog>}</>
    );
    const { rerender } = render(page(false, true));
    screen.getByRole('button', { name: 'Open' }).focus();
    rerender(page(true, true));
    rerender(page(false, true));
    expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
    rerender(page(true, true));
    rerender(page(false, false));
    expect(screen.getByRole('heading', { name: 'Screen' })).toHaveFocus();
  });
});
