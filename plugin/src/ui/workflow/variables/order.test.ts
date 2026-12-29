import { beforeAll, describe, expect, it } from 'vitest';
import { DEMO_CATALOG, demoId } from '../../dev/demoCatalog';
import { demoInput } from '../../testing/demoView';
import { editVariable } from './edits';
import { inFolderOrder } from './order';
import type { Edits } from './pending';
import { buildView } from './rows';
import type { ViewInput } from './rows';

let input: ViewInput;
beforeAll(async () => { input = await demoInput(); });

const change = (edits: Edits, label: string, mode: string, variable: string): Edits => {
  const view = buildView({ ...input, edits })!;
  const row = view.rows.find((r) => r.label === label)!;
  return editVariable(edits, view, row, row.cells[view.columns.findIndex((c) => c.modeName === mode)], demoId(variable), DEMO_CATALOG);
};

describe('inFolderOrder', () => {
  it('lists the changes of a variable in the order of the folders, not in the order they were made', () => {
    const edits = Object.freeze(Object.values(['Web', 'iOS', 'Android'].reduce((e, mode) => change(e, 'Background', mode, 'gray/300'), {} as Edits)));
    const targets = input.columns.map((c) => c.pair.target);
    expect(edits.map((e) => e.modeName)).toEqual(['Web', 'iOS', 'Android']);
    expect(inFolderOrder(edits, targets).map((e) => e.modeName)).toEqual(['iOS', 'Android', 'Web']);
    // Without its folder a change comes last.
    expect(inFolderOrder(edits, targets.slice(1)).map((e) => e.modeName)).toEqual(['Android', 'Web', 'iOS']);
  });
  it('keeps the changes of one variable together, the one changed first on top', () => {
    const [web, ios] = Object.values(['Web', 'iOS'].reduce((e, mode) => change(e, 'Background', mode, 'gray/300'), {} as Edits));
    const other = { ...ios, key: 'other', slot: { ...ios.slot, key: 'other' } };
    expect(inFolderOrder([web, other, ios], input.columns.map((c) => c.pair.target))).toEqual([ios, web, other]);
  });
});
