import { describe, expect, it } from 'vitest';
import { suggestMasters } from './masters';
import { mergeMappings } from './suggest';
import { comp, fig, frozen, source } from './testUtils';
import type { ComponentMapping } from '../../shared/spec';

const ios = source('ios', 'ios', 'iOS', [comp('IconButton', 'ios')]);
const web = source('web', 'web', 'Web', [comp('Button', 'web')]);
const figma = [fig('btn', 'Button')];
const masters = (ms: readonly ComponentMapping[]): Record<string, string | undefined> => Object.fromEntries(ms.map((m) => [m.name, m.figma?.key]));
const scan = (first: typeof ios, second: typeof ios): ComponentMapping[] => {
  const one = suggestMasters(mergeMappings([], [first]), figma, [first]);
  return suggestMasters(frozen(mergeMappings(one, [first, second])), figma, [first, second]);
};

describe('suggestMasters over several scans', () => {
  it('gives the master to the better match whichever folder is read first', () => {
    expect(masters(suggestMasters(mergeMappings([], [ios]), figma, [ios]))).toEqual({ IconButton: 'btn' });
    expect(masters(scan(ios, web))).toEqual({ IconButton: undefined, Button: 'btn' });
    expect(masters(scan(web, ios))).toEqual(masters(scan(ios, web)));
  });

  it('lets the mapping that lost its master take another one', () => {
    const both = [...figma, fig('icon', 'Icon Buttn')];
    const one = suggestMasters(mergeMappings([], [ios]), figma, [ios]);
    expect(masters(suggestMasters(mergeMappings(one, [ios, web]), both, [ios, web]))).toEqual({ IconButton: 'icon', Button: 'btn' });
  });

  it('keeps an earlier suggestion on a tie and a manual choice always', () => {
    const shop = source('web-2', 'web', 'Shop', [comp('Button', 'web')]);
    const [held] = suggestMasters(mergeMappings([], [web]), figma, [web]);
    const rival: ComponentMapping = { ...held, id: 'a', links: held.links.map((l) => ({ ...l, sourceId: 'web-2' })), figma: undefined, figmaOrigin: undefined, confidence: undefined };
    const out = suggestMasters([rival, held], figma, [web, shop]);
    expect(out[1]).toEqual(held);
    expect(out[0].figma).toBeUndefined();
    const manual = scan(ios, web).map((m): ComponentMapping => (m.name === 'IconButton' ? { ...m, figma: figma[0], figmaOrigin: 'manual' } : { ...m, figma: undefined, figmaOrigin: undefined }));
    expect(masters(suggestMasters(manual, figma, [ios, web]))).toEqual({ IconButton: 'btn', Button: undefined });
  });
});
