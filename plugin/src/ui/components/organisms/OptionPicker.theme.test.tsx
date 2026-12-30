import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { OptionPickerPopover } from './OptionPickerPopover';

describe('OptionPickerPopover', () => {
  it.each(['vantage', undefined])('takes the look of the screen along (%s)', (theme) => {
    const anchor = createRef<HTMLButtonElement>();
    render(<div data-theme={theme}><button ref={anchor} type="button">Open</button></div>);
    render(<OptionPickerPopover label="Mode" anchor={anchor} options={[{ id: 'a', label: 'iOS' }]} emptyText="None" onPick={() => undefined} onClose={() => undefined} />);
    expect(screen.getByRole('dialog', { name: 'Mode' }).closest('[data-theme]')?.getAttribute('data-theme') ?? undefined).toBe(theme);
  });
});
