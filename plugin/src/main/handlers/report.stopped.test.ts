// A report that was stopped after some frames: they are one undo step of their own.
import { afterEach, expect, it, vi } from 'vitest';
import type { ReportPayload } from '../../shared/spec';
import { installFakeWrite } from '../testing/fakeWrite';
import { placeReport } from './report';

afterEach(() => { vi.unstubAllGlobals(); });

const payload = (options: Partial<ReportPayload['options']>, frames: ReportPayload['frames']): ReportPayload => ({
  options: { renders: true, diffTable: true, recommendations: false, snippets: false, unmatched: false, layout: 'per-component', pageName: 'Audits', ...options },
  items: [], unmatched: [], generatedAt: '2026-12-30T09:30:00Z', frames,
});

it('ends the undo step with an empty last message, and touches nothing else', async () => {
  const f = installFakeWrite();
  const first = await placeReport(payload({ more: true }, [{ title: 'Button', tables: [] }]));
  expect(f.api.commitUndo).not.toHaveBeenCalled();
  const page = f.api.currentPage;
  const before = [...page.children];
  expect(await placeReport(payload({ pageId: first.pageId, placedIds: first.frameIds }, []))).toEqual({ pageId: first.pageId, frameIds: [] });
  expect(f.api.commitUndo).toHaveBeenCalledTimes(1);
  expect(page.children).toEqual(before);
});

it('still refuses an empty report', async () => {
  installFakeWrite();
  await expect(placeReport(payload({}, []))).rejects.toThrow('There is nothing to put in the report.');
  await expect(placeReport(payload({ placedIds: ['1:2'], more: true }, []))).rejects.toThrow('There is nothing to put in the report.');
});
