// What the footer, the cells and the result screens say about the other variants and modes.
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { useEffect, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEMO_SCENE } from '../dev/demoScene';
import { createMockBridge } from '../dev/mockMain';
import { AppProvider } from '../state/AppContext';
import type { AppState } from '../state/reducer';
import { nativeOnly, withOwnRadius } from '../testing/buttonInputs';
import { demoInput, demoState } from '../testing/demoView';
import { useWorkflow } from '../workflow/useWorkflow';
import type { ClashCase, FilledValue } from '../workflow/types';
import type { ViewInput } from '../workflow/variables/rows';
import { FilledModes } from './FilledModes';
import { ReportScreen } from './ReportScreen';
import { UpdateDialog } from './UpdateDialog';
import { UpdatedScreen } from './UpdatedScreen';
import { footerText } from './VariablesFooter';
import { VariablesScreen } from './VariablesScreen';

const LARGE = window.innerWidth;
const resize = (width: number): void => act(() => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width });
  window.dispatchEvent(new Event('resize'));
});
afterEach(() => resize(LARGE));
const onVariant = vi.fn();

function Host() {
  const { builder, variables } = useWorkflow();
  const [at, setAt] = useState<'edit' | 'update' | 'done' | 'report'>('edit');
  useEffect(() => variables.open('button'), []);
  if (at === 'done' && variables.updated) return <UpdatedScreen summary={variables.updated} onReport={() => setAt('report')} onAnother={vi.fn()} onVariant={onVariant} />;
  if (at === 'report' && variables.updated) return <ReportScreen summary={variables.updated} onBack={vi.fn()} onVariant={onVariant} />;
  return (
    <>
      <VariablesScreen api={variables} builder={builder} onBack={vi.fn()} onSettings={vi.fn()} onUpdate={() => setAt('update')} />
      {at === 'update' && <UpdateDialog api={variables} onClose={vi.fn()} onDone={() => setAt('done')} />}
    </>
  );
}

/** The sample folders with the code components of `input`. */
function stateWith(state: AppState, input: ViewInput): AppState {
  const kept = new Map(input.columns.map((c) => [c.pair.sourceId, c.component]));
  const sources = state.sources.filter((s) => kept.has(s.id)).map((s) => {
    if (s.state.status !== 'ready') return s;
    const own = kept.get(s.id);
    return { ...s, state: { ...s.state, index: { ...s.state.index, components: s.state.index.components.map((c) => (own && c.name === own.name && c.file === own.file ? own : c)) } } };
  });
  return { ...state, sources, mappings: state.mappings.map((m) => ({ ...m, links: m.links.filter((l) => kept.has(l.sourceId)) })) };
}

async function open(change: (input: ViewInput) => ViewInput = (i) => i): Promise<void> {
  const state = await demoState();
  render(<AppProvider bridge={createMockBridge(0, DEMO_SCENE)} initial={{ ...stateWith(state, change(await demoInput())), step: 4 }}><Host /></AppProvider>);
  await screen.findByRole('combobox', { name: 'Variant' });
}
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const click = (name: string | RegExp) => fireEvent.click(button(name));
const status = () => within(screen.getByRole('contentinfo')).getByRole('status');
const chooseVariant = (start: string): void => {
  const select = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Variant' });
  fireEvent.change(select, { target: { value: [...select.options].find((o) => o.text.startsWith(start))!.value } });
};

describe('the numbers in the variant menu', () => {
  it('say what is shared, so that they add up to the footer', async () => {
    await open();
    expect(screen.getByRole('option', { name: 'Primary, small, default (6 differ, 5 shared with the one shown)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Secondary, medium, default (6 differ, all shared with the one shown)' })).toBeInTheDocument();
    expect(status()).toHaveTextContent('Other variants: 1 more.');
  });
});

describe('variants that need different values for one variable', () => {
  it('is said at the value and in the footer, and Match all has nothing left to do', async () => {
    await open(withOwnRadius);
    expect(screen.getByText('Also used by Secondary, which needs 12')).toBeInTheDocument();
    ['Primary, medium', 'Primary, small', 'Secondary, medium'].forEach((name) => {
      chooseVariant(name);
      const match = button('Match all to code');
      if (!(match as HTMLButtonElement).disabled) fireEvent.click(match);
    });
    expect(status()).toHaveTextContent('Secondary, medium: 1 differs from code.');
    expect(status()).toHaveTextContent('button/radius cannot fit every variant.');
    expect(status()).not.toHaveTextContent('Give those');
    expect(screen.queryByRole('button', { name: /^Go to/ })).toBeNull();
    expect(screen.getByText(/^Also used by Primary, which needs/)).toBeInTheDocument();
    expect(button('Match all to code')).toBeDisabled();
    chooseVariant('Primary, medium');
    expect(status()).toHaveTextContent('Everything else matches the code.');
    expect(status()).not.toHaveTextContent('Everything matches');
  });
});

describe('a variant that is in no folder', () => {
  it('is not called a match', async () => {
    await open(nativeOnly);
    click('Match all to code');
    expect(status()).toHaveTextContent('Everything that can be compared matches. Small and Secondary are not in any code folder.');
    chooseVariant('Secondary, medium');
    expect(status().querySelector('svg')).toBeNull();
  });
  it('is worded for one and for several', () => {
    const counts = { changed: 0, differs: 0, matches: 3 };
    expect(footerText(counts, { others: 0, absent: ['Secondary'] }, 'Primary')).toEqual({ done: true, text: 'Everything that can be compared matches. Secondary is not in any code folder.' });
    const clash = (name: string, kind: ClashCase['kind'] = 'variant'): ClashCase => ({ name, kind, needs: [{ who: 'Small', text: '4' }, { who: 'Medium', text: '8' }] });
    const text = (...clashCases: ClashCase[]) => footerText({ ...counts, changed: 2 }, { others: 0, clashCases }, 'Primary').text;
    expect(text(clash('a'))).toBe('2 values changed. Everything else matches the code. a cannot fit every variant.');
    expect(text(clash('a'), clash('b'))).toContain('a and b cannot fit every variant.');
    expect(text(clash('a'), clash('b'), clash('c'))).toContain('a and 2 more cannot fit every variant.');
    expect(text(clash('a', 'property'))).toContain('a cannot fit every property.');
  });
  it('lists both sides when the names do not match and nothing was compared', () => {
    const none = { changed: 0, differs: 0, matches: 0 };
    const nothing = [{ prop: 'Style', figma: ['Primary', 'Danger'], sourceLabel: 'Web', code: ['brand', 'secondary'] }, { prop: 'Style', figma: ['Primary', 'Danger'], sourceLabel: 'iOS', code: ['cta'] }];
    expect(footerText(none, { others: 0, nothing, absent: ['Danger'] }, 'Primary')).toEqual({ done: false, text: 'Nothing could be compared, because the names do not match. Style is Primary or Danger in Figma, brand or secondary in Web code and cta in iOS code.' });
    expect(footerText(none, { others: 0, nothing: [] }, 'Primary')).toEqual({ done: false, text: 'Nothing could be compared. No values were found in the code.' });
  });
});

describe('the footer of a small window', () => {
  it('has one short line with the variant as the link', async () => {
    resize(400);
    await open();
    expect(screen.getByText('11 differ here, 1 in')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).not.toHaveTextContent('0 values changed');
    expect(button('Go to Primary, small')).toHaveTextContent(/^Primary, small$/);
    click('Match all to code');
    expect(screen.getByText('0 differ here, 1 in')).toBeInTheDocument();
    expect(button('Undo match')).toHaveTextContent(/^Undo$/);
    click('Go to Primary, small');
    click('Match all to code');
    expect(screen.getByText(/^(Everything matches|All values match)\. 12 changes ready\.$/)).toBeInTheDocument();
    click('Discard 12 changes');
    expect(status()).toHaveTextContent('12 changes discarded.');
  });
});

describe('the list of variables in a small window', () => {
  it('folds like the other lists, with the caret on the left', async () => {
    resize(400);
    await open();
    const fold = button(/^All variables/);
    expect(fold).toHaveAttribute('aria-expanded', 'false');
    expect(fold.firstElementChild?.tagName).toBe('svg');
    fireEvent.click(fold);
    expect(document.getElementById(fold.getAttribute('aria-controls')!)).toContainElement(screen.getByRole('radiogroup', { name: 'Variables to list' }));
  });
});

describe('missing variables', () => {
  it('do not become more after a match, and say which will be added', async () => {
    await open();
    const card = () => within(screen.getByRole('region', { name: 'All variables of this component' }));
    const count = () => Number(/\d+/.exec(card().getByRole('radio', { name: /Missing in Figma/ }).textContent ?? '')?.[0] ?? card().getByRole('radio', { name: /Missing in Figma/ }).parentElement?.textContent);
    const before = count();
    click('Match all to code');
    fireEvent.click(card().getByRole('radio', { name: /Missing in Figma/ }));
    expect(count()).toBeLessThanOrEqual(before);
    expect(card().getAllByText('Changed in Primary, medium').length).toBeGreaterThan(0);
    const partly = card().getAllByText('Not set in Primary, small');
    partly.forEach((el) => expect(el.parentElement).not.toHaveTextContent('Code:'));
    click('Go to Primary, small');
    click('Match all to code');
    expect(count()).toBeLessThan(before);
    expect(card().getAllByText('Will be added').length).toBeGreaterThan(0);
  });
});

/** Nothing is wrong with it, so it is not in the colour of a problem. */
const NO_VALUE = 'iOS gets blue/800, because its code has no value';

describe('the modes that are filled', () => {
  const fill = (modeName: string, text: string, source: FilledValue['source']): FilledValue => ({ slotKey: 'a', name: 'a', modeId: modeName, modeName, source, value: { text }, write: { type: 'string', value: text } });
  it('say what each one gets, and why', () => {
    render(<FilledModes fills={[fill('iOS', 'red', 'edit'), fill('Android', 'red', 'edit'), fill('Web', 'blue', 'own'), fill('Shop', 'white', 'layer')]} />);
    const text = screen.getByText('iOS and Android get red, because their code has no value');
    expect(screen.getByText('Web gets blue, as in its code')).toBeInTheDocument();
    expect(screen.getByText('Shop gets white, as the layer looks now')).toHaveAttribute('class', text.className);
  });
});

describe('after the update', () => {
  it('names the variant that was on screen when it still differs, and who needs what', async () => {
    await open(withOwnRadius);
    click('Match all to code');
    chooseVariant('Secondary, medium');
    click('Match all to code');
    click('Update variables');
    await screen.findByRole('radio', { name: /button-code-sync/ });
    click('Update and create report');
    await screen.findByRole('heading', { level: 1, name: /Variables updated/ });
    expect(screen.getByText('Secondary, medium: 1 value still differs')).toBeInTheDocument();
    expect(screen.getByText('button/radius: Primary needs 8, Secondary needs 12. Give those variants their own variables in Figma.')).toBeInTheDocument();
    click('Open Secondary, medium');
    expect(onVariant).toHaveBeenLastCalledWith(expect.stringContaining('Style=Secondary'));
  });
  it('names the variants that are left, and opens them', async () => {
    await open();
    click('Match all to code');
    click('Update variables');
    await screen.findByRole('radio', { name: /button-code-sync/ });
    click('Preview report');
    expect(within(screen.getByRole('dialog')).getByText('Primary, small: 1 value still differs')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Open Primary, small' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Back to the update' }));
    click('Update and create report');
    await screen.findByRole('heading', { level: 1, name: /Variables updated/ });
    expect(screen.getByText('Primary, small: 1 value still differs')).toBeInTheDocument();
    expect(screen.getByText('value still differs').previousSibling).toHaveTextContent('1');
    click('Open Primary, small');
    expect(onVariant).toHaveBeenCalledWith(expect.stringContaining('Size=Small'));
    click('Open report');
    expect(button('Open Primary, small')).toBeInTheDocument();
  });
  it('lists the modes that were filled, before and after', async () => {
    await open();
    chooseVariant('Primary, small');
    click('Match all to code');
    click('Update variables');
    await screen.findByRole('radio', { name: /button-code-sync/ });
    const lists = () => within(screen.getByRole('list', { name: 'Also filled' }));
    expect(lists().getByText(NO_VALUE)).toBeInTheDocument();
    expect(lists().getByText('Android gets blue/700, Shop gets orange/700, as in the default variant of the code')).toBeInTheDocument();
    click('Update and create report');
    await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: /Variables updated/ })).toBeInTheDocument());
    expect(lists().getByText(NO_VALUE)).toBeInTheDocument();
    // 6 in the numbers above, 6 and 3 here.
    expect(screen.getByText('Variants share some of these values. The number above counts each value once.')).toBeInTheDocument();
    click('Open report');
    expect(lists().getByText(NO_VALUE)).toBeInTheDocument();
  });
});
