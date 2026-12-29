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

function load(path: string, modules: ReadonlyMap<string, CompiledModule>): unknown {
  const done = loaded.get(path);
  if (done) return done.exports;
  const factory = factories.get(path);
  if (!factory) throw new Error(`${path} could not be read.`);
  const module = { exports: {} as unknown };
  loaded.set(path, module);
  factory((id) => {
    const to = modules.get(path)?.links[id];
    if (to) return load(to, modules);
    if (id in PACKAGES) return esModule(PACKAGES[id]);
    // Only a Tailwind config gets here: the packages of the component were checked before.
    return () => undefined;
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

/** A frame in a process of its own gets its size a moment later; until then nothing has a size and media queries are wrong. */
async function frameSize(): Promise<void> {
  for (let i = 0; i < 100 && window.innerWidth === 0; i += 1) await pause(10);
}

/** Tries the component with its text in different places; the first one that renders something counts. */
async function render(type: ComponentType<Record<string, unknown>>, job: SandboxJob, source: string): Promise<Element> {
  let failure: unknown;
  for (const props of attemptsFor(job.request, source)) {
    let failed: { readonly error: unknown } | undefined;
    const box = document.body.appendChild(document.createElement('div'));
    box.id = 'root';
    // As wide as its content, like a component on the Figma canvas.
    box.style.cssText = 'position:absolute;left:0;top:0;width:max-content;max-width:1200px';
    const root = ReactDOMClient.createRoot(box, { onRecoverableError: () => undefined });
    ReactDOM.flushSync(() => root.render(createElement(Boundary, { onError: (error) => { failed = { error }; }, children: createElement(type, props) })));
    await pause(0);
    const [first] = Array.from(box.children);
    if (!failed && first) return first;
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
  const exports = load(bundle.entry, modules);
  const type = exportedComponent(exports, request.name);
  if (!type) throw new Error(`${request.name} is not exported from ${bundle.entry}.`);
  const root = await render(type, job, modules.get(bundle.entry)?.code ?? '');
  const { css, notes } = await compileCss(bundle, classesIn(document.body), (path) => load(path, modules));
  const sheet = document.head.appendChild(document.createElement('style'));
  sheet.textContent = `${forceableStates(css)}\n*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important; }`;
  forceState(root, request.state);
  await pause(0);
  return { ...takeSnapshot(root, root.parentElement ?? document.body), notes };
}

const reasonOf = (e: unknown): string => (e instanceof Error ? e.message : String(e)).split('\n')[0].slice(0, 200);

function start(job: SandboxJob): void {
  const reply = (message: SandboxReply): void => send({ c2fSnapshot: message }, '*');
  run(job).then((snapshot) => reply({ ok: true, snapshot }), (e: unknown) => reply({ ok: false, reason: reasonOf(e) }));
}

Object.assign(window, {
  process: { env: { NODE_ENV: 'production' } },
  __importMeta: { env: { MODE: 'production', PROD: true, DEV: false } },
  __c2f: { define: (path: string, factory: Factory) => { factories.set(path, factory); }, start },
});
