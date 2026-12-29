import { describe, expect, it } from 'vitest';
import { summarizeChangeSet, namerFor } from './summary';
import { catalog, iosTarget, newExtTarget, num, webTarget } from '../recommend/fixtures';
import type { ChangeOp, ChangeSet, CompareTarget } from '../../shared/spec';

const cs = (ops: readonly ChangeOp[], target: CompareTarget = iosTarget): ChangeSet => ({ version: 1, createdAt: 'now', fileName: 'F', targets: [target], pairs: [], ops });

describe('summarizeChangeSet', () => {
  it('groups ops like the review screen', () => {
    const items = summarizeChangeSet(cs([
      { op: 'create-extension', tempId: 'tmp:ext', parentCollectionId: 'brand', name: 'Brand · Android' },
      { op: 'create-variable', tempId: 'tmp:var:1', name: 'button/bg/pressed', collectionId: 'brand', resolvedType: 'COLOR', scopes: [], values: {} },
      { op: 'create-variable', tempId: 'tmp:var:2', name: 'button/fg/pressed', collectionId: 'brand', resolvedType: 'COLOR', scopes: [], values: {} },
      { op: 'set-override', variableId: 'v-height', collectionId: 'tmp:ext', parentModeIds: ['acme'], value: num(48) },
      { op: 'set-override', variableId: 'tmp:var:1', collectionId: 'tmp:ext', parentModeIds: ['acme'], value: num(1) },
      { op: 'set-override', variableId: 'v-disabled', collectionId: 'tmp:ext', parentModeIds: ['acme'], value: { type: 'alias', id: 'opacity-40' } },
      { op: 'bind', nodeId: '1:2', field: 'background', variableId: 'tmp:var:1' },
      { op: 'set-code-syntax', variableId: 'v-radius', platform: 'ANDROID', value: '@dimen/radius' },
      { op: 'set-code-syntax', variableId: 'ghost', platform: 'WEB', value: '--x' },
    ], newExtTarget), catalog);
    expect(items).toEqual([
      { kind: 'ext', title: 'Create extended collection “Brand · Android”', detail: 'Inherits 2 modes from Brand', count: 1 },
      { kind: 'var', title: 'Create 2 variables', detail: 'button/bg/pressed, button/fg/pressed', count: 2 },
      { kind: 'override', title: 'Write overrides in Brand · Android ×2', detail: 'button/height, button/bg/pressed', count: 2 },
      { kind: 'alias', title: 'Alias opacity/disabled', detail: '→ opacity/40 in Brand · Android', count: 1 },
      { kind: 'bind', title: 'Bind 1 layer', detail: 'background → button/bg/pressed', count: 1 },
      { kind: 'code', title: 'Write Android code syntax on 1 variable', detail: 'button/radius = @dimen/radius', count: 1 },
      { kind: 'code', title: 'Write Web code syntax on 1 variable', detail: 'ghost = --x', count: 1 },
    ]);
  });

  it('summarises base writes and aliases without an extension', () => {
    const items = summarizeChangeSet(cs([
      { op: 'create-variable', tempId: 'tmp:var:1', name: 'only/one', collectionId: 'brand', resolvedType: 'FLOAT', scopes: [], values: {} },
      { op: 'set-value', variableId: 'v-height', modeIds: ['acme'], value: num(48) },
      { op: 'set-value', variableId: 'v-radius', modeIds: ['acme'], value: { type: 'alias', id: 'radius-12' } },
    ], webTarget), catalog);
    expect(items).toEqual([
      { kind: 'var', title: 'Create variable only/one', detail: 'only/one', count: 1 },
      { kind: 'alias', title: 'Alias button/radius', detail: '→ radius/12 in base Brand', count: 1 },
      { kind: 'value', title: 'Write values in base Brand ×1', detail: 'button/height', count: 1 },
    ]);
  });

  it('truncates long name lists and falls back for unknown collections', () => {
    const ops: ChangeOp[] = Array.from({ length: 8 }, (_, i) => ({ op: 'set-value', variableId: `v${i}`, modeIds: ['acme'], value: num(i) }));
    const target = { ...webTarget, brandCollectionId: 'nope' };
    const [item] = summarizeChangeSet(cs([...ops, { op: 'create-extension', tempId: 't', parentCollectionId: 'nope', name: 'X' }], target), catalog);
    expect(item?.detail).toBe('Inherits 0 modes from nope');
    const value = summarizeChangeSet(cs(ops, target), catalog)[0];
    expect(value?.title).toBe('Write values in base Brand ×8');
    expect(value?.detail).toBe('v0, v1, v2, v3, v4, v5 +2 more');
  });

  it('returns nothing for an empty change set and names collections', () => {
    expect(summarizeChangeSet(cs([]), catalog)).toEqual([]);
    expect(namerFor(cs([]), catalog).collection('ios')).toBe('Brand · iOS');
  });
});
