import { describe, expect, it } from 'vitest';
import {
  appliedChoice, defaultModeCollection, linkMode, modeChoiceForName, modeCollections, modeKey, modeNameOf, modeSlug, newModeTempId, sameMode,
  settledChoice, suggestSourceModes, withCreatedModes,
} from './modes';
import { targetFor } from './target';
import { BRAND, BRAND_IOS, COLLECTIONS, NESTED, PLATFORMS_COLLECTION as PLAT, source } from './testUtils';

const existing = (collectionId: string, modeId: string) => ({ kind: 'existing' as const, collectionId, modeId });
const fresh = (collectionId: string, name: string) => ({ kind: 'new' as const, collectionId, name });

describe('mode identity', () => {
  it('ignores case, space and punctuation', () => {
    expect(modeSlug(' Web – Promo ')).toBe('webpromo');
    expect(newModeTempId('plat', 'Web promo')).toBe('tmp:mode:plat:webpromo');
    expect(sameMode(fresh('plat', 'Web promo'), fresh('plat', 'web-promo'))).toBe(true);
    expect(sameMode(fresh('plat', 'x'), fresh('brand', 'x'))).toBe(false);
    expect(sameMode(undefined, undefined)).toBe(true);
    expect(sameMode(existing('plat', 'p0'), undefined)).toBe(false);
  });
  it('keeps names without latin letters apart', () => {
    expect(modeSlug('日本')).not.toBe(modeSlug('中国'));
    expect(modeSlug('★')).toBe('★');
  });
  it('names choices', () => {
    expect(modeNameOf(existing('plat', 'p2'), COLLECTIONS)).toBe('Web');
    expect(modeNameOf(existing('plat', 'zz'), COLLECTIONS)).toBeUndefined();
    expect(modeNameOf(fresh('plat', ' Promo '), COLLECTIONS)).toBe('Promo');
  });
  it('uses the link mode before the source mode', () => {
    const modes = { web: existing('plat', 'p2') };
    expect(linkMode({ sourceId: 'web' }, modes)).toBe(modes.web);
    expect(linkMode({ sourceId: 'web', mode: fresh('plat', 'P') }, modes)?.kind).toBe('new');
    expect(linkMode({ sourceId: 'ios' }, modes)).toBeUndefined();
  });
});

describe('new modes', () => {
  it('turns a typed name into the existing or a new mode', () => {
    expect(modeChoiceForName(PLAT, 'web')).toEqual(existing('plat', 'p2'));
    expect(modeChoiceForName(PLAT, ' Web promo ')).toEqual(fresh('plat', 'Web promo'));
    expect(modeChoiceForName(PLAT, '  ')).toBeUndefined();
    expect(modeChoiceForName(BRAND_IOS, 'Zest')).toBeUndefined();
  });
  it('settles a new choice once the mode exists', () => {
    expect(settledChoice(fresh('plat', 'WEB'), COLLECTIONS)).toEqual(existing('plat', 'p2'));
    const promo = fresh('plat', 'Promo');
    expect(settledChoice(promo, COLLECTIONS)).toBe(promo);
  });
  it('points at the created mode after apply, and makes it resolvable', () => {
    const promo = fresh('plat', 'Promo');
    const ids = { [modeKey(promo)]: 'p9' };
    const done = appliedChoice(promo, ids);
    expect(done).toEqual(existing('plat', 'p9'));
    expect(appliedChoice(promo, {})).toBe(promo);
    const cols = withCreatedModes(COLLECTIONS, [promo, promo], ids);
    expect(cols[0].modes).toHaveLength(4);
    expect(modeNameOf(done, cols)).toBe('Promo');
    expect(cols[1]).toBe(BRAND);
  });
});

describe('suggestSourceModes', () => {
  const sources = [source('ios', 'ios', 'iOS'), source('android', 'android', 'Droid'), source('web', 'web', 'Web'), source('web-2', 'web', 'Marketing')];
  it('matches the label, then the platform, and never gives one mode to two sources', () => {
    expect(suggestSourceModes(sources, PLAT)).toEqual({ ios: existing('plat', 'p0'), android: existing('plat', 'p1'), web: existing('plat', 'p2') });
  });
  it('prefers the source whose label matches over an earlier one of the platform', () => {
    const out = suggestSourceModes([source('web', 'web', 'Shop'), source('web-2', 'web', 'WEB')], PLAT);
    expect(out).toEqual({ 'web-2': existing('plat', 'p2') });
  });
  it('never picks a brand mode, and returns additions only', () => {
    expect(suggestSourceModes(sources, BRAND)).toEqual({});
    expect(suggestSourceModes(sources, undefined)).toEqual({});
    expect(suggestSourceModes(sources, PLAT, { ios: existing('plat', 'p2') })).toEqual({ android: existing('plat', 'p1') });
  });
  it('leaves an ambiguous name to the user', () => {
    const twins = { ...PLAT, modes: [{ id: 'a', name: 'WEB' }, { id: 'b', name: 'w e b' }] };
    expect(suggestSourceModes([source('web', 'web', 'Web')], twins)).toEqual({});
  });
});

describe('collections', () => {
  it('offers bases and their direct extensions', () => {
    expect(modeCollections(COLLECTIONS).map((c) => c.id)).toEqual(['plat', 'brand', 'ext']);
  });
  it('defaults to the collection that matches the sources, else Brand, else most modes', () => {
    const sources = [source('web', 'web', 'Web')];
    expect(defaultModeCollection([BRAND, PLAT], sources)?.id).toBe('plat');
    expect(defaultModeCollection([{ ...PLAT, modes: PLAT.modes.slice(0, 2) }, BRAND], sources)?.id).toBe('brand');
    expect(defaultModeCollection([{ ...BRAND, id: 'x', name: 'X' }, { ...PLAT, id: 'y', modes: ['a', 'b', 'c'].map((n) => ({ id: n, name: n })) }], sources)?.id).toBe('y');
    expect(defaultModeCollection([], sources)).toBeUndefined();
  });
});

describe('targetFor', () => {
  const scope = { dimensions: 'this-brand', colors: 'this-brand' };
  it('targets a base mode', () => {
    expect(targetFor(existing('plat', 'p2'), COLLECTIONS, 'web')).toEqual({ brandCollectionId: 'plat', brandModeId: 'p2', brandModeName: 'Web', platform: 'web', scope });
  });
  it('targets an extended mode through its parent', () => {
    expect(targetFor(existing('ext', 'e1'), COLLECTIONS, 'ios')).toEqual({ brandCollectionId: 'brand', brandModeId: 'b1', brandModeName: 'Nova', platform: 'ios', extensionCollectionId: 'ext', scope });
  });
  it('uses the first mode as the baseline of a new mode', () => {
    expect(targetFor(fresh('plat', 'Promo'), COLLECTIONS, 'web')).toEqual({
      brandCollectionId: 'plat', brandModeId: 'p0', brandModeName: 'iOS', newMode: { tempId: 'tmp:mode:plat:promo', name: 'Promo' }, platform: 'web', scope,
    });
  });
  it('is undefined for modes that cannot be used', () => {
    expect(targetFor(existing('plat', 'zz'), COLLECTIONS, 'web')).toBeUndefined();
    expect(targetFor(existing('zz', 'p0'), COLLECTIONS, 'web')).toBeUndefined();
    expect(targetFor(fresh('ext', 'Promo'), COLLECTIONS, 'web')).toBeUndefined();
    expect(targetFor(fresh('plat', ' '), COLLECTIONS, 'web')).toBeUndefined();
    expect(targetFor(existing('nested', 'n0'), COLLECTIONS, 'web')).toBeUndefined();
    expect(targetFor(existing('ext', 'e0'), [BRAND_IOS, NESTED], 'web')).toBeUndefined();
  });
});
