// What several variants share, and what no folder has.
import { beforeAll, describe, expect, it } from 'vitest';
import { demoInput } from '../../testing/demoView';
import { nativeOnly, withOwnRadius, withoutPrimary } from '../../testing/buttonInputs';
import { needKey } from './clashes';
import { compareAll } from './coverage';
import { editValue } from './edits';
import { inventoryFrom } from './inventory';
import type { Edits } from './pending';
import type { ViewInput } from './rows';
import { codeProp, flow, px, renamed, sharedPadding, SHOP, WEB, withCode } from './testInputs';

let input: ViewInput;
beforeAll(async () => { input = await demoInput(); });

describe('a default of Figma that the code lacks', () => {
  it('is not compared with the default of the code, and never overwritten', () => {
    const { show, match } = flow(withoutPrimary(input));
    const view = show('Primary, medium');
    expect(view.columns[0].missingVariant).toEqual(['Primary']);
    expect(view.rows.find((r) => r.label === 'Background')!.cells[0]).toMatchObject({ status: 'no-code', note: 'Primary has no matching name in Web code' });
    expect(view.rows.find((r) => r.label === 'Height')!.cells[0].status).not.toBe('no-code');
    expect(Object.values(match('Primary, medium')).map((e) => e.label)).not.toEqual(expect.arrayContaining(['Background']));
    expect(show('Secondary, medium').columns[0].missingVariant).toEqual([]);
  });
});

describe('a variable whose variants need different values', () => {
  const radiusRow = (view: ReturnType<ReturnType<typeof flow>['show']>) => view.rows.find((r) => r.label === 'Corner radius')!;
  const radius = (view: ReturnType<ReturnType<typeof flow>['show']>) => radiusRow(view).cells[0];
  const keyOf = (view: ReturnType<ReturnType<typeof flow>['show']>) => needKey(radiusRow(view), radius(view));
  it('is marked in both variants', () => {
    const { show, coverage } = flow(withOwnRadius(input));
    const [primary, secondary] = ['Primary, medium', 'Secondary, medium'].map((n) => coverage(n).needs[keyOf(show(n))]);
    expect(primary.text).toBe('Also used by Secondary, which needs 12');
    expect(secondary.text).toMatch(/^Also used by Primary, which needs \d+$/);
  });
  it('keeps the match of the other variant, and does not send the user in circles', () => {
    const { show, coverage, match } = flow(withOwnRadius(input));
    const names = ['Primary, medium', 'Primary, small', 'Secondary, medium', 'Secondary, small'];
    const all = names.reduce<Edits>((edits, n) => match(n, edits), {});
    expect(radius(show('Primary, medium', all)).status).toBe('match');
    expect(radius(show('Secondary, medium', all)).status).toBe('differs');
    names.forEach((n) => {
      expect(coverage(n, all)).toMatchObject({ others: 0, clashes: 1 });
      expect(coverage(n, all).next).toBeUndefined();
      expect(match(n, all)).toEqual(all);
    });
    expect(coverage('Secondary, medium', all).needs[keyOf(show('Secondary, medium', all))].kept).toBe(true);
    expect(coverage('Primary, medium', all).total).toBe(1);
    expect(coverage('Primary, medium', all).clashCases).toEqual([{ name: 'button/radius', kind: 'variant', needs: [{ who: 'Primary', text: '8' }, { who: 'Secondary', text: '12' }] }]);
  });
  it('is not one when only the unit differs', () => {
    const web = input.columns[WEB];
    const { variantProps, props } = web.component!.spec!;
    const own = [...props.filter((p) => p.field !== 'radius'), codeProp('radius', px(16)), codeProp('radius', { type: 'number', value: 1, unit: 'rem' }, { style: 'secondary' })];
    const { coverage, show } = flow({ ...input, columns: [withCode(web, variantProps, own)] });
    expect(coverage('Primary, medium')).toMatchObject({ needs: {}, clashes: 0 });
    expect(radius(show('Secondary, medium')).code?.text).toBe('16');
  });
  it('is not one when both variants have the value they need', () => {
    const { coverage } = flow(input);
    expect(coverage('Primary, medium')).toMatchObject({ clashes: 0, needs: {} });
  });
});

describe('a variable that two properties of one variant share', () => {
  const NAME = 'Primary, medium';
  const padding = (view: ReturnType<ReturnType<typeof flow>['show']>) => view.rows.filter((r) => /padding/.test(r.label));
  it('is counted once, and names the other property', () => {
    const { show, coverage, idOf } = flow(sharedPadding(input));
    const view = show(NAME);
    const { needs, differs, total, others } = coverage(NAME);
    expect(padding(view).map((r) => [r.label, r.cells[0].status, needs[needKey(r, r.cells[0])].text])).toEqual([
      ['Side padding', 'differs', 'Also used for top and bottom padding, which needs 12'],
      ['Top and bottom padding', 'differs', 'Also used for side padding, which needs 24'],
    ]);
    expect(view.counts.differs).toBe(differs[idOf(NAME)]);
    expect(view.columns[0].differs).toBe(view.counts.differs);
    expect(total).toBe(view.counts.differs + others);
  });
  it('keeps its first match when everything is matched again', () => {
    const { show, coverage, match } = flow(sharedPadding(input));
    const once = match(NAME);
    expect(padding(show(NAME, once)).map((r) => r.cells[0].status)).toEqual(['match', 'differs']);
    expect(match(NAME, once)).toEqual(once);
    expect(coverage(NAME, once).clashCases).toEqual([{ name: 'button/padding-x', kind: 'property', needs: [{ who: 'side padding', text: '24' }, { who: 'top and bottom padding', text: '12' }] }]);
  });
});

describe('a variant whose names do not match the code', () => {
  const statuses = (view: ReturnType<ReturnType<typeof flow>['show']>) => Object.fromEntries(view.rows.map((r) => [r.label, r.cells[0].status]));
  it('compares default with default, as when the names are the same', () => {
    const same = flow({ ...input, columns: [input.columns[WEB]] });
    ([{ medium: 'comfortable', small: 'compact' }, { primary: 'brand', secondary: 'neutral' }] as const).forEach((names) => {
      const view = flow(renamed(input, names)).show('Primary, medium');
      expect(view.counts).toEqual(same.show('Primary, medium').counts);
      expect(view.columns[0].missingVariant).toEqual([]);
    });
  });
  it('compares what does not depend on the value the code lacks', () => {
    const { show } = flow(renamed(input, { primary: 'brand', secondary: 'neutral' }));
    const found = show('Secondary, medium');
    expect(found.columns[0].missingVariant).toEqual(['Secondary']);
    expect(statuses(found)).toMatchObject({ Background: 'no-code', 'Corner radius': 'match', 'Font size': 'match', 'Font weight': 'match', Height: 'match' });
  });
  it('is never called a match when nothing was compared', () => {
    const web = input.columns[WEB];
    const props = [codeProp('background', { type: 'color', r: 1, g: 0, b: 0, a: 1 }, { style: 'secondary' })];
    const spec = { ...web.spec, variantProps: web.spec.variantProps.map((p) => (p.name === 'Style' ? { ...p, values: ['Primary', 'Danger'] } : p)), props: web.spec.props.filter((p) => p.variant?.Style === 'Primary') };
    const { coverage } = flow({ ...input, columns: [withCode({ ...web, spec }, [{ name: 'style', values: ['brand', 'secondary'], defaultValue: 'brand' }], props)] });
    expect(coverage('Primary, medium').nothing).toEqual([{ prop: 'Style', figma: ['Primary', 'Danger'], sourceLabel: 'Web', code: ['brand', 'secondary'] }]);
    expect(flow(input).coverage('Primary, medium').nothing).toBeUndefined();
  });
});

describe('the next variant', () => {
  it('is the one that adds the most, and says how much each one shares', () => {
    const { coverage, idOf } = flow(input);
    const small = coverage('Primary, small');
    expect(small.next?.label).toBe('Primary, medium, default');
    expect(small.rest[0]).toMatchObject({ differs: 6, variant: { label: 'Primary, medium, default' } });
    const medium = coverage('Primary, medium');
    expect(medium.rest.map((r) => r.differs)).toEqual([1]);
    expect(medium.shared[idOf('Primary, small')]).toBe(5);
    expect(medium.shared[idOf('Secondary, medium')]).toBe(6);
  });
});

describe('a variant that is in no folder', () => {
  it('is named', () => {
    const { coverage } = flow(nativeOnly(input));
    expect(coverage('Primary, medium')).toMatchObject({ absent: ['Small', 'Secondary'], shownAbsent: false });
    expect(coverage('Secondary, medium').shownAbsent).toBe(true);
    expect(flow(input).coverage('Primary, medium').absent).toEqual([]);
  });
  it('is named as a combination when each folder has one part of it', () => {
    const [ios, web] = [input.columns[SHOP], input.columns[WEB]];
    const columns = [
      withCode(ios, [{ name: 'size', values: ['medium', 'small'], defaultValue: 'medium' }], [codeProp('height', px(40))]),
      withCode(web, [{ name: 'style', values: ['primary', 'secondary'], defaultValue: 'primary' }], [codeProp('height', px(40))]),
    ];
    expect(flow({ ...input, columns }).coverage('Primary, medium').absent).toEqual(['Secondary, small']);
  });
  it('shows a value that was picked by hand in the list of variables', () => {
    const from = nativeOnly(input);
    const { show } = flow(from);
    const view = show('Secondary, medium');
    const row = view.rows.find((r) => r.label === 'Background')!;
    const edits = editValue({}, view, row, row.cells[1], { type: 'color', r: 1, g: 0, b: 0, a: 1 });
    const white = inventoryFrom(compareAll({ ...from, edits }), from).notInCode.find((i) => i.name === 'white')!;
    expect(white.values[1]).toMatchObject({ edited: true, shown: { text: '#FF0000' } });
    expect(white.values[0].edited).toBeUndefined();
  });
});
