import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReportItem, ReportOptions, ReportPayload } from '../../shared/spec';
import { placeReport } from './report';
import { INTER_MISSING_MESSAGE } from '../report/fonts';
import { checkLayoutSizing, installFakeWrite } from '../testing/fakeWrite';
import type { FakeNode, FakeWrite } from '../testing/fakeWrite';

afterEach(() => {
  vi.unstubAllGlobals();
});

const png = (n: number): Uint8Array => new Uint8Array([137, 80, 78, 71, n]);

function item(title: string, extra: Partial<ReportItem> = {}): ReportItem {
  return {
    title,
    codeLabel: `iOS · ${title}View`,
    figmaLabel: `${title} / Primary`,
    targetLabel: 'Acme · Brand · iOS',
    similarity: 93.6,
    counts: { match: 12, near: 2, mismatch: 3, missing: 1 },
    codePng: png(1),
    figmaPng: png(2),
    diffPng: png(3),
    rows: [
      { property: 'Background', code: '#1F5EFF', figma: '#0066FF', status: 'mismatch', recommendation: 'Override in Brand · iOS', codeColor: '#1F5EFF', figmaColor: '#0066FF' },
      { property: 'Corner radius', code: '12', figma: '12', status: 'match', recommendation: 'Keep' },
      { property: 'Height', code: '44', figma: '—', status: 'missing-in-figma', recommendation: 'Create variable' },
    ],
    source: 'ios/Components/PrimaryButton.swift:12',
    ...extra,
  };
}

const ALL: ReportOptions = { renders: true, diffTable: true, recommendations: true, snippets: false, unmatched: true, pageName: 'Audits', layout: 'per-component' };

function payload(options: Partial<ReportOptions> = {}, items: readonly ReportItem[] = [item('Button'), item('Chip')]): ReportPayload {
  return { options: { ...ALL, ...options }, items, unmatched: ['Toast', 'Stepper'], generatedAt: '2026-12-24T09:30:00Z' };
}

const named = (frame: FakeNode, prefix: string): FakeNode[] => frame.findAll((n) => n.name.startsWith(prefix));
const texts = (frame: FakeNode): string[] => frame.findAll((n) => n.type === 'TEXT').map((t) => String(t.characters));

async function place(f: FakeWrite, p: ReportPayload): Promise<{ page: FakeNode; frames: FakeNode[] }> {
  const res = await placeReport(p);
  const page = f.nodes.get(res.pageId) as FakeNode;
  return { page, frames: res.frameIds.map((id) => f.nodes.get(id) as FakeNode) };
}

describe('placeReport — per-component', () => {
  it('creates an Audits page with one frame per item plus the unmatched frame', async () => {
    const f = installFakeWrite();
    const { page, frames } = await place(f, payload());
    expect(page.name).toBe('Audits');
    expect(f.api.setCurrentPageAsync).toHaveBeenCalledWith(page);
    expect(frames.map((fr) => fr.name)).toEqual(['Audit · Button', 'Audit · Chip', 'Audit · Unmatched']);
    expect(frames.every((fr) => fr.parent === page)).toBe(true);
    expect(frames.map((fr) => fr.x)).toEqual([0, 1180, 2360]);
    expect(page.selection).toEqual(frames);
    expect(f.api.viewport.scrollAndZoomIntoView).toHaveBeenCalledWith(frames);
  });

  it('builds the wireframe frame: style, header, chips, 4 stats, 3 renders, table rows', async () => {
    const f = installFakeWrite();
    const { frames } = await place(f, payload());
    const button = frames[0];
    expect(button).toMatchObject({ width: 1100, layoutMode: 'VERTICAL', itemSpacing: 24, paddingLeft: 40, paddingTop: 40, cornerRadius: 24, strokeWeight: 1 });
    expect(button.children.map((c) => c.name)).toEqual(['Header', 'Title', 'Chips', 'Stats', 'Visual comparison', 'Property differences & recommendations', 'Source']);
    const all = texts(button);
    expect(all).toEqual(expect.arrayContaining(['Code → Figma audit', 'Generated 2026-12-24 · ChangeSet v1', 'Button', 'Similarity 94%', '12', '3', 'Missing variable', 'CODE', 'FIGMA', 'DIFF', 'Mismatch', 'Missing in Figma', 'Override in Brand · iOS', 'RECOMMENDATION']));
    expect(named(button, 'Stat / ')).toHaveLength(4);
    expect(named(button, 'Render / ')).toHaveLength(3);
    expect(named(button, 'Row / ')).toHaveLength(3);
    expect(named(button, 'Swatch ')).toHaveLength(2);
    const images = button.findAll((n) => Array.isArray(n.fills) && (n.fills as Array<{ type: string }>)[0]?.type === 'IMAGE');
    expect(images).toHaveLength(3);
    expect((images[0].fills as Array<Record<string, unknown>>)[0]).toMatchObject({ scaleMode: 'FIT', imageHash: 'img1' });
    expect(f.images).toHaveLength(6);
    const title = button.children[1];
    expect(title.fontName).toEqual({ family: 'Inter', style: 'Bold' });
    expect(title.fontSize).toBe(32);
    const value = button.findOne((n) => n.characters === '#1F5EFF');
    expect(value?.fontName).toEqual({ family: 'Roboto Mono', style: 'Regular' });
  });

  it('lists unmatched components', async () => {
    const f = installFakeWrite();
    const { frames } = await place(f, payload());
    expect(texts(frames[2])).toEqual(expect.arrayContaining(['Unmatched components (2)', '• Toast', '• Stepper']));
  });

  it('honours options: no renders, no recommendations, no unmatched, no similarity, placeholder images', async () => {
    const f = installFakeWrite();
    const { frames } = await place(f, payload({ renders: false, recommendations: false, unmatched: false }, [item('Button', { similarity: undefined })]));
    expect(frames).toHaveLength(1);
    expect(frames[0].children.map((c) => c.name)).toEqual(['Header', 'Title', 'Chips', 'Stats', 'Property differences', 'Source']);
    expect(texts(frames[0])).not.toContain('RECOMMENDATION');
    expect(texts(frames[0]).some((t) => t.startsWith('Similarity'))).toBe(false);
    expect(f.images).toHaveLength(0);

    const g = installFakeWrite();
    const { frames: only } = await place(g, payload({ diffTable: false, recommendations: false, unmatched: false }, [item('Chip', { codePng: undefined, diffPng: undefined })]));
    expect(only[0].children.map((c) => c.name)).toEqual(['Header', 'Title', 'Chips', 'Stats', 'Visual comparison', 'Source']);
    expect(g.images).toHaveLength(1);
  });
});

describe('placeReport — dynamic-page loading', () => {
  it('places a report on an existing, unloaded non-current page (loads it before reading its children)', async () => {
    const f = installFakeWrite();
    const page = f.addPage('Archive');
    page.appendChild(f.frame('Old', { x: 0, width: 300 }));
    expect(() => page.children).toThrow(/dynamic-page/);
    const { page: used, frames } = await place(f, payload({ layout: 'single', pageId: page.id }));
    expect(used).toBe(page);
    expect(f.api.currentPage).toBe(page);
    expect(frames[0].x).toBeGreaterThan(300);
    expect(page.children.map((n) => n.name)).toEqual(['Old', 'Code → Figma audit']);
  });
});

describe('placeReport — single layout and pages', () => {
  it('builds one tall frame on an existing page, to the right of existing content', async () => {
    const f = installFakeWrite();
    const page = f.addPage('Reviews');
    const existing = f.frame('Old', { x: 200, width: 400 });
    page.appendChild(existing);
    const { page: used, frames } = await place(f, payload({ layout: 'single', pageId: page.id }));
    expect(used).toBe(page);
    expect(f.api.createPage).not.toHaveBeenCalled();
    expect(frames).toHaveLength(1);
    expect(frames[0].x).toBe(680);
    expect(frames[0].name).toBe('Code → Figma audit');
    expect(named(frames[0], 'Header')).toHaveLength(1);
    expect(named(frames[0], 'Row / ')).toHaveLength(6);
    expect(named(frames[0], 'Stat / ')).toHaveLength(8);
    expect(named(frames[0], 'Unmatched components')).toHaveLength(1);
  });

  it('uses the default page name when the given name is blank, and an empty unmatched list message', async () => {
    const f = installFakeWrite();
    const p = { ...payload({ pageName: '  ', layout: 'single' }), unmatched: [] };
    const { page, frames } = await place(f, p);
    expect(page.name).toBe('Audits');
    expect(texts(frames[0])).toContain('Every component was matched.');
  });

  it('fails clearly when the page is gone or is not a page', async () => {
    const f = installFakeWrite();
    await expect(placeReport(payload({ pageId: '404:1' }))).rejects.toThrow('The chosen page no longer exists');
    const frame = f.frame('Not a page');
    await expect(placeReport(payload({ pageId: frame.id }))).rejects.toThrow('The chosen page no longer exists');
  });
});

describe('placeReport — fonts', () => {
  it('fails with a clear error when Inter is unavailable, before drawing', async () => {
    const f = installFakeWrite({ fonts: [{ family: 'Inter', style: 'Regular' }, { family: 'Inter', style: 'Bold' }] });
    await expect(placeReport(payload())).rejects.toThrow(`${INTER_MISSING_MESSAGE} Missing: Medium, Semi Bold.`);
    expect(f.api.createFrame).not.toHaveBeenCalled();
  });

  it('falls back to Inter for values when Roboto Mono is missing, and loads "Semi Bold"', async () => {
    const fonts = ['Regular', 'Medium', 'Semi Bold', 'Bold'].map((style) => ({ family: 'Inter', style }));
    const f = installFakeWrite({ fonts });
    const { frames } = await place(f, payload());
    expect(f.api.loadFontAsync).toHaveBeenCalledWith({ family: 'Inter', style: 'Semi Bold' });
    expect(f.api.loadFontAsync).not.toHaveBeenCalledWith({ family: 'Roboto Mono', style: 'Regular' });
    expect(frames[0].findOne((n) => n.characters === '#1F5EFF')?.fontName).toEqual({ family: 'Inter', style: 'Regular' });
  });

  it('wraps font loading failures', async () => {
    const f = installFakeWrite();
    f.api.loadFontAsync.mockRejectedValueOnce(new Error('network'));
    await expect(placeReport(payload())).rejects.toThrow('Could not load the report fonts: network');
    f.api.loadFontAsync.mockRejectedValueOnce('boom');
    await expect(placeReport(payload())).rejects.toThrow('Could not load the report fonts: unknown error');
  });

  it('rejects an invalid payload', async () => {
    installFakeWrite();
    await expect(placeReport({} as ReportPayload)).rejects.toThrow('has no options');
  });
});

const SNIPPETS = [
  { label: 'PrimaryButton.swift:42', code: 'Color.brandPrimary' },
  { label: 'PrimaryButton.swift:57', code: '.frame(minHeight: 44)' },
];

describe('placeReport — code snippets', () => {
  it('adds a Code snippets section with label + mono code blocks after the table when the option is on', async () => {
    const f = installFakeWrite();
    const { frames } = await place(f, payload({ snippets: true, unmatched: false }, [item('Button', { snippets: SNIPPETS })]));
    expect(frames[0].children.map((c) => c.name)).toEqual(['Header', 'Title', 'Chips', 'Stats', 'Visual comparison', 'Property differences & recommendations', 'Code snippets', 'Source']);
    const blocks = named(frames[0], 'Snippet / ');
    expect(blocks.map((b) => b.name)).toEqual(['Snippet / PrimaryButton.swift:42', 'Snippet / PrimaryButton.swift:57']);
    const [label, code] = blocks[0].children;
    expect(label.characters).toBe('PrimaryButton.swift:42');
    expect(code).toMatchObject({ characters: 'Color.brandPrimary', fontName: { family: 'Roboto Mono', style: 'Regular' }, textAutoResize: 'HEIGHT', layoutSizingHorizontal: 'FILL' });
    expect(texts(frames[0])).toContain('Code snippets');
  });

  it('uses Inter for snippet code when Roboto Mono is missing', async () => {
    const fonts = ['Regular', 'Medium', 'Semi Bold', 'Bold'].map((style) => ({ family: 'Inter', style }));
    const f = installFakeWrite({ fonts });
    const { frames } = await place(f, payload({ snippets: true }, [item('Button', { snippets: SNIPPETS })]));
    expect(frames[0].findOne((n) => n.characters === 'Color.brandPrimary')?.fontName).toEqual({ family: 'Inter', style: 'Regular' });
  });

  it('leaves the section out when the option is off or the item has no snippets', async () => {
    const f = installFakeWrite();
    const { frames } = await place(f, payload({ snippets: false }, [item('Button', { snippets: SNIPPETS }), item('Chip', { snippets: [] })]));
    expect(named(frames[0], 'Code snippets')).toHaveLength(0);
    const g = installFakeWrite();
    const { frames: on } = await place(g, payload({ snippets: true }, [item('Chip', { snippets: [] }), item('Tag')]));
    expect(named(on[0], 'Code snippets')).toHaveLength(0);
    expect(named(on[1], 'Code snippets')).toHaveLength(0);
  });
});

describe('placeReport — auto-layout validity (Plugin API rules)', () => {
  it('only uses FILL on children of auto-layout frames and HUG on auto-layout frames or text', async () => {
    const f = installFakeWrite();
    const { frames } = await place(f, payload({ snippets: true, layout: 'single' }, [item('Button', { snippets: SNIPPETS })]));
    const all = frames[0].findAll(() => true);
    const fills = all.filter((n) => n.layoutSizingHorizontal === 'FILL');
    expect(fills.length).toBeGreaterThan(20);
    expect(fills.every((n) => n.parent?.layoutMode === 'HORIZONTAL' || n.parent?.layoutMode === 'VERTICAL')).toBe(true);
  });

  it('wraps long text: filled text has textAutoResize HEIGHT', async () => {
    const f = installFakeWrite();
    const { frames } = await place(f, payload());
    const rec = frames[0].findOne((n) => n.characters === 'Override in Brand · iOS');
    expect(rec).toMatchObject({ textAutoResize: 'HEIGHT', layoutSizingHorizontal: 'FILL' });
    const filledTexts = frames[0].findAll((n) => n.type === 'TEXT' && n.layoutSizingHorizontal === 'FILL');
    expect(filledTexts.every((t) => t.textAutoResize === 'HEIGHT')).toBe(true);
  });

  it('draws the logo as a rectangle and stretches render images to their card', async () => {
    const f = installFakeWrite();
    const { frames } = await place(f, payload());
    expect(frames[0].findOne((n) => n.name === 'Logo')).toMatchObject({ type: 'RECTANGLE', width: 20, height: 20 });
    expect(frames[0].findOne((n) => n.name === 'CODE image')?.layoutSizingHorizontal).toBe('FILL');
  });

  it('the fake throws on invalid combinations, like real Figma', () => {
    const f = installFakeWrite();
    const loose = f.frame('Loose');
    expect(() => { loose.layoutSizingHorizontal = 'FILL'; }).toThrow('only valid on children of auto-layout frames (parent: none)');
    const plain = f.frame('Plain');
    plain.appendChild(loose);
    expect(() => { loose.layoutSizingVertical = 'FILL'; }).toThrow('parent: FRAME');
    expect(() => { plain.layoutSizingHorizontal = 'HUG'; }).toThrow('HUG: only valid on auto-layout frames and text nodes');
    plain.layoutMode = 'VERTICAL';
    loose.layoutSizingVertical = 'FILL';
    plain.layoutSizingHorizontal = 'HUG';
    expect([loose.layoutSizingVertical, plain.layoutSizingHorizontal]).toEqual(['FILL', 'HUG']);
    expect(() => checkLayoutSizing(f.text('T'), 'Horizontal', 'HUG')).not.toThrow();
    expect(() => checkLayoutSizing(f.frame('R', {}), 'Vertical', 'FIXED')).not.toThrow();
  });
});
