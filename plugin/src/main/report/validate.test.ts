import { describe, expect, it } from 'vitest';
import { parseReportPayload } from './validate';

const item = { title: 'Button', codeLabel: 'iOS · PrimaryButton', figmaLabel: 'Button', targetLabel: 'Acme · iOS', source: 'x', counts: { match: 1, near: 0, mismatch: 0, missing: 0 }, rows: [] };
const options = { renders: false, diffTable: true, recommendations: true, snippets: false, unmatched: false, pageName: 'Audits', layout: 'single' };
const ok = { options, items: [item], unmatched: [], generatedAt: '2026-12-24' };

describe('parseReportPayload', () => {
  it('accepts a valid payload and an unmatched-only payload', () => {
    expect(parseReportPayload(ok)).toBe(ok);
    const onlyUnmatched = { ...ok, items: [], unmatched: ['Chip'], options: { ...options, unmatched: true } };
    expect(parseReportPayload(onlyUnmatched)).toBe(onlyUnmatched);
    const withSnippets = { ...ok, items: [{ ...item, snippets: [{ label: 'Button.swift:42', code: 'Color.brandPrimary' }] }] };
    expect(parseReportPayload(withSnippets)).toBe(withSnippets);
  });
  it.each([
    [1, 'not a valid object'],
    [{ ...ok, options: null }, 'has no options'],
    [{ ...ok, options: { ...options, layout: 'grid' } }, 'Unknown report layout'],
    [{ ...ok, options: { ...options, pageId: 3 } }, 'page id is invalid'],
    [{ ...ok, items: 'x' }, 'has no items'],
    [{ ...ok, unmatched: [1] }, 'unmatched list'],
    [{ ...ok, items: [null] }, 'Report item 1 is not an object'],
    [{ ...ok, items: [{ ...item, title: 2 }] }, '"title" must be text'],
    [{ ...ok, items: [{ ...item, counts: null }] }, 'counts are missing'],
    [{ ...ok, items: [{ ...item, rows: null }] }, 'rows are missing'],
    [{ ...ok, items: [] }, 'nothing to put in the report'],
    [{ ...ok, items: [{ ...item, snippets: 'x' }] }, 'code snippets must be a list'],
    [{ ...ok, items: [{ ...item, snippets: [{ label: 'a.swift:1' }] }] }, 'code snippet 1 needs a label and code text'],
    [{ ...ok, items: [{ ...item, snippets: [null] }] }, 'code snippet 1 needs'],
  ])('rejects %j', (input, message) => {
    expect(() => parseReportPayload(input)).toThrow(message);
  });
});
