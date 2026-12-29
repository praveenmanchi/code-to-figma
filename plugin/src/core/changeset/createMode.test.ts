// create-mode in the exports: JSON round trip, REST body, summary and Markdown.
import { describe, expect, it } from 'vitest';
import { parseChangeSet, toJson, toMarkdown } from './export';
import { toRestBody } from './rest';
import { summarizeChangeSet } from './summary';
import { catalog, iosTarget, num, rgb, webTarget } from '../recommend/fixtures';
import type { ChangeOp, ChangeSet, CompareTarget, VariableCatalog } from '../../shared/spec';

const TEMP = 'tmp:mode:brand:web';
const target: CompareTarget = { ...webTarget, newMode: { tempId: TEMP, name: 'Web' }, scope: { dimensions: 'this-brand', colors: 'this-brand' } };
const createMode: ChangeOp = { op: 'create-mode', tempId: TEMP, collectionId: 'brand', name: 'Web', copyFromModeId: 'acme' };
const cs = (ops: readonly ChangeOp[], targets: readonly CompareTarget[] = [target]): ChangeSet => ({ version: 1, createdAt: 'now', fileName: 'F', targets, pairs: ['button/web'], ops });
const newVariable: ChangeOp = { op: 'create-variable', tempId: 'tmp:var:1', name: 'button/gap', collectionId: 'brand', resolvedType: 'FLOAT', scopes: [], values: { acme: num(8), nova: num(12) } };

describe('toRestBody — create-mode', () => {
  const { body, skipped } = toRestBody(cs([
    createMode, newVariable,
    { op: 'set-value', variableId: 'tmp:var:1', modeIds: [TEMP], value: num(6) },
    { op: 'set-value', variableId: 'v-height', modeIds: [TEMP], value: num(30) },
  ]), catalog);
  const at = (id: string) => body.variableModeValues?.filter((v) => v.variableId === id && v.modeId === TEMP).map((v) => v.value);

  it('creates the mode and copies every variable of the collection, raw', () => {
    expect(skipped).toEqual([]);
    expect(body.variableModes).toEqual([{ action: 'CREATE', id: TEMP, name: 'Web', variableCollectionId: 'brand' }]);
    expect(new Set(body.variableModeValues?.filter((v) => v.modeId === TEMP).map((v) => v.variableId)))
      .toEqual(new Set([...catalog.variables.filter((v) => v.collectionId === 'brand').map((v) => v.id), 'tmp:var:1']));
    expect(at('v-primary')).toEqual([{ type: 'VARIABLE_ALIAS', id: 'blue-500' }]);
    expect(at('v-disabled')).toEqual([50]);
    expect(at('v-label')).toEqual([{ r: 1, g: 1, b: 1, a: 1 }]);
  });

  it('sends the code value instead of the copy when a link writes the variable', () => {
    expect(at('v-height')).toEqual([30]);
    expect(at('tmp:var:1')).toEqual([6]);
  });

  it('skips a mode that can’t be created, and what is written to it', () => {
    const write: ChangeOp = { op: 'set-value', variableId: 'v-height', modeIds: [TEMP], value: num(30) };
    const reasons = (patch: Partial<Extract<ChangeOp, { op: 'create-mode' }>>, cat: VariableCatalog = catalog): string[] => {
      const r = toRestBody(cs([{ ...createMode, ...patch } as ChangeOp, write, { ...newVariable, values: { [TEMP]: num(1) } } as ChangeOp]), cat);
      expect(r.body).toEqual({});
      return r.skipped.map((s) => s.reason);
    };
    expect(reasons({ collectionId: 'nope' })).toEqual(['Collection nope not found', expect.stringMatching(/new mode/), expect.stringMatching(/new mode/)]);
    expect(reasons({ collectionId: 'lib' })[0]).toMatch(/Remote/);
    expect(reasons({ collectionId: 'ios' })[0]).toMatch(/extended collection/);
    expect(reasons({ copyFromModeId: 'p0' })[0]).toMatch(/Mode p0 is not a mode of Brand/);
    expect(reasons({ name: 'Nova' })[0]).toMatch(/already has a mode named “Nova”/);
    const hollow = { ...catalog, variables: catalog.variables.map((v) => (v.id === 'v-radius' ? { ...v, valuesByMode: {} } : v)) };
    expect(reasons({}, hollow)[0]).toBe('button/radius has no value to copy into the new mode');
  });
});

describe('JSON', () => {
  it('round-trips the new mode', () => {
    expect(parseChangeSet(toJson(cs([createMode])))).toEqual({ ok: true, changeSet: cs([createMode]) });
  });
  it('turns the single target of an old file into targets', () => {
    const { targets: _t, ...rest } = cs([]);
    const parsed = parseChangeSet({ ...rest, target: iosTarget });
    expect(parsed).toEqual({ ok: true, changeSet: { ...rest, targets: [iosTarget] } });
  });
});

describe('review documents', () => {
  const doc = cs([createMode, newVariable, { op: 'set-value', variableId: 'v-height', modeIds: [TEMP], value: num(30) }, { op: 'set-value', variableId: 'v-label', modeIds: ['acme'], value: rgb(0, 0, 0) }], [iosTarget, target]);

  it('summarises the mode', () => {
    expect(summarizeChangeSet(doc, catalog)[0]).toEqual({ kind: 'mode', title: 'Create mode “Web” in Brand', detail: 'Starts with the Acme values of 7 variables', count: 1 });
  });
  it('lists every target and names the new mode in Markdown', () => {
    const md = toMarkdown(doc, catalog);
    expect(md).toContain('## Targets');
    expect(md).toContain('- **iOS:** Brand · Acme, extension Brand · iOS');
    expect(md).toContain('- **Web:** Brand · Web (new mode, starts as a copy of Acme)');
    expect(md).toContain('1. Create mode **Web** in Brand with every value of Acme');
    expect(md).toContain('2. Create FLOAT variable **button/gap** in Brand = Acme `8`, Nova `12`');
    expect(md).toContain('3. Set **button/height** = `30` in base Brand for Web');
  });
});
