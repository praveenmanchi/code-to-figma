import { describe, expect, it } from 'vitest';
import type { RenderState } from '../render/pictures';
import { specBox } from '../lib/specRender';
import type { ModeColumn } from '../workflow/types';
import { codeItems, columnStatus } from './columnStatus';

const box = { ...specBox([], 'default', { label: 'A' }), height: 32 };
const side = { box, unset: new Set<never>(), items: [{ label: 'Height', text: '32', differs: false }] };
const column = { id: 'w', modeName: 'Web', sourceLabel: 'Web', differs: 0, notInCode: [], missingVariant: [], figma: side, code: side } as unknown as ModeColumn;
const picture = (height: number): RenderState => ({ status: 'ready', snapshot: { width: 50, height, pad: 24, images: { all: '', shape: '', border: '', text: '', outline: '' }, notes: [] } });

describe('columnStatus', () => {
  it('counts differences first', () => expect(columnStatus({ ...column, differs: 2 }, undefined).short).toBe('2 differences'));
  it('says a match only when the real height matches too', () => {
    expect(columnStatus(column, picture(32)).text).toBe('Matches code');
    expect(columnStatus(column, picture(17))).toEqual({ tone: 'warning', text: 'Height differs: 32 in Figma, 17 when run', short: 'Height differs' });
  });
  it('mentions a real height that no compared value shows', () => {
    expect(columnStatus({ ...column, differs: 1 }, picture(17)).short).toBe('1 difference, height differs');
  });
  it('waits for the picture before it says a match', () => expect(columnStatus(column, { status: 'loading' }).short).toBe('Running…'));
  it('is careful about drawings', () => {
    expect(columnStatus({ ...column, code: { ...side, box: { ...box, height: 20 } } }, undefined).short).toBe('Height may differ');
    expect(columnStatus({ ...column, notInCode: ['Border'] }, undefined).short).toBe('Matches values found');
  });
});

describe('codeItems', () => {
  it('shows the real height next to the one in the code', () => {
    expect(codeItems(column, undefined)).toBe(side.items);
    expect(codeItems(column, picture(32.5))).toBe(side.items);
    expect(codeItems(column, picture(17))[0]).toEqual({ label: 'Height', text: '32 in code, 17 when run', differs: true });
  });
  it('adds a height the code does not set, when it differs', () => {
    const none = { ...column, code: { ...side, items: [] } };
    expect(codeItems(none, picture(17))).toEqual([{ label: 'Height', text: '17 when run', differs: true }]);
    expect(codeItems(none, picture(32))).toEqual([]);
  });
});

describe('a variant the code does not have', () => {
  const missing = { ...column, missingVariant: ['Secondary'] };
  it('is neither a match nor a different height', () => {
    expect(columnStatus(missing, picture(17))).toEqual({ tone: 'subtle', text: 'No Secondary in code', short: 'No Secondary in code' });
    expect(columnStatus({ ...missing, differs: 1 }, picture(17)).short).toBe('1 difference');
    expect(codeItems(missing, picture(17))[0]).toMatchObject({ text: '32 in code, 17 when run', differs: false });
  });
});
