import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReportFrame, ReportPayload } from '../../shared/spec';
import { placeReport } from '../handlers/report';
import { installFakeWrite } from '../testing/fakeWrite';
import type { FakeNode } from '../testing/fakeWrite';
import { frameWidth } from './frames';
import { parseReportPayload } from './validate';

afterEach(() => { vi.unstubAllGlobals(); });

const png = new Uint8Array([137, 80, 78, 71]);
const picture = (label: string, width: number, height: number) => ({ label, caption: `${width} px`, png, width, height });
const FRAME: ReportFrame = {
  title: 'Button', subtitle: 'Compared in iOS.',
  stats: [{ label: 'Missing in Figma', value: '5', tone: 'warn' }, { label: 'Used', value: '8' }],
  galleries: [{ title: 'Primary', note: 'A note', rows: [[picture('Figma', 420, 40), picture('C', 10, 10), picture('D', 10, 10)], [picture('Code', 100, 40), { label: 'None', width: 0, height: 0 }]] }],
  tables: [
    { title: 'Differences', note: 'Code first', columns: ['Property', 'iOS'], rows: [[{ text: 'Background', sub: 'Primary' }, { text: '#1F5EFF', color: '#1F5EFF', tone: 'warn' }]] },
    { title: 'Not in code', columns: ['Variable'], rows: [], empty: 'Nothing here.' },
    { title: 'Plain', columns: ['Variable'], rows: [] },
  ],
};
const payload = (options: Partial<ReportPayload['options']> = {}, frames: readonly ReportFrame[] = [FRAME]): ReportPayload => ({
  frames, items: [], unmatched: [], generatedAt: '2026-12-29T10:00:00Z',
  options: { renders: true, diffTable: true, recommendations: false, snippets: false, unmatched: false, pageName: 'Audits', layout: 'per-component', ...options },
});
const texts = (n: FakeNode): string[] => n.findAll((c) => c.type === 'TEXT').map((t) => String(t.characters));

describe('detailed report', () => {
  it('puts numbers, pictures and tables into one frame', async () => {
    const f = installFakeWrite();
    const { frameIds } = await placeReport(payload());
    expect(frameIds).toHaveLength(1);
    const frame = f.nodes.get(frameIds[0]) as FakeNode;
    expect(frame.name).toBe('Report · Button');
    expect(texts(frame)).toEqual(expect.arrayContaining(['Code → Figma report', 'Generated 2026-12-29', 'Compared in iOS.', 'Primary', 'A note', 'Background', '#1F5EFF', 'No picture', 'Nothing here.', 'Nothing to list.']));
    expect(frame.findAll((n) => n.name === 'Pictures').map((row) => (row.children ?? []).map((c) => c.name))).toEqual([['Picture / Figma', 'Picture / C', 'Picture / D'], ['Picture / Code', 'Picture / None']]);
    expect(frame.findAll((n) => n.name.startsWith('Swatch'))).toHaveLength(1);
  });
  it('draws the pictures of a group at one scale', async () => {
    const f = installFakeWrite();
    const { frameIds } = await placeReport(payload());
    const size = (name: string) => { const n = (f.nodes.get(frameIds[0]) as FakeNode).findAll((c) => c.name === name)[0]; return [n.width, n.height]; };
    expect(size('Figma image')).toEqual([210, 20]);
    expect(size('Code image')).toEqual([50, 20]);
  });
  it('is wide enough for many folders', () => {
    expect(frameWidth(FRAME)).toBe(1100);
    expect(frameWidth({ title: '' })).toBe(1100);
    expect(frameWidth({ title: '', tables: [{ title: '', columns: Array(10).fill('x') as string[], rows: [] }] })).toBeGreaterThan(1800);
  });
  it('uses the page with the same name again, or the open page', async () => {
    const f = installFakeWrite();
    const first = await placeReport(payload({ reusePage: true }));
    const second = await placeReport(payload({ reusePage: true }));
    expect(second.pageId).toBe(first.pageId);
    expect(f.api.createPage).toHaveBeenCalledTimes(1);
    expect((f.nodes.get(second.frameIds[0]) as FakeNode).x).toBeGreaterThan(1100);
    const open = f.api.currentPage;
    expect((await placeReport(payload({ currentPage: true }))).pageId).toBe(open.id);
  });
  it('selects the frames that were placed before too', async () => {
    const f = installFakeWrite();
    const first = await placeReport(payload());
    const second = await placeReport(payload({ pageId: first.pageId, placedIds: first.frameIds }));
    expect((f.api.currentPage.selection as FakeNode[]).map((n) => n.id)).toEqual([...first.frameIds, ...second.frameIds]);
    expect(() => parseReportPayload(payload({ placedIds: [1] as never }))).toThrow('placed frames');
  });
  it('is one undo step, also when it stops halfway', async () => {
    const f = installFakeWrite();
    const first = await placeReport(payload({ more: true }));
    expect(f.api.commitUndo).not.toHaveBeenCalled();
    await placeReport(payload({ pageId: first.pageId, placedIds: first.frameIds }));
    expect(f.api.commitUndo).toHaveBeenCalledTimes(1);
  });
  it('refuses frames it cannot draw', () => {
    const bad = (frames: unknown) => () => parseReportPayload({ ...payload(), frames });
    expect(bad('x')).toThrow('must be a list');
    expect(bad([])).toThrow('nothing to put');
    expect(bad([{ title: 1 }])).toThrow('Report frame 1 is not valid');
    expect(bad([FRAME, { title: 'a', galleries: [{ title: 'g', rows: [[{ label: 'p', width: NaN, height: 1 }]] }] }])).toThrow('Report frame 2');
    expect(bad([{ title: 'a', tables: [{ title: 't', columns: ['c'], rows: [[{ text: 5 }]] }] }])).toThrow('Report frame 1');
  });
});
