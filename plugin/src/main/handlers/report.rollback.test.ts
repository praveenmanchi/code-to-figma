// placeReport failure handling: oversized images degrade to placeholders; any other failure leaves no trace.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReportItem, ReportOptions, ReportPayload } from '../../shared/spec';
import { placeReport } from './report';
import { installFakeWrite } from '../testing/fakeWrite';
import type { FakeNode } from '../testing/fakeWrite';

afterEach(() => {
  vi.unstubAllGlobals();
});

const png = (n: number): Uint8Array => new Uint8Array([137, 80, 78, 71, n]);

const item = (title: string): ReportItem => ({
  title, codeLabel: `iOS · ${title}View`, figmaLabel: `${title} / Primary`, targetLabel: 'Acme · Brand · iOS', similarity: 90,
  counts: { match: 1, near: 0, mismatch: 0, missing: 0 }, codePng: png(1), figmaPng: png(2), diffPng: png(3),
  rows: [{ property: 'Corner radius', code: '12', figma: '12', status: 'match', recommendation: 'Keep' }], source: 'Button.swift:1',
});

const OPTIONS: ReportOptions = { renders: true, diffTable: true, recommendations: true, snippets: false, unmatched: false, pageName: 'Audits', layout: 'per-component' };
const payload = (options: Partial<ReportOptions> = {}): ReportPayload => ({
  options: { ...OPTIONS, ...options }, items: [item('Button'), item('Chip'), item('Toast')], unmatched: [], generatedAt: '2026-12-24T09:30:00Z',
});

const isImage = (n: FakeNode): boolean => Array.isArray(n.fills) && (n.fills as Array<{ type: string }>)[0]?.type === 'IMAGE';
const isRender = (n: FakeNode): boolean => n.name.startsWith('Render / ') || n.type === 'RECTANGLE';

describe('placeReport — createImage failures (finding 11)', () => {
  it('falls back to grey placeholders when Figma rejects an image (e.g. over 4096 px)', async () => {
    const f = installFakeWrite({ imageError: new Error('Image is too large') });
    const res = await placeReport(payload());
    expect(res.frameIds).toHaveLength(3);
    const frames = res.frameIds.map((id) => f.nodes.get(id) as FakeNode);
    expect(frames.flatMap((fr) => fr.findAll(isImage))).toHaveLength(0);
    expect(frames[0].findAll(isRender).length).toBeGreaterThan(0);
  });
});

describe('placeReport — rollback (finding 40)', () => {
  it('removes the new page and every node it built when building fails part-way', async () => {
    const f = installFakeWrite({ failFrameAt: 60 });
    const before = f.api.currentPage;
    const pagesBefore = [...f.api.root.children];
    await expect(placeReport(payload())).rejects.toThrow('createFrame failed');
    expect(f.api.root.children).toEqual(pagesBefore);
    expect(f.api.currentPage).toBe(before);
    expect(f.api.setCurrentPageAsync).toHaveBeenLastCalledWith(before);
    expect(f.api.commitUndo).not.toHaveBeenCalled();
  });

  it('keeps an existing chosen page and its content, removing only what this call added', async () => {
    const f = installFakeWrite({ failFrameAt: 60 });
    const target = f.addPage('Reports');
    const keep = f.frame('Old audit');
    target.appendChild(keep);
    await expect(placeReport(payload({ pageId: target.id }))).rejects.toThrow('createFrame failed');
    expect(f.api.root.children).toContain(target);
    expect(target.children).toEqual([keep]);
  });

  it('commits one undo step when the report is placed', async () => {
    const f = installFakeWrite();
    await placeReport(payload());
    expect(f.api.commitUndo).toHaveBeenCalledTimes(1);
  });
});
