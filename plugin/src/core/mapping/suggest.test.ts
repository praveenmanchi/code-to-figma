import { describe, expect, it } from 'vitest';
import { masterCandidates, suggestMasters } from './masters';
import { componentId, componentsOf, findComponent, nextSourceId } from './sources';
import { mergeMappings, newLink, newMapping, nextLinkId, suggestMappings, withoutSource } from './suggest';
import { comp, fig, frozen, mapping, source } from './testUtils';

const web = source('web', 'web', 'Web', [comp('PrimaryButton', 'web', 'a.tsx'), comp('Button', 'web', 'b.tsx'), comp('Card', 'web', 'c.tsx')]);
const ios = source('ios', 'ios', 'iOS', [comp('AcmeButton', 'ios', 'A.swift')]);
const web2 = source('web-2', 'web', 'Shop', [comp('Button', 'web', 'b.tsx')]);
const names = (m: { links: readonly { sourceId: string; component: { name: string } }[] }) => m.links.map((l) => `${l.sourceId}:${l.component.name}`);

describe('sources', () => {
  it('lists every component, also with the same normalised name or none', () => {
    const odd = { ...comp('日本', 'web'), key: '' };
    expect(componentsOf(source('web', 'web', 'Web', [...web.index!.components, odd])).map((c) => c.name)).toEqual(['PrimaryButton', 'Button', 'Card', '日本']);
    expect(componentsOf(source('web', 'web', 'Web'))).toEqual([]);
  });
  it('identifies components by name and file', () => {
    expect(componentId({ name: 'Button', file: 'b.tsx' })).not.toBe(componentId({ name: 'Button', file: 'c.tsx' }));
    expect(findComponent(web, { name: 'Button', file: 'b.tsx' })?.line).toBe(1);
    expect(findComponent(web, { name: 'Button', file: 'a.tsx' })).toBeUndefined();
  });
  it('numbers added sources', () => {
    expect(nextSourceId([ios, web], 'web')).toBe('web-2');
    expect(nextSourceId([web, { id: 'web-4' }], 'web')).toBe('web-5');
    expect(nextSourceId([], 'ios')).toBe('ios');
  });
});

describe('suggestMappings', () => {
  it('links one component per source, also for two sources of one platform', () => {
    const out = suggestMappings(frozen([ios, web, web2]));
    expect(out.map((m) => m.id)).toEqual(['button', 'card']);
    expect(out[0]).toMatchObject({ name: 'Button', selected: false });
    expect(names(out[0])).toEqual(['ios:AcmeButton', 'web:Button', 'web-2:Button']);
  });
  it('prefers an Android layout over the style of the same name', () => {
    const style = comp('Button', 'android', 'app/src/main/res/values/styles.xml');
    const layout = comp('btn_primary', 'android', 'app/src/main/res/layout/btn_primary.xml');
    expect(names(suggestMappings([source('android', 'android', 'Android', [style, layout])])[0])).toEqual(['android:btn_primary']);
    expect(names(suggestMappings([source('android', 'android', 'Android', [style])])[0])).toEqual(['android:Button']);
  });
  it('makes ids that are unique in the mapping', () => {
    const first = newLink([], 'web', comp('A', 'web'));
    expect([first.id, nextLinkId([first], 'web'), nextLinkId([first], 'web-2')]).toEqual(['web:1', 'web:2', 'web-2:1']);
    expect(newMapping([newMapping([])]).id).toBe('custom-2');
  });
});

describe('mergeMappings', () => {
  const known = { web: componentsOf(web).map(componentId), ios: componentsOf(ios).map(componentId) };
  const promo = { ...newLink([{ id: 'web:1' }], 'web', comp('PrimaryButton', 'web', 'a.tsx')), mode: { kind: 'new' as const, collectionId: 'c', name: 'Promo' } };
  const edited = frozen(suggestMappings([ios, web]).map((m) => (m.id === 'button' ? { ...m, name: 'My button', selected: true, figma: fig('k'), figmaOrigin: 'manual' as const, links: [...m.links, promo] } : m)));

  it('keeps everything the user chose when the code did not change', () => {
    expect(mergeMappings(edited, [ios, web], known)).toEqual(edited);
  });
  it('adds a new source to the mapping of the same name', () => {
    const out = mergeMappings(edited, [ios, web, web2], known);
    expect(names(out[0])).toEqual(['ios:AcmeButton', 'web:Button', 'web:PrimaryButton', 'web-2:Button']);
    expect(out[0]).toMatchObject({ name: 'My button', figmaOrigin: 'manual' });
  });
  it('leaves a mapping alone that the user made into another component', () => {
    const shop = source('ios', 'ios', 'iOS', [comp('Button', 'ios'), comp('PromoTile', 'ios')]);
    const [button] = suggestMappings([source('ios', 'ios', 'iOS', [comp('Button', 'ios')])]);
    const card = { ...button, name: 'Card', selected: true, figma: fig('card', 'Card'), figmaOrigin: 'manual' as const, links: [{ ...button.links[0], component: comp('PromoTile', 'ios') }] };
    const android = source('android', 'android', 'Android', [comp('btn_primary', 'android')]);
    const seen = { ios: componentsOf(shop).map(componentId) };
    const out = mergeMappings(frozen([card]), [shop, android], seen);
    expect(out.find((m) => m.id === 'button')).toEqual(card);
    const added = out.filter((m) => m.id !== 'button');
    expect(added.map((m) => [m.id, names(m)])).toEqual([['button-2', ['android:btn_primary']]]);
    // A later folder with the same name joins the new mapping, not the renamed one.
    const web3 = source('web', 'web', 'Web', [comp('Button', 'web')]);
    const later = mergeMappings(out, [shop, android, web3], { ...seen, android: componentsOf(android).map(componentId) });
    expect(later).toHaveLength(2);
    expect(names(later.find((m) => m.id === 'button-2')!)).toEqual(['android:btn_primary', 'web:Button']);
  });
  it('refreshes lines and removes vanished components', () => {
    const rescanned = source('web', 'web', 'Web', [comp('PrimaryButton', 'web', 'a.tsx', 40)]);
    const out = mergeMappings(edited, [ios, rescanned], known);
    expect(out.map((m) => m.id)).toEqual(['button']);
    expect(names(out[0])).toEqual(['ios:AcmeButton', 'web:PrimaryButton']);
    expect(out[0].links[1]).toEqual({ ...promo, component: { ...promo.component, line: 40 } });
  });
  it('keeps links of a source that is not scanned right now', () => {
    expect(mergeMappings(edited, [ios, source('web', 'web', 'Web')], known)).toEqual(edited);
  });
  it('does not bring back what the user removed, but suggests new components', () => {
    const unlinked = [{ ...edited[0], links: edited[0].links.slice(0, 1) }];
    const more = source('web', 'web', 'Web', [...web.index!.components, comp('Chip', 'web')]);
    const out = mergeMappings(unlinked, [ios, more], known);
    // Equal source counts sort by name: "Chip" before "My button".
    expect(out.map((m) => m.id)).toEqual(['chip', 'button']);
    expect(names(out[1])).toEqual(['ios:AcmeButton']);
  });
  it('keeps custom, selected or hand-paired mappings without links and drops plain ones', () => {
    const card = suggestMappings([web])[1];
    const empty = source('web', 'web', 'Web', []);
    expect(mergeMappings([card], [empty])).toEqual([]);
    expect(mergeMappings([{ ...card, selected: true }], [empty])).toHaveLength(1);
    expect(mergeMappings([newMapping([])], [empty])).toHaveLength(1);
  });
  it('takes a better cased name from a new source unless it was edited', () => {
    const [m] = suggestMappings([source('android', 'android', 'Android', [comp('text_field', 'android')])]);
    expect(m.name).toBe('Textfield');
    const field = source('ios', 'ios', 'iOS', [comp('TextFieldView', 'ios')]);
    expect(mergeMappings([m], [field])[0].name).toBe('TextField');
    expect(mergeMappings([{ ...m, name: 'Field' }], [field])[0].name).toBe('Field');
  });
  it('keeps the casing when a later source has a lower-case file name', () => {
    const ios1 = source('ios', 'ios', 'iOS', [comp('Chip', 'ios')]);
    const android = source('android', 'android', 'Android', [comp('chip', 'android')]);
    expect(mergeMappings(suggestMappings([ios1]), [ios1, android], { ios: componentsOf(ios1).map(componentId) })[0].name).toBe('Chip');
  });
  it('removes a source from every mapping', () => {
    const out = withoutSource(edited, 'web');
    expect(out.map(names)).toEqual([['ios:AcmeButton']]);
  });
});

describe('suggestMasters', () => {
  const button = mapping({ id: 'button', name: 'Button', links: [newLink([], 'web', comp('Button', 'web', 'b.tsx'))] });
  const buttons = mapping({ id: 'buttons', name: 'Buttons', links: [newLink([], 'web', comp('Buttons', 'web'))] });
  const figma = [fig('btn', 'Button'), fig('av', 'Avatar')];

  it('does not assign one master to two mappings', () => {
    const out = suggestMasters(frozen([buttons, button]), figma, [web]);
    expect(out[1]).toMatchObject({ figma: { key: 'btn' }, figmaOrigin: 'suggested', confidence: 1 });
    expect(out[0].figma).toBeUndefined();
  });
  it('keeps manual choices, also "None", and does not suggest what is used by hand', () => {
    const manual = { ...buttons, figma: fig('btn', 'Button'), figmaOrigin: 'manual' as const };
    const out = suggestMasters([manual, { ...button, figma: fig('btn', 'Button'), figmaOrigin: 'suggested' as const, confidence: 1 }], figma, [web]);
    expect(out[0]).toBe(manual);
    expect(out[1].figma).toBeUndefined();
    expect(out[1].confidence).toBeUndefined();
    const none = { ...button, figmaOrigin: 'manual' as const };
    expect(suggestMasters([none], figma, [web])[0]).toBe(none);
  });
  it('keeps a manual master that is not listed, replaces a suggested one and refreshes summaries', () => {
    const gone = fig('gone', 'Gone');
    expect(suggestMasters([{ ...button, figma: gone, figmaOrigin: 'manual' }], figma, [web])[0].figma).toBe(gone);
    expect(suggestMasters([{ ...button, figma: gone, figmaOrigin: 'suggested' }], figma, [web])[0].figma?.key).toBe('btn');
    expect(suggestMasters([{ ...button, figma: { ...fig('btn', 'Old') }, figmaOrigin: 'manual' }], figma, [web])[0].figma?.name).toBe('Button');
  });
  it('changes nothing without a library, without links, or outside `only`', () => {
    expect(suggestMasters([button], [], [web])).toEqual([button]);
    expect(suggestMasters([mapping({ id: 'custom-1', name: 'Button' })], figma, [web])[0].figma).toBeUndefined();
    expect(suggestMasters([button], figma, [web], { only: new Set(['x']) })[0].figma).toBeUndefined();
  });
  it('scores on every linked component and the mapping name', () => {
    const custom = { ...button, name: 'Avatar' };
    expect(masterCandidates(custom, figma, []).slice(0, 2).map((c) => c.confidence)).toEqual([1, 1]);
  });
});
