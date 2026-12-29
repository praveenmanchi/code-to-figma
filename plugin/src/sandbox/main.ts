// Runs inside the sandboxed frame: defines the modules of the component, renders it with React and reports a picture of it.
import * as cva from 'class-variance-authority';
import * as clsx from 'clsx';
import { Component, createElement } from 'react';
import * as React from 'react';
import * as jsxRuntime from 'react/jsx-runtime';
import * as ReactDOM from 'react-dom';
import * as ReactDOMClient from 'react-dom/client';
import * as slot from '@radix-ui/react-slot';
import * as tailwindMerge from 'tailwind-merge';
import type { ComponentType, ReactNode } from 'react';
import type { CompiledModule, SandboxJob, SandboxReply, Snapshot } from '../core/webrender/types';
import { classesIn, compileCss } from './css';
import { attemptsFor, exportedComponent } from './component';
import { takeSnapshot } from './snapshot';
import { forceableStates, forceState } from './states';
import { tailwindPackage, usesTailwind3, withOpacity } from './tailwind3';

type Factory = (require: (id: string) => unknown, module: { exports: unknown }, exports: unknown) => void;

const PACKAGES: Readonly<Record<string, unknown>> = {
  react: React, 'react/jsx-runtime': jsxRuntime, 'react/jsx-dev-runtime': { ...jsxRuntime, jsxDEV: jsxRuntime.jsx },
  'react-dom': ReactDOM, 'react-dom/client': ReactDOMClient, 'class-variance-authority': cva, 'tailwind-merge': tailwindMerge, '@radix-ui/react-slot': slot,
  clsx, 'clsx/lite': clsx, classnames: clsx,
};

const factories = new Map<string, Factory>();
const loaded = new Map<string, { exports: unknown }>();
/** Taken before any code of the component runs. */
const send = window.parent.postMessage.bind(window.parent);

const esModule = (value: unknown): unknown => (value && typeof value === 'object' && !('__esModule' in value) ? { ...(value as object), default: (value as { default?: unknown }).default ?? value, __esModule: true } : value);

/** Stands in for a Tailwind plugin that is not here, also for one that is called with options. */
const noPlugin = (): unknown => noPlugin;

interface Loader {
  readonly modules: ReadonlyMap<string, CompiledModule>;
  readonly tailwind3: boolean;
  /** Packages a Tailwind config asked for that are not here. */
  readonly missing: Set<string>;
}

function load(path: string, loader: Loader): unknown {
  const done = loaded.get(path);
  if (done) return done.exports;
  const factory = factories.get(path);
  if (!factory) throw new Error(`${path} could not be read.`);
  const module = { exports: {} as unknown };
  loaded.set(path, module);
  factory((id) => {
    const to = loader.modules.get(path)?.links[id];
    if (to) return load(to, loader);
    if (id in PACKAGES) return esModule(PACKAGES[id]);
    // Only a Tailwind config gets here: the packages of the component were checked before.
    const own = tailwindPackage(id, loader.tailwind3);
    if (own !== undefined) return esModule(own);
    loader.missing.add(id);
    return noPlugin;
  }, module, module.exports);
  return module.exports;
}

class Boundary extends Component<{ children: ReactNode; onError: (e: unknown) => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { this.props.onError(e); }
  render() { return this.state.failed ? null : this.props.children; }
}

const pause = (ms: number): Promise<void> => new Promise((resolve) => { setTimeout(resolve, ms); });

/** At least 3 seconds; the plugin waits 8 for the picture. */
const SIZE_TRIES = 300;

/** A frame in a process of its own gets its size a moment later; until then nothing has a size and media queries are wrong. */
async function frameSize(): Promise<void> {
  for (let i = 0; i < SIZE_TRIES && window.innerWidth === 0; i += 1) await pause(10);
}

const RESET = 'margin:0;padding:0;border:0;display:block;transform:none;float:none;min-width:0;min-height:0;max-height:none;height:auto;box-sizing:content-box;';
const NOT_SEEN = 'style, script, link, template, meta, title';

/** The component when it is one element; what it is in when it is several, or only text. */
function rootOf(host: Element): Element | undefined {
  const seen = Array.from(host.childNodes).filter((n) => (n instanceof Element ? !n.matches(NOT_SEEN) : (n.textContent ?? '').trim() !== ''));
  return seen.length === 1 && seen[0] instanceof Element ? seen[0] : seen.length > 0 ? host : undefined;
}

interface Rendered { readonly root: Element; readonly box: HTMLElement }

const WIDE = 1200;

/** Nothing sets the width of such a component: it is as wide as the place it is put in. */
function stretches({ root, box }: Rendered): boolean {
  // Several elements, or only text: their wrapper is ours.
  if (root.parentElement === box) return false;
  const { width } = root.getBoundingClientRect();
  const before = box.style.width;
  box.style.width = `${WIDE}px`;
  const wide = root.getBoundingClientRect().width;
  box.style.width = before;
  return wide > width + 1 && wide >= WIDE * 0.9;
}

/** Tries the component with its text in different places; the first one that renders something counts. */
async function render(type: ComponentType<Record<string, unknown>>, job: SandboxJob, source: string): Promise<Rendered> {
  let failure: unknown;
  for (const props of attemptsFor(job.request, source)) {
    let failed: { readonly error: unknown } | undefined;
    const box = document.body.appendChild(document.createElement('div'));
    // As wide as its content, like a component on the Figma canvas.
    box.style.cssText = `${RESET}position:absolute;left:0;top:0;width:max-content;max-width:${WIDE}px`;
    const host = box.appendChild(document.createElement('div'));
    host.style.cssText = `${RESET}position:static`;
    const root = ReactDOMClient.createRoot(host, { onRecoverableError: () => undefined });
    ReactDOM.flushSync(() => root.render(createElement(Boundary, { onError: (error) => { failed = { error }; }, children: createElement(type, props) })));
    await pause(0);
    const found = rootOf(host);
    if (!failed && found) return { root: found, box };
    failure = failed ? (failed as { error: unknown }).error : failure ?? new Error('It rendered nothing.');
    root.unmount();
    box.remove();
  }
  throw failure;
}

async function run(job: SandboxJob): Promise<Snapshot> {
  const { bundle, request } = job;
  await frameSize();
  const modules = new Map(bundle.modules.map((m) => [m.path, m]));
  const loader: Loader = { modules, tailwind3: usesTailwind3(bundle), missing: new Set() };
  const exports = load(bundle.entry, loader);
  const type = exportedComponent(exports, request.name);
  if (!type) throw new Error(`${request.name} is not exported from ${bundle.entry}.`);
  const rendered = await render(type, job, modules.get(bundle.entry)?.code ?? '');
  const { root, box } = rendered;
  if (loader.tailwind3) root.parentElement?.querySelectorAll('[class*="-opacity-"]').forEach((el) => el.setAttribute('class', withOpacity([...el.classList]).join(' ')));
  const { css, notes } = await compileCss(bundle, classesIn(document.body), (path) => load(path, loader));
  const sheet = document.head.appendChild(document.createElement('style'));
  sheet.textContent = `${forceableStates(css)}\n*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }`;
  forceState(root, request.state);
  await pause(0);
  return {
    ...takeSnapshot(root, box),
    notes: [
      ...notes, ...[...loader.missing].map((id) => `The Tailwind plugin ${id} is not part of the preview, so it is left out.`),
      ...(stretches(rendered) ? ['no width is set, so the preview is only as wide as the content.'] : []),
    ],
  };
}

const reasonOf = (e: unknown): string => (e instanceof Error ? e.message : String(e)).split('\n')[0].slice(0, 200);

function start(job: SandboxJob): void {
  const reply = (message: SandboxReply): void => send({ c2fSnapshot: message }, '*');
  run(job).then((snapshot) => reply({ ok: true, snapshot }), (e: unknown) => reply({ ok: false, reason: reasonOf(e) }));
}

// The plugin keeps the keyboard focus, also when the component focuses itself.
[HTMLElement.prototype, SVGElement.prototype].forEach((prototype) => Object.defineProperty(prototype, 'focus', { value: () => undefined }));

// Not covered by the policy of the frame.
['RTCPeerConnection', 'webkitRTCPeerConnection'].forEach((name) => Object.defineProperty(window, name, { value: undefined }));

Object.assign(window, {
  process: { env: { NODE_ENV: 'production' } },
  __importMeta: { env: { MODE: 'production', PROD: true, DEV: false } },
  __c2f: { define: (path: string, factory: Factory) => { factories.set(path, factory); }, start },
});
