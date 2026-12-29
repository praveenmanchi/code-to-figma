import { describe, expect, it } from 'vitest';
import type { CollectionSummary } from '../../shared/types';
import type { LocalVariablesResponse } from './rest';
import { buildCreateExtensionBody, findPlatformExtensions, inferRole, summarizeLocalVariables } from './summaries';

function fixture(): LocalVariablesResponse {
  return {
    status: 200,
    error: false,
    meta: {
      variables: {},
      variableCollections: {
        'VariableCollectionId:3:1': {
          id: 'VariableCollectionId:3:1',
          key: 'ext-ios',
          name: 'Semantic / iOS',
          modes: [
            { modeId: '3:0', name: 'Light', parentModeId: '1:0' },
            { modeId: '3:1', name: 'Dark', parentModeId: '1:1' },
          ],
          defaultModeId: '3:0',
          remote: false,
          hiddenFromPublishing: false,
          variableIds: ['VariableID:1:5', 'VariableID:1:6'],
          isExtension: true,
          parentVariableCollectionId: 'VariableCollectionId:1:1',
          rootVariableCollectionId: 'VariableCollectionId:1:1',
          variableOverrides: { 'VariableID:1:5': { '3:0': { r: 0, g: 0, b: 1, a: 1 }, '3:1': { r: 0, g: 0, b: 0.5, a: 1 } }, 'VariableID:1:6': { '3:0': 8 } },
        },
        'VariableCollectionId:2:1': {
          id: 'VariableCollectionId:2:1',
          key: 'prim',
          name: 'Primitives',
          modes: [{ modeId: '2:0', name: 'Value' }],
          defaultModeId: '2:0',
          remote: false,
          hiddenFromPublishing: true,
          variableIds: ['VariableID:2:1'],
        },
        'VariableCollectionId:1:1': {
          id: 'VariableCollectionId:1:1',
          key: 'sem',
          name: 'Semantic',
          modes: [
            { modeId: '1:0', name: 'Light' },
            { modeId: '1:1', name: 'Dark' },
          ],
          defaultModeId: '1:0',
          remote: false,
          hiddenFromPublishing: false,
          variableIds: ['VariableID:1:5', 'VariableID:1:6', 'VariableID:1:7'],
        },
      },
    },
  };
}

describe('summarizeLocalVariables', () => {
  it('maps collections incl. extension fields and sorts parents first', () => {
    const out = summarizeLocalVariables(fixture());
    expect(out.map((c) => c.name)).toEqual(['Primitives', 'Semantic', 'Semantic / iOS']);
    const ext = out[2];
    expect(ext).toEqual({
      id: 'VariableCollectionId:3:1',
      key: 'ext-ios',
      name: 'Semantic / iOS',
      modes: [
        { id: '3:0', name: 'Light', parentModeId: '1:0' },
        { id: '3:1', name: 'Dark', parentModeId: '1:1' },
      ],
      variableCount: 2,
      isExtension: true,
      parentId: 'VariableCollectionId:1:1',
      rootId: 'VariableCollectionId:1:1',
      overrideCount: 3,
      remote: false,
      hiddenFromPublishing: false,
    });
    expect(out[0]).toMatchObject({ isExtension: false, variableCount: 1, hiddenFromPublishing: true });
    expect(out[0]?.parentId).toBeUndefined();
    expect(out[0]?.overrideCount).toBeUndefined();
  });

  it('does not mutate the response', () => {
    const resp = fixture();
    const snapshot = JSON.stringify(resp);
    summarizeLocalVariables(resp);
    expect(JSON.stringify(resp)).toBe(snapshot);
  });

  it('places nested extensions after their parents and orphans last', () => {
    const resp: LocalVariablesResponse = {
      meta: {
        variables: {},
        variableCollections: {
          c: { id: 'c', name: 'C ext of B', modes: [], variableIds: [], isExtension: true, parentVariableCollectionId: 'b' },
          o: { id: 'o', name: 'Orphan', modes: [], variableIds: [], isExtension: true, parentVariableCollectionId: 'missing' },
          b: { id: 'b', name: 'B ext of A', modes: [], variableIds: [], isExtension: true, parentVariableCollectionId: 'a' },
          a: { id: 'a', name: 'A', modes: [], variableIds: [] },
        },
      },
    };
    expect(summarizeLocalVariables(resp).map((c) => c.id)).toEqual(['a', 'b', 'c', 'o']);
  });

  it('treats a collection with parent id but no isExtension flag as an extension', () => {
    const resp: LocalVariablesResponse = {
      meta: { variables: {}, variableCollections: { x: { id: 'x', name: 'X', modes: [], variableIds: [], parentVariableCollectionId: 'p' } } },
    };
    expect(summarizeLocalVariables(resp)[0]).toMatchObject({ isExtension: true, parentId: 'p' });
  });

  it('skips malformed entries and tolerates garbage', () => {
    const resp = {
      meta: {
        variables: {},
        variableCollections: {
          bad1: null,
          bad2: { id: 3, name: 'x' },
          bad3: { id: 'ok', name: 'Kept', isExtension: true, modes: 'nope', variableIds: null, variableOverrides: { v: null } },
          bad4: { id: 'm', name: 'Modes', modes: [null, { modeId: 1 }, { modeId: 'a', name: 'A' }], variableIds: ['x', 2] },
        },
      },
    } as unknown as LocalVariablesResponse;
    const out = summarizeLocalVariables(resp);
    expect(out.map((c) => c.id)).toEqual(['ok', 'm']);
    expect(out[0]).toMatchObject({ modes: [], variableCount: 0, overrideCount: 0 });
    expect(out[1]?.modes).toEqual([{ id: 'a', name: 'A' }]);
    expect(out[1]?.variableCount).toBe(1);
    expect(summarizeLocalVariables({} as LocalVariablesResponse)).toEqual([]);
    expect(summarizeLocalVariables(null as unknown as LocalVariablesResponse)).toEqual([]);
  });

  it('survives a parent cycle', () => {
    const resp: LocalVariablesResponse = {
      meta: {
        variables: {},
        variableCollections: {
          a: { id: 'a', name: 'A', modes: [], variableIds: [], isExtension: true, parentVariableCollectionId: 'b' },
          b: { id: 'b', name: 'B', modes: [], variableIds: [], isExtension: true, parentVariableCollectionId: 'a' },
        },
      },
    };
    expect(summarizeLocalVariables(resp).map((c) => c.id).sort()).toEqual(['a', 'b']);
  });
});

const coll = (over: Partial<CollectionSummary> & { id: string; name: string }): CollectionSummary => ({
  modes: [],
  variableCount: 0,
  isExtension: false,
  ...over,
});

describe('inferRole', () => {
  const vars = [coll({ id: 'a', name: 'A', variableCount: 4 })];
  it.each([
    [{ componentCount: 3, componentSetCount: 0, collections: [] }, 'components'],
    [{ componentCount: 0, componentSetCount: 2, collections: [] }, 'components'],
    [{ componentCount: 0, componentSetCount: 0, collections: vars }, 'variables'],
    [{ componentCount: 5, componentSetCount: 1, collections: vars }, 'both'],
    [{ componentCount: 0, componentSetCount: 0, collections: [] }, 'unknown'],
    [{ componentCount: 0, componentSetCount: 0, collections: [coll({ id: 'e', name: 'Empty' })] }, 'unknown'],
    [{ componentCount: 0, componentSetCount: 0, collections: [coll({ id: 'r', name: 'R', variableCount: 9, remote: true })] }, 'unknown'],
    [{ componentCount: Number.NaN, componentSetCount: -1, collections: vars }, 'variables'],
  ] as const)('%j → %s', (input, role) => {
    expect(inferRole(input)).toBe(role);
  });
});

describe('buildCreateExtensionBody', () => {
  it('maps PARENT mode ids to temp mode ids', () => {
    const parent = coll({
      id: 'VariableCollectionId:1:1',
      name: 'Semantic',
      modes: [
        { id: '1:0', name: 'Light' },
        { id: '1:1', name: 'Dark' },
      ],
    });
    expect(buildCreateExtensionBody(parent, 'Semantic / Android')).toEqual({
      variableCollections: [
        {
          action: 'CREATE',
          id: 'tmp_ext',
          name: 'Semantic / Android',
          parentVariableCollectionId: 'VariableCollectionId:1:1',
          initialModeIdToParentModeIdMapping: { '1:0': 'tmp_mode_0', '1:1': 'tmp_mode_1' },
        },
      ],
    });
  });

  it('trims the name and does not mutate the parent', () => {
    const parent = coll({ id: 'p', name: 'P', modes: [{ id: 'm', name: 'M' }] });
    const frozen = Object.freeze({ ...parent, modes: Object.freeze([...parent.modes]) });
    const body = buildCreateExtensionBody(frozen, '  iOS  ');
    expect(body.variableCollections?.[0]?.name).toBe('iOS');
  });
});

describe('findPlatformExtensions', () => {
  const sem = coll({ id: 's', name: 'Semantic', modes: [{ id: '1', name: 'Light' }, { id: '2', name: 'Dark' }] });
  const prim = coll({ id: 'p', name: 'Primitives', modes: [{ id: '3', name: 'Value' }] });
  const brand = coll({ id: 'b', name: 'Brand', modes: [{ id: '4', name: 'Value' }] });
  const iosExt = coll({ id: 'si', name: 'Semantic – IOS', isExtension: true, parentId: 's' });
  const brandAndroid = coll({ id: 'ba', name: 'brand android', isExtension: true, parentId: 'b' });

  it('pairs multi-mode collections and collections with extensions with each platform', () => {
    const out = findPlatformExtensions([prim, sem, iosExt, brand, brandAndroid]);
    expect(out).toEqual([
      { parent: sem, platform: 'iOS', extension: iosExt },
      { parent: sem, platform: 'Android', extension: undefined },
      { parent: brand, platform: 'iOS', extension: undefined },
      { parent: brand, platform: 'Android', extension: brandAndroid },
    ]);
  });

  it('accepts custom platform names and ignores blank ones', () => {
    const out = findPlatformExtensions([sem], ['Web', ' ']);
    expect(out).toEqual([{ parent: sem, platform: 'Web', extension: undefined }]);
  });

  it('returns [] when nothing qualifies', () => {
    expect(findPlatformExtensions([prim])).toEqual([]);
    expect(findPlatformExtensions([])).toEqual([]);
  });
});

import { nameMentions } from './summaries';
describe('nameMentions', () => {
  it('matches whole words only', () => {
    expect(nameMentions('Brand · iOS', 'iOS')).toBe(true);
    expect(nameMentions('brand-ios', 'iOS')).toBe(true);
    expect(nameMentions('Radios', 'iOS')).toBe(false);
    expect(nameMentions('Brand Android (beta)', 'Android')).toBe(true);
    expect(nameMentions('AndroidX', 'Android')).toBe(false);
  });
});
