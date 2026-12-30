// Counts over all variants, one step back, and where the focus goes on the Variables screen.
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useEffect } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEMO_SCENE } from '../dev/demoScene';
import { createMockBridge } from '../dev/mockMain';
import { AppProvider } from '../state/AppContext';
import { demoState } from '../testing/demoView';
import { useWorkflow } from '../workflow/useWorkflow';
import { footerText } from './VariablesFooter';
import { VariablesScreen } from './VariablesScreen';

const LARGE = window.innerWidth;
const resize = (width: number): void => act(() => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width });
  window.dispatchEvent(new Event('resize'));
});
afterEach(() => resize(LARGE));

function Host() {
  const { builder, variables } = useWorkflow();
  useEffect(() => variables.open('button'), []);
  return <VariablesScreen api={variables} builder={builder} onBack={vi.fn()} onSettings={vi.fn()} onUpdate={vi.fn()} />;
}
async function open(): Promise<void> {
  render(<AppProvider bridge={createMockBridge(0, DEMO_SCENE)} initial={{ ...(await demoState()), step: 4 }}><Host /></AppProvider>);
  await screen.findByRole('combobox', { name: 'Variant' });
}
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const click = (name: string | RegExp) => fireEvent.click(button(name));
const footer = () => within(screen.getByRole('contentinfo'));
const chooseVariant = (start: string): void => {
  const select = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Variant' });
  fireEvent.change(select, { target: { value: [...select.options].find((o) => o.text.startsWith(start))!.value } });
};

describe('the counts', () => {
  it('name the variant, and lead to the next one that differs until everything matches', async () => {
    await open();
    expect(screen.getByRole('option', { name: 'Primary, medium, default (11 differ)' })).toBeInTheDocument();
    click('Match all to code');
    expect(footer().getByRole('status')).toHaveTextContent('11 values changed. Primary, medium: 0 differ from code. Other variants: 1 differs.');
    click('Go to Primary, small');
    expect(screen.getByRole('combobox', { name: 'Variant' })).toHaveFocus();
    expect(footer().getByRole('status')).toHaveTextContent('Primary, small: 1 differs from code. No more in other variants.');
    click('Match all to code');
    expect(footer().getByRole('status')).toHaveTextContent(/^(Everything matches|All values match) the code\. 12 changes ready\.$/);
  });
  it('are worded for one variant, one value and nothing left', () => {
    const counts = (changed: number, differs: number) => ({ changed, differs, matches: 0 });
    expect(footerText(counts(1, 1), { others: 0 }, '').text).toBe('1 value changed. 1 still differs from code.');
    expect(footerText(counts(2, 0), { others: 0 }, 'Primary')).toEqual({ done: true, text: 'Everything matches the code. 2 changes ready.' });
    expect(footerText(counts(0, 0), { others: 0 }, '', { kind: 'discarded', count: 1 }).text).toBe('1 change discarded. Everything matches the code.');
    expect(footerText(counts(0, 0), { others: 2 }, 'Primary').done).toBe(false);
  });
});

describe('one step back', () => {
  it('brings discarded changes back', async () => {
    await open();
    click('Match all to code');
    expect(button('Update variables')).toHaveFocus();
    click('Discard 11 changes');
    expect(footer().getByRole('status')).toHaveTextContent(/^11 changes discarded\./);
    expect(button('Undo')).toHaveFocus();
    click('Undo');
    expect(footer().getByRole('status')).toHaveTextContent(/^11 values changed\./);
    expect(button('Update variables')).toHaveFocus();
    expect(screen.queryByRole('button', { name: /^Undo/ })).toBeNull();
  });
  it('takes Match all back but keeps the values picked by hand', async () => {
    await open();
    click('Background, Android: blue/500');
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('option', { name: /blue\/550/ }));
    click('Match all to code');
    click('Undo match');
    expect(footer().getByRole('status')).toHaveTextContent(/^1 value changed\./);
    expect(button('Background, Android: blue/550')).toBeInTheDocument();
  });
  it('ends with the next change, and one value can be put back on its own', async () => {
    await open();
    click('Match all to code');
    click('Background, Android: blue/550');
    click('Back to blue/500');
    expect(button('Background, Android: blue/500')).toHaveFocus();
    expect(footer().getByRole('status')).toHaveTextContent(/^10 values changed\./);
    expect(screen.queryByRole('button', { name: /^Undo/ })).toBeNull();
  });
  it('goes to the title when nothing is left to update', async () => {
    await open();
    click('Match all to code');
    click('Undo match');
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
  });
});

describe('a variant the code does not have', () => {
  it('is said above the pictures and in the mode, and is not a match', async () => {
    await open();
    chooseVariant('Secondary, medium');
    fireEvent.click(button(/^iOS/));
    expect(button(/^iOS/)).toHaveTextContent('No Secondary in code');
    expect(screen.getByText('The iOS code has no Secondary variant. Its default is shown, and values that belong to Secondary are not compared.')).toBeVisible();
    expect(button('Background, iOS: white')).toBeEnabled();
    expect(screen.getAllByText('No Secondary in iOS code').length).toBeGreaterThan(0);
  });
  it('says where the pictures are from in their headers, and folds the rest', async () => {
    await open();
    expect(screen.getByRole('figure', { name: 'Android code, Drawn from code, btn_primary.xml' })).toBeInTheDocument();
    expect(screen.getByText(/drawn from the values found in the code/)).not.toBeVisible();
    fireEvent.click(screen.getByText('About these pictures'));
    await waitFor(() => expect(screen.getByText('About these pictures').closest('details')).toHaveAttribute('open'));
  });
});

describe('all variables of the component', () => {
  const card = () => within(screen.getByRole('region', { name: 'All variables of this component' }));
  it('stays open in a wide window and follows the changes', async () => {
    await open();
    expect(card().getByText('Code: #1A73E8')).toBeInTheDocument();
    click('Match all to code');
    expect(card().queryByText('Code: #1A73E8')).toBeNull();
    expect(card().getAllByText('Changed').length).toBeGreaterThan(0);
  });
  it('is folded behind its counts in a small one, and opens on what is missing', async () => {
    resize(400);
    await open();
    const toggle = card().getByRole('button', { name: /All variables.*used, .*missing, .*not in code/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(card().queryByRole('radio')).toBeNull();
    fireEvent.click(toggle);
    expect(card().getByRole('radio', { name: /^Missing/ })).toBeChecked();
  });
});
