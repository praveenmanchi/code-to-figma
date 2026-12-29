import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Bundle, RenderRequest, SandboxJob, SandboxReply, Snapshot } from '../../core/webrender/types';
import { CodePreview } from '../components';
import { createPluginBridge } from '../bridge';
import { specBox } from '../lib/specRender';
import { pictureNotes } from '../screens/PictureNotes';
import { frameHtml, readReply, runInFrame } from './frame';
import { realBox } from './pictures';
import { createRenderer } from './renderer';

vi.mock('virtual:c2f-sandbox', () => ({ default: 'window.x = "</script>";' }));

const uri = 'data:image/svg+xml;charset=utf-8,x';
const SNAPSHOT: Snapshot = { width: 100, height: 40, pad: 24, images: { all: uri, shape: uri, border: uri, text: uri, outline: uri }, notes: [] };
const REQUEST: RenderRequest = { file: 'X.tsx', name: 'X', props: {}, state: 'default', label: 'Save' };
const bundle: Bundle = { entry: 'X.tsx', modules: [{ path: 'X.tsx', code: 'exports.X = "</script><!--";', links: {} }], styles: [], cssFiles: [], tailwind: false };
const JOB: SandboxJob = { bundle, request: REQUEST };
const FILES = [{ path: 'X.tsx', content: 'export const X = () => <b />;' }];

afterEach(() => { document.querySelectorAll('iframe').forEach((f) => f.remove()); });

describe('frameHtml', () => {
  it('cannot be ended by the code in it, and blocks the network', () => {
    const html = frameHtml({ ...JOB, request: { ...REQUEST, label: '</script><script>alert(1)</script>' } });
    expect(html.match(/<script>/g)).toHaveLength(3);
    expect(html.match(/<\/script>/g)).toHaveLength(3);
    expect(html).not.toContain('<!--');
    expect(html).toContain("default-src 'none'");
  });
});

describe('readReply', () => {
  it('only accepts complete answers', () => {
    expect(readReply({ c2fSnapshot: { ok: true, snapshot: SNAPSHOT } })).toEqual({ ok: true, snapshot: SNAPSHOT });
    expect(readReply({ c2fSnapshot: { ok: false, reason: 'No.' } })).toEqual({ ok: false, reason: 'No.' });
    expect(readReply({ pluginMessage: 1 })).toBeUndefined();
    expect(readReply(null)).toBeUndefined();
    for (const bad of [{ width: Infinity }, { height: '1' }, { images: { ...SNAPSHOT.images, all: 'https://x' } }, { images: { ...SNAPSHOT.images, all: `${uri}") , url("https://x` } }]) {
      expect(readReply({ c2fSnapshot: { ok: true, snapshot: { ...SNAPSHOT, ...bad } } })).toMatchObject({ ok: false });
    }
  });
});

describe('runInFrame', () => {
  const frame = (): HTMLIFrameElement => document.querySelector('iframe')!;
  const say = (data: unknown, source: Window | null): boolean => window.dispatchEvent(new MessageEvent('message', { data, source }));

  it('takes the answer of its own frame only, and removes the frame', async () => {
    const done = runInFrame(JOB);
    expect(frame().getAttribute('sandbox')).toBe('allow-scripts');
    say({ c2fSnapshot: { ok: false, reason: 'Someone else' } }, window);
    say({ c2fSnapshot: { ok: true, snapshot: SNAPSHOT } }, frame().contentWindow);
    expect(await done).toEqual({ ok: true, snapshot: SNAPSHOT });
    expect(document.querySelector('iframe')).toBeNull();
  });
  it('gives up after a while', async () => {
    expect(await runInFrame(JOB, 5)).toEqual({ ok: false, reason: 'It did not finish in time.' });
    expect(document.querySelector('iframe')).toBeNull();
  });
  it('gives the keyboard focus back when the frame took it', async () => {
    const input = document.body.appendChild(document.createElement('input'));
    input.focus();
    const done = runInFrame(JOB, 20);
    frame().focus();
    await done;
    expect(document.activeElement).toBe(input);
    input.remove();
  });
  it('cannot answer for Figma, nor can a frame inside it', () => {
    const bridge = createPluginBridge();
    const heard = vi.fn();
    bridge.onInit(heard);
    const outer = document.body.appendChild(document.createElement('iframe'));
    const inner = outer.contentDocument!.body.appendChild(outer.contentDocument!.createElement('iframe'));
    [outer, inner].forEach((f) => say({ pluginMessage: { type: 'init', data: {} } }, f.contentWindow));
    expect(heard).not.toHaveBeenCalled();
    say({ pluginMessage: { type: 'init', data: {} } }, window.parent);
    expect(heard).toHaveBeenCalledOnce();
    bridge.dispose();
  });
});

describe('createRenderer', () => {
  it('makes each picture once, two at a time, and tells when it is there', async () => {
    const waiting: ((r: SandboxReply) => void)[] = [];
    const run = vi.fn(() => new Promise<SandboxReply>((resolve) => { waiting.push(resolve); }));
    const renderer = createRenderer(run);
    const heard = vi.fn();
    const stop = renderer.subscribe(heard);
    const ask = (label: string) => renderer.get(FILES, { ...REQUEST, label });
    expect(['a', 'b', 'c', 'a'].map((l) => ask(l).status)).toEqual(['loading', 'loading', 'loading', 'loading']);
    await waitFor(() => expect(run).toHaveBeenCalledTimes(2));
    waiting[0]({ ok: true, snapshot: SNAPSHOT });
    await waitFor(() => expect(run).toHaveBeenCalledTimes(3));
    expect(ask('a')).toEqual({ status: 'ready', snapshot: SNAPSHOT });
    expect(heard).toHaveBeenCalledOnce();
    stop();
    // A new scan: another list of files.
    expect(renderer.get([...FILES], { ...REQUEST, label: 'a' }).status).toBe('loading');
  });
  it('drops the pictures asked for longest ago when they take too much room', async () => {
    const run = vi.fn(async (): Promise<SandboxReply> => ({ ok: true, snapshot: SNAPSHOT }));
    const renderer = createRenderer(run, 1);
    const ask = (n: number) => renderer.get(FILES, { ...REQUEST, label: String(n) });
    for (let n = 0; n < 20; n += 1) ask(n);
    await waitFor(() => expect(renderer.version()).toBe(20));
    expect(ask(19).status).toBe('ready');
    expect(ask(0).status).toBe('loading');
  });
  it('explains what could not be prepared', async () => {
    const renderer = createRenderer(vi.fn());
    const files = [{ path: 'X.tsx', content: "import x from 'lodash'; export const X = x;" }];
    renderer.get(files, REQUEST);
    await waitFor(() => expect(renderer.get(files, REQUEST)).toEqual({ status: 'failed', reason: 'It uses the package lodash, which is not part of the preview.' }));
  });
});

describe('showing a picture', () => {
  const box = specBox([], 'default', { label: 'Save' });
  const ready = { status: 'ready', snapshot: SNAPSHOT } as const;
  it('has the real size, and falls back to the drawing', () => {
    expect(realBox(box, ready)).toMatchObject({ width: 100, height: 40 });
    expect(realBox(box, { status: 'loading' })).toBe(box);
    const { container, rerender } = render(<CodePreview box={box} scale={2} picture={ready} />);
    expect(container.querySelector('[data-picture="all"]')).toHaveStyle({ width: '200px', height: '80px' });
    rerender(<CodePreview box={box} scale={2} picture={ready} outline="red" />);
    expect(container.querySelector('[data-picture="outline"]')).toBeInTheDocument();
    rerender(<CodePreview box={box} scale={2} picture={{ status: 'failed', reason: 'No.' }} />);
    expect(screen.getByText('Save')).toBeInTheDocument();
  });
  it('says what is real, what is drawn and why', () => {
    const states = { a: ready, b: { status: 'failed', reason: 'No.' }, c: undefined, d: { status: 'loading' } } as const;
    const columns = (['a', 'b', 'c', 'd'] as const).map((id) => ({ id, sourceLabel: id.toUpperCase(), run: { sourceId: id, request: REQUEST } }));
    const noted = pictureNotes(columns, ({ run }) => states[run!.sourceId as 'a'], false);
    expect(noted).toEqual({
      standing: ['A and D: your real components, run from the code folder.', 'C: drawn from the values found in the code, which is not run.'],
      problems: ['B: could not be run, so it is drawn from its values. No.'],
    });
    expect(pictureNotes(columns, ({ run }) => states[run!.sourceId as 'a'], true).standing[0]).toContain('Still running: D…');
  });
});
