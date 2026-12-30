import { beforeAll, describe, expect, it } from 'vitest';
import { footerText, leftNotes, shortText } from '../../screens/coverageText';
import { nativeOnly } from '../../testing/buttonInputs';
import { demoInput } from '../../testing/demoView';
import { missingReason, missingShort } from './missingText';
import type { ViewInput } from './rows';
import { flow, renamed, WEB, withCode } from './testInputs';

let input: ViewInput;
beforeAll(async () => { input = await demoInput(); });
const NONE = { changed: 0, differs: 0, matches: 3 };

describe('a variant the code has under another name', () => {
  const names = { medium: 'comfortable', small: 'compact' };
  it('is not called absent, and the name in the code is given', () => {
    const { show, coverage } = flow(renamed(input, names));
    const [column] = show('Primary, small').columns;
    expect(column).toMatchObject({ missingVariant: ['Small'], otherNames: [{ value: 'Small', names: ['compact'] }] });
    const found = coverage('Primary, medium');
    expect(found).toMatchObject({ absent: [], unmatched: [{ value: 'Small', names: ['compact'], sourceLabel: 'Web' }] });
    expect(found.nothing).toBeUndefined();
    const why = 'Small was not compared: Web code has compact, which does not match by name.';
    expect(footerText(NONE, { ...found, others: 0 }, 'Primary, medium')).toEqual({ done: false, text: `Everything that can be compared matches. ${why}` });
    expect(shortText(NONE, { ...found, rest: [], needs: {}, clashCases: [] }, 'Primary, medium').text).toBe('Matches. Small not compared');
    expect(leftNotes(found)).toContain(why);
  });
  it('is marked in the cells that depend on it', () => {
    const cells = flow(renamed(input, { primary: 'brand', secondary: 'neutral' })).show('Secondary, medium').rows.map((r) => r.cells[0]);
    expect(cells.find((c) => c.noVariant)?.note).toBe('Secondary has no matching name in Web code');
  });
  it('stays absent when the code has no name left for it', () => {
    const { coverage, show } = flow(nativeOnly(input));
    expect(coverage('Primary, medium')).toMatchObject({ absent: ['Small', 'Secondary'], unmatched: [] });
    expect(show('Secondary, medium').columns[0].otherNames).toEqual([]);
  });
});

describe('code without values', () => {
  it('is the reason, not its names', () => {
    const web = input.columns[WEB];
    const { coverage } = flow({ ...input, columns: [withCode(web, [{ name: 'style', values: ['cta', 'ghost'], defaultValue: 'cta' }], [])] });
    expect(coverage('Primary, medium').nothing).toEqual([]);
  });
});

describe('the sentences', () => {
  it('tell absent and renamed values apart', () => {
    const others = [{ value: 'Small', names: ['compact', 'tiny'] }];
    expect(missingShort(['Secondary'])).toBe('No Secondary in code');
    expect(missingShort(['Secondary', 'Small'], others, 'Web code')).toBe('Secondary or Small have no matching name in Web code');
    expect(missingReason('Web', ['Secondary', 'Small'], others)).toBe('The Web code has no Secondary variant. The Web code has compact or tiny, which does not match Small by name.');
  });
});
