import { describe, expect, it } from 'vitest';
import type { ComponentLink, ModeChoice } from '../../shared/spec';
import { pairsOf, pairsOfMapping } from './pairs';
import { newLink } from './suggest';
import { BRAND_IOS, COLLECTIONS, comp, fig, frozen, mapping, source } from './testUtils';
import { issuesOfLink, resolveLinks, validateMapping } from './validate';
import type { MappingContext } from './validate';

const button = comp('Button', 'web', 'b.tsx');
const promo = comp('PromoButton', 'web', 'p.tsx');
const swift = comp('AcmeButton', 'ios', 'A.swift');
const at = (modeId: string): ModeChoice => ({ kind: 'existing', collectionId: 'plat', modeId });
const fresh = (name: string, collectionId = 'plat'): ModeChoice => ({ kind: 'new', collectionId, name });
const ctx: MappingContext = frozen({
  sources: [source('ios', 'ios', 'iOS', [swift]), source('web', 'web', 'Web', [button, promo]), source('android', 'android', 'Android')],
  sourceModes: { ios: at('p0'), web: at('p2'), android: at('p1') },
  collections: COLLECTIONS,
});
const iosLink = newLink([], 'ios', swift);
const webLink = newLink([], 'web', button);
const promoLink = (mode?: ModeChoice): ComponentLink => ({ ...newLink([webLink], 'web', promo), ...(mode ? { mode } : {}) });
const make = (...links: ComponentLink[]) => mapping({ id: 'button', figma: fig('btn', 'Button'), confidence: 0.9, links });
const codes = (m: ReturnType<typeof make>, c = ctx) => validateMapping(m, c).map((i) => [i.code, ...i.linkIds]);

describe('validateMapping', () => {
  it('accepts one mode per link', () => {
    expect(codes(make(iosLink, webLink, promoLink(fresh('Web promo'))))).toEqual([]);
  });
  it('reports a missing master and no links', () => {
    expect(codes(mapping({ id: 'x' }))).toEqual([['missing-master'], ['no-links']]);
  });
  it('lets links share a mode, and needs none', () => {
    expect(codes(make(webLink, promoLink()))).toEqual([]);
    expect(codes(make(webLink), { ...ctx, sourceModes: {} })).toEqual([]);
    expect(codes(make({ ...webLink, mode: fresh(' ') }))).toEqual([]);
  });
  it('reports unknown and impossible modes per link', () => {
    expect(codes(make({ ...webLink, mode: at('gone') }))).toEqual([['unknown-mode', 'web:1']]);
    const message = (mode: ModeChoice, c = ctx) => validateMapping(make({ ...webLink, mode }), c)[0].message;
    expect(message(at('gone'))).toMatch(/no longer exists/);
    expect(message(fresh('Zest', 'ext'))).toMatch(/extended collection Brand · iOS/);
    expect(message(at('p2'), { ...ctx, collections: [] })).toMatch(/not loaded/);
    expect(message({ kind: 'existing', collectionId: 'ext', modeId: 'e0' }, { ...ctx, collections: [BRAND_IOS] })).toMatch(/no matching parent mode/);
  });
  it('reports code that is not available', () => {
    const missing = validateMapping(make({ ...webLink, component: { name: 'Gone', file: 'g.tsx', line: 1 } }, newLink([], 'android', comp('btn', 'android'))), ctx);
    expect(missing.map((i) => i.message)).toEqual(['Gone is no longer in Web. Pick another component.', 'Android is not scanned. Pick its code folder again.']);
    expect(issuesOfLink(missing, 'web:1')).toHaveLength(1);
  });
  it('resolves inherited and own modes', () => {
    const [a, b] = resolveLinks(make(webLink, promoLink(fresh('Promo'))), ctx);
    expect([a.modeName, a.component?.name, a.target?.brandModeId]).toEqual(['Web', 'Button', 'p2']);
    expect([b.modeName, b.target?.newMode?.tempId]).toEqual(['Promo', 'tmp:mode:plat:promo']);
  });
});

describe('the order of the folders', () => {
  it('is the one of the settings, however the links were added', () => {
    const android = newLink([], 'android', comp('btn', 'android'));
    const gone = { ...newLink([], 'web', button), id: 'x:1', sourceId: 'x' };
    const mixed = frozen(make(gone, android, promoLink(), webLink, iosLink));
    expect(resolveLinks(mixed, ctx).map((r) => r.link.id)).toEqual(['ios:1', 'web:2', 'web:1', 'android:1', 'x:1']);
    expect(pairsOfMapping(mixed, ctx).map((p) => p.linkId)).toEqual(['ios:1', 'web:2', 'web:1']);
  });
});

describe('pairsOf', () => {
  it('derives one pair per valid link with its own target', () => {
    const pairs = pairsOf([frozen(make(iosLink, webLink, promoLink(fresh('Promo'))))], ctx);
    expect(pairs.map((p) => p.id)).toEqual(['button/ios:1', 'button/web:1', 'button/web:2']);
    expect(pairs[2]).toMatchObject({
      mappingId: 'button', linkId: 'web:2', sourceId: 'web', sourceLabel: 'Web', platform: 'web', confidence: 0.9, figma: { key: 'btn' },
      component: { name: 'PromoButton', file: 'p.tsx', line: 1 }, variantMap: [], target: { brandModeId: 'p0', newMode: { name: 'Promo' } },
    });
  });
  it('leaves out only the links with an issue', () => {
    expect(pairsOf([make(iosLink, webLink, promoLink(at('gone')))], ctx).map((p) => p.linkId)).toEqual(['ios:1', 'web:1']);
  });
  it('reads code without a mode in the first mode of the chosen collection', () => {
    const [pair] = pairsOf([make(webLink)], { ...ctx, sourceModes: {}, modeCollectionId: 'plat' });
    expect(pair).toMatchObject({ modeless: true, target: { brandCollectionId: 'plat', brandModeId: 'p0' } });
    expect(pairsOf([make(webLink)], ctx)[0].modeless).toBeUndefined();
  });
  it('still pairs code in a file without collections', () => {
    expect(pairsOf([make(webLink)], { ...ctx, sourceModes: {}, collections: [] })[0]).toMatchObject({ modeless: true, target: { brandCollectionId: '', brandModeId: '' } });
  });
  it('leaves out unselected mappings and mappings without a master', () => {
    const off = { ...make(iosLink), selected: false };
    expect(pairsOf([off, mapping({ id: 'x', links: [iosLink] })], ctx)).toEqual([]);
    expect(pairsOfMapping(off, ctx)).toHaveLength(1);
  });
});
