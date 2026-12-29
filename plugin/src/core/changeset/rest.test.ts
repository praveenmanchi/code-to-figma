import { describe, expect, it } from 'vitest';
import { BIND_SKIP_REASON, toRestBody, toRestValue } from './rest';
import { catalog, iosTarget, newExtTarget, num, rgb, variable } from '../recommend/fixtures';
import type { ChangeOp, ChangeSet, CompareTarget, VariableCatalog } from '../../shared/spec';

const cs = (ops: readonly ChangeOp[], target: CompareTarget = iosTarget): ChangeSet => ({ version: 1, createdAt: 'now', fileName: 'F', targets: [target], pairs: [], ops });

describe('toRestValue', () => {
  it('converts every value type', () => {
    expect(toRestValue(rgb(1, 0.5, 0, 0.5))).toEqual({ r: 1, g: 0.5, b: 0, a: 0.5 });
    expect(toRestValue({ type: 'alias', id: 'v' })).toEqual({ type: 'VARIABLE_ALIAS', id: 'v' });
    expect(toRestValue(num(4))).toBe(4);
    expect(toRestValue({ type: 'string', value: 'Inter' })).toBe('Inter');
    expect(toRestValue({ type: 'boolean', value: true })).toBe(true);
  });
});

describe('toRestBody', () => {
  it('creates an extension keyed by parent mode ids and writes overrides into its temp modes', () => {
    const { body, skipped } = toRestBody(cs([
      { op: 'create-extension', tempId: 'tmp:ext', parentCollectionId: 'brand', name: ' Brand · Android ' },
      { op: 'set-override', variableId: 'v-height', collectionId: 'tmp:ext', parentModeIds: ['acme', 'nova'], value: num(48) },
    ], newExtTarget), catalog);
    expect(skipped).toEqual([]);
    expect(body.variableCollections).toEqual([{
      action: 'CREATE', id: 'tmp:ext', name: 'Brand · Android', parentVariableCollectionId: 'brand',
      initialModeIdToParentModeIdMapping: { acme: 'tmp:ext:tmp_mode_0', nova: 'tmp:ext:tmp_mode_1' },
    }]);
    expect(body.variableModeValues).toEqual([
      { variableId: 'v-height', modeId: 'tmp:ext:tmp_mode_0', value: 48 },
      { variableId: 'v-height', modeId: 'tmp:ext:tmp_mode_1', value: 48 },
    ]);
    expect(body.variables).toBeUndefined();
  });

  it('writes overrides into existing extension modes, aliases as VARIABLE_ALIAS', () => {
    const { body } = toRestBody(cs([{ op: 'set-override', variableId: 'v-radius', collectionId: 'ios', parentModeIds: ['nova', 'zest'], value: { type: 'alias', id: 'radius-12' } }]), catalog);
    expect(body.variableModeValues).toEqual([{ variableId: 'v-radius', modeId: 'ios-nova', value: { type: 'VARIABLE_ALIAS', id: 'radius-12' } }]);
  });

  it('creates variables with values and merges code syntax into the CREATE', () => {
    const { body } = toRestBody(cs([
      { op: 'create-variable', tempId: 'tmp:var:1', name: 'button/bg/pressed', collectionId: 'brand', resolvedType: 'COLOR', scopes: ['FRAME_FILL'], values: { acme: rgb(0, 0, 1), nova: rgb(0, 0, 1) } },
      { op: 'set-value', variableId: 'tmp:var:1', modeIds: ['acme'], value: rgb(1, 0, 0) },
      { op: 'set-code-syntax', variableId: 'tmp:var:1', platform: 'iOS', value: 'Color.pressed' },
      { op: 'set-code-syntax', variableId: 'v-radius', platform: 'iOS', value: 'Radius.md' },
      { op: 'set-code-syntax', variableId: 'v-radius', platform: 'WEB', value: '--radius-md' },
    ]), catalog);
    expect(body.variables).toEqual([
      { action: 'CREATE', id: 'tmp:var:1', name: 'button/bg/pressed', variableCollectionId: 'brand', resolvedType: 'COLOR', scopes: ['FRAME_FILL'], codeSyntax: { iOS: 'Color.pressed' } },
      { action: 'UPDATE', id: 'v-radius', codeSyntax: { iOS: 'Radius.md', WEB: '--radius-md' } },
    ]);
    expect(body.variableModeValues).toEqual([
      { variableId: 'tmp:var:1', modeId: 'acme', value: { r: 0, g: 0, b: 1, a: 1 } },
      { variableId: 'tmp:var:1', modeId: 'nova', value: { r: 0, g: 0, b: 1, a: 1 } },
      { variableId: 'tmp:var:1', modeId: 'acme', value: { r: 1, g: 0, b: 0, a: 1 } },
    ]);
  });

  it('skips binds, remote and unknown things with reasons', () => {
    const remoteParent: VariableCatalog = { ...catalog, variables: [...catalog.variables, variable('lib-local-flag', 'x', 'lib')] };
    const { body, skipped } = toRestBody(cs([
      { op: 'bind', nodeId: '1:2', field: 'background', variableId: 'v-primary' },
      { op: 'set-value', variableId: 'remote-gap', modeIds: ['l0'], value: num(1) },
      { op: 'set-value', variableId: 'lib-local-flag', modeIds: ['l0'], value: num(1) },
      { op: 'set-override', variableId: 'nope', collectionId: 'ios', parentModeIds: ['acme'], value: num(1) },
      { op: 'set-code-syntax', variableId: 'remote-gap', platform: 'iOS', value: 'x' },
      { op: 'set-override', variableId: 'v-height', collectionId: 'tmp:missing', parentModeIds: ['acme'], value: num(1) },
      { op: 'create-extension', tempId: 't1', parentCollectionId: 'nope', name: 'X' },
      { op: 'create-extension', tempId: 't2', parentCollectionId: 'lib', name: 'X' },
      { op: 'create-variable', tempId: 'v1', name: 'n', collectionId: 'nope', resolvedType: 'FLOAT', scopes: [], values: {} },
      { op: 'create-variable', tempId: 'v2', name: 'n', collectionId: 'lib', resolvedType: 'FLOAT', scopes: [], values: {} },
    ]), remoteParent);
    expect(body).toEqual({});
    expect(skipped.map((s) => s.index)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(skipped[0]?.reason).toBe(BIND_SKIP_REASON);
    expect(skipped[1]?.reason).toMatch(/Remote \(library\) variables/);
    expect(skipped[2]?.reason).toMatch(/Remote/);
    expect(skipped[3]?.reason).toBe('Unknown variable nope');
    expect(skipped[5]?.reason).toMatch(/No mode of tmp:missing/);
    expect(skipped[6]?.reason).toMatch(/Parent collection nope not found/);
    expect(skipped[7]?.reason).toMatch(/can't be extended/);
    expect(skipped[8]?.reason).toMatch(/Collection nope not found/);
    expect(skipped[9]?.reason).toMatch(/Remote/);
  });

  it('skips an extension whose parent has no modes to map', () => {
    const noModes: VariableCatalog = { ...catalog, collections: [...catalog.collections, { id: 'empty', name: 'Empty', modes: [], variableCount: 0, isExtension: false }] };
    const { body } = toRestBody(cs([{ op: 'create-extension', tempId: 'tmp:ext', parentCollectionId: 'empty', name: 'E' }]), noModes);
    expect(body.variableCollections?.[0]?.initialModeIdToParentModeIdMapping).toEqual({});
  });
});
