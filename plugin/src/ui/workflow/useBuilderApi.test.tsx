import { describe, expect, it } from 'vitest';
import { act, waitFor } from '@testing-library/react';
import { componentId } from '../../core/mapping';
import { BRAND_ID, IOS_MODE_ID, PLATFORM_ID, PRIMITIVES_ID } from '../dev/mockCatalog';
import type { AppState } from '../state/reducer';
import { fakeWorkflowState } from '../testing/fakeWorkflow';
import { renderWorkflow } from '../testing/renderWorkflow';

/** Screen 3 with scanned code and a read library, but no mode chosen yet. */
const fresh = (over: Partial<AppState> = {}): AppState => ({
  ...fakeWorkflowState(3), catalog: undefined, modeCollectionId: undefined, sourceModes: {}, ...over,
});

function setup(state: AppState, extra: Parameters<typeof renderWorkflow>[1] = {}) {
  const hook = renderWorkflow(state, extra);
  const builder = () => hook.result.current.wf.builder;
  const mapping = (id: string) => builder().mappings.find((m) => m.mapping.id === id)!;
  const optionId = (source: string, name: string) => builder().sources.find((s) => s.id === source)!.options.find((o) => o.label === name)!.id;
  return { ...hook, builder, mapping, optionId };
}

describe('MappingBuilderApi — modes', () => {
  it('preselects the collection whose modes are named like the sources, and their modes', async () => {
    const { builder } = setup(fresh());
    await waitFor(() => expect(builder().modeCollectionId).toBe(PLATFORM_ID));
    expect(builder().sources.map((s) => s.modeName)).toEqual(['iOS', 'Android', 'Web']);
    expect(builder().counts).toEqual({ mappings: 3, selected: 3, pairs: 10, blockedLinks: 0 });
    expect(builder().collections.find((c) => c.collection.name === 'Brand · Android')).toMatchObject({ parentName: 'Brand', canCreateMode: false });
  });

  it('does not bring back a mode the user cleared, but suggests one for a new or renamed source', async () => {
    const { builder, result } = setup(fresh());
    await waitFor(() => expect(builder().sources[1].modeName).toBe('Android'));
    act(() => builder().setSourceMode('android', undefined));
    expect(builder().sources[1].mode).toBeUndefined();
    expect(builder().counts.blockedLinks).toBe(3);
    act(() => result.current.app.dispatch({ type: 'source-add', source: { id: 'web-2', platform: 'web', label: 'Shop' } }));
    expect(builder().sources.find((s) => s.id === 'web-2')?.mode).toBeUndefined();
    act(() => result.current.app.dispatch({ type: 'source-rename', id: 'web-2', label: 'Android' }));
    await waitFor(() => expect(builder().sources.find((s) => s.id === 'web-2')?.modeName).toBe('Android'));
    expect(builder().sources[1].mode).toBeUndefined();
  });

  it('clears the modes of another collection and creates new modes by name', async () => {
    const { builder, mapping } = setup(fresh());
    await waitFor(() => expect(builder().modeCollectionId).toBe(PLATFORM_ID));
    expect(builder().modes.filter((m) => m.isNew).map((m) => m.name)).toEqual(['Web promo']);
    act(() => builder().setModeCollection(BRAND_ID));
    expect(builder().sources.every((s) => s.mode === undefined)).toBe(true);
    expect(mapping('button').links[3].mode).toBeUndefined();
    expect(builder().modeForName('nova')).toMatchObject({ kind: 'existing', modeId: '1:1' });
    expect(builder().modeForName('  ')).toBeUndefined();
    act(() => builder().setSourceMode('ios', builder().modeForName('Phone')));
    expect(builder().sources[0]).toMatchObject({ modeName: 'Phone', mode: { kind: 'new', collectionId: BRAND_ID } });
    expect(builder().modes.find((m) => m.name === 'Phone')?.isNew).toBe(true);
  });

  it('falls back to the library summary when the catalog cannot be read, and says why', async () => {
    const { builder } = setup(fresh(), { 'variables:catalog': () => Promise.reject(new Error('No access')) });
    await waitFor(() => expect(builder().collectionsError).toBe('No access'));
    expect(builder().collections.map((c) => c.collection.id)).toContain(PRIMITIVES_ID);
    expect(builder().modeCollectionId).toBe(PLATFORM_ID);
  });
});

describe('MappingBuilderApi — mappings and links', () => {
  it('adds a second web button with its own mode', async () => {
    const base = fakeWorkflowState(3);
    const { builder, mapping, optionId } = setup({ ...base, mappings: base.mappings.map((m) => ({ ...m, links: m.links.filter((l) => l.id !== 'web:2') })) });
    expect(mapping('button').links).toHaveLength(3);
    act(() => builder().addLink('button', 'web', optionId('web', 'PromoButton')));
    // Same mode as the first web button: both links are blocked until one gets its own.
    expect(mapping('button').links.map((l) => l.issues.length > 0)).toEqual([false, false, true, true]);
    act(() => builder().setLinkMode('button', 'web:2', builder().modeForName('Web promo')));
    expect(mapping('button')).toMatchObject({ validLinks: 4, issues: [] });
    expect(mapping('button').links[3]).toMatchObject({ modeName: 'Web promo', inheritsMode: false });
    act(() => builder().setLinkMode('button', 'web:2', undefined));
    expect(mapping('button').links[3].inheritsMode).toBe(true);
    act(() => builder().removeLink('button', 'web:2'));
    expect(mapping('button').validLinks).toBe(3);
  });

  it('builds a mapping from scratch in one go', () => {
    const { builder, mapping, optionId } = setup(fakeWorkflowState(3));
    let ids: string[] = [];
    act(() => {
      ids = [builder().addMapping(' Promo '), builder().addMapping()];
      builder().addLink(ids[0], 'web', optionId('web', 'Button'));
      builder().addLink(ids[0], 'web', optionId('web', 'PromoButton'));
      builder().addLink(ids[0], 'ios', 'unknown');
    });
    expect(new Set(ids).size).toBe(2);
    expect(builder().focusedId).toBe(ids[1]);
    expect(mapping(ids[0])).toMatchObject({ mapping: { name: 'Promo', selected: true } });
    expect(mapping(ids[0]).links.map((l) => [l.link.id, l.component?.name])).toEqual([['web:1', 'Button'], ['web:2', 'PromoButton']]);
    const card = builder().figmaComponents.find((c) => c.name === 'Card');
    act(() => builder().chooseMaster(ids[0], card));
    act(() => builder().renameMapping(ids[0], 'Promo button'));
    expect(mapping(ids[0]).mapping).toMatchObject({ name: 'Promo button', figma: { name: 'Card' } });
    act(() => builder().removeMapping(ids[1]));
    expect(builder().focusedId).toBe('button');
    act(() => builder().setSelected(['button', 'chip'], false));
    expect(builder().counts.selected).toBe(2);
  });

  it('lists every component with the mappings that use it, and swaps the component of a link', () => {
    const { builder, mapping, optionId } = setup(fakeWorkflowState(3));
    const web = builder().sources.find((s) => s.id === 'web')!;
    expect(web.options.map((o) => o.label)).toEqual(['Button', 'Chip', 'Input', 'PromoButton']);
    expect(web.options[3]).toMatchObject({ usedBy: ['button'], detail: 'packages/marketing/src/PromoButton.tsx:6' });
    expect(web.stacks).toBe('React + Tailwind + CSS');
    act(() => builder().changeLink('button', 'web:2', optionId('web', 'Input')));
    const link = mapping('button').links[3];
    expect(link).toMatchObject({ component: { name: 'Input' }, modeName: 'Web promo', link: { id: 'web:2' } });
    expect(componentId(link.link.component)).toBe(optionId('web', 'Input'));
  });

  it('offers a few candidates for the master with reasons', () => {
    const { builder } = setup(fakeWorkflowState(3));
    const [best] = builder().masterCandidates('button');
    expect(best.figma.name).toBe('Button');
    expect(best.reasons.length).toBeGreaterThan(0);
    expect(builder().masterCandidates('nope')).toEqual([]);
  });
});

describe('MappingBuilderApi — focused mapping', () => {
  it('loads the master of the focused mapping only and maps the variants of every link', async () => {
    const state = fakeWorkflowState(3);
    const { builder, bridge } = setup({ ...state, mappings: state.mappings.map((m) => ({ ...m, links: m.links.map((l) => ({ ...l, variantMap: [] })) })) });
    expect(builder().variantMap('button', 'ios:1')).toEqual([]);
    await waitFor(() => expect(builder().variantMap('button', 'ios:1').map((m) => m.figmaProp)).toEqual(['Variant', 'Size']));
    expect(builder().variantMap('button', 'web:1').map((m) => m.codeProp)).toEqual(['variant', 'size']);
    expect(builder().figmaSpec('chip').status).toBe('idle');
    const inspected = bridge.calls.filter((c) => c.type === 'figma:inspect').map((c) => c.payload);
    expect(inspected).toEqual([{ nodeId: '10:0', target: { collectionId: PLATFORM_ID, modeId: IOS_MODE_ID } }]);
    act(() => builder().focus('chip'));
    await waitFor(() => expect(builder().figmaSpec('chip').status).toBe('ready'));
  });

  it('shows a failed load once and tries again when the mapping is focused again', async () => {
    let asked = 0;
    const { builder } = setup(fakeWorkflowState(3), { 'figma:inspect': () => { asked += 1; return Promise.reject(new Error('Gone')); } });
    await waitFor(() => expect(builder().figmaSpec('button')).toEqual({ status: 'error', error: 'Gone' }));
    await act(async () => { await new Promise((r) => setTimeout(r, 20)); });
    expect(asked).toBe(1);
    act(() => builder().focus('button'));
    await waitFor(() => expect(asked).toBe(2));
  });
});
