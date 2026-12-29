import { forwardRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Bundle, RenderRequest } from '../core/webrender/types';
import { attemptsFor, exportedComponent } from './component';
import { classesIn, compileCss, modernise } from './css';
import { takeSnapshot } from './snapshot';
import { forceableStates, forceState } from './states';

const element = (html: string): Element => {
  const box = document.body.appendChild(document.createElement('div'));
  box.innerHTML = html;
  return box.firstElementChild!;
};

describe('states', () => {
  it('turns pseudo-classes into classes, but not parts of names', () => {
    expect(forceableStates('.hover\\:a:hover, .b:focus-visible, .c:focus, .d::hover{} .active\\:x{&:active{}}')).toBe('.hover\\:a.c2f-hover, .b.c2f-focus, .c.c2f-focus, .d::hover{} .active\\:x{&.c2f-active{}}');
  });
  it('also puts the state on the control inside a wrapper', () => {
    const root = element('<div><button>a</button></div>');
    forceState(root, 'pressed');
    expect(root.className).toBe('c2f-hover c2f-active');
    expect(root.querySelector('button')!.className).toBe('c2f-hover c2f-active');
    forceState(root, 'default');
    expect(root.className).toBe('c2f-hover c2f-active');
  });
});

describe('the component to show', () => {
  const request = (r: Partial<RenderRequest>): RenderRequest => ({ file: 'X.tsx', name: 'X', props: {}, state: 'default', label: 'Save', ...r });
  it('is the export with its name, else the default one', () => {
    const X = () => null;
    const R = forwardRef(() => null);
    expect(exportedComponent({ X, default: R }, 'X')).toBe(X);
    expect(exportedComponent({ default: R }, 'X')).toBe(R);
    expect(exportedComponent({ X: { a: 1 } }, 'X')).toBeUndefined();
    expect(exportedComponent(undefined, 'X')).toBeUndefined();
  });
  it('gets the variant, its state and its text where it takes one', () => {
    const [first, second] = attemptsFor(request({ props: { size: 'sm', wide: 'true' }, state: 'disabled' }), 'props.label');
    expect(first).toEqual({ size: 'sm', wide: true, label: 'Save', disabled: true, children: 'Save' });
    expect(second).toEqual({ size: 'sm', wide: true, label: 'Save', disabled: true, defaultValue: 'Save' });
    expect(attemptsFor(request({ state: 'selected' }), 'checked')[2]).toEqual({ checked: true });
  });
});

describe('compileCss', () => {
  const bundle = (b: Partial<Bundle>): Bundle => ({ entry: 'X.tsx', modules: [], styles: [], cssFiles: [], tailwind: false, ...b });
  const none = () => undefined;
  it('makes the Tailwind classes that are used, with the theme of the folder', async () => {
    const { css } = await compileCss(bundle({ tailwind: true, styles: ['s/a.css'], cssFiles: [{ path: 's/a.css', content: '@import "tailwindcss";\n@import "./b";' }, { path: 's/b.css', content: '@theme { --color-brand: #123456; }' }] }), ['bg-brand', 'nothing'], none);
    expect(css).toContain('--color-brand: #123456');
    expect(css).toContain('.bg-brand');
  });
  it('reads a Tailwind 3 config and leaves out plugins it does not have', async () => {
    const { css, notes } = await compileCss(bundle({ tailwind: true, config: 'tailwind.config.js', styles: ['a.css'], cssFiles: [{ path: 'a.css', content: '@tailwind base;@tailwind utilities;@plugin "daisyui";' }] }), ['bg-brand', 'rounded-sm'], (path) => (path === 'tailwind.config.js' ? { theme: { extend: { colors: { brand: '#abcdef' } } } } : undefined));
    expect(css).toContain('#abcdef');
    expect(css).toContain('--radius-sm: 0.125rem');
    expect(notes).toEqual(['The Tailwind plugin daisyui is not in the code folder, so it is left out.']);
  });
  it('works with only a config, and without Tailwind', async () => {
    expect((await compileCss(bundle({ tailwind: true, config: 'c.js' }), ['p-2'], () => ({}))).css).toContain('.p-2');
    const plain = await compileCss(bundle({ styles: ['a.css'], cssFiles: [{ path: 'a.css', content: '@import "gone.css"; .b{color:red}' }] }), [], none);
    expect(plain.css).toContain('.b');
    expect(plain.notes[0]).toContain('gone.css');
  });
  it('only rewrites the old directives', () => {
    expect(modernise('.a{}', undefined)).toBe('.a{}');
    expect(classesIn(element('<b class="x y"><i class="y z"></i></b>'))).toEqual(['x', 'y', 'z']);
  });
});

describe('takeSnapshot', () => {
  const size = (el: Element, width: number, height: number): void => { el.getBoundingClientRect = () => new DOMRect(0, 0, width, height); };
  const svg = (uri: string): string => decodeURIComponent(uri.slice(uri.indexOf(',') + 1));
  if (typeof DOMRect === 'undefined') Object.assign(globalThis, { DOMRect: class { constructor(public left: number, public top: number, public width: number, public height: number) {} } });

  const real = window.getComputedStyle.bind(window);
  // jsdom has no styles for ::before and ::after.
  beforeEach(() => { vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => (pseudo ? ({ content: 'none' } as CSSStyleDeclaration) : real(el))); });
  afterEach(() => { vi.restoreAllMocks(); });

  it('writes the styles into the picture and keeps nothing that runs', () => {
    const root = element('<button class="a" onclick="x()" style="background-color: rgb(1, 2, 3); color: rgb(4, 5, 6)">Save &amp; go<script>1</script></button>');
    size(root, 80, 40);
    const { width, height, images } = takeSnapshot(root, root.parentElement!);
    expect([width, height]).toEqual([80, 40]);
    const all = svg(images.all);
    expect(all).toContain('background-color:rgb(1, 2, 3)');
    expect(all).toContain('Save &amp; go');
    expect(all).not.toMatch(/onclick|<script|class=/);
    expect(new DOMParser().parseFromString(all, 'image/svg+xml').querySelector('parsererror')).toBeNull();
    expect(svg(images.text)).toContain('background-color:transparent');
    expect(svg(images.shape)).toMatch(/[";]color:transparent/);
    expect(svg(images.outline)).toContain('outline:1px solid #000');
  });
  it('keeps what a field contains', () => {
    const root = element('<input>') as HTMLInputElement;
    size(root, 80, 40);
    root.value = 'Typed';
    expect(svg(takeSnapshot(root, root.parentElement!).images.all)).toContain('value="Typed"');
  });
  it('refuses what cannot be seen and what is too large', () => {
    const root = element('<b></b>');
    size(root, 0, 0);
    expect(() => takeSnapshot(root, root.parentElement!)).toThrow('nothing that can be seen');
    expect(() => takeSnapshot(element(`<b>${'<i></i>'.repeat(400)}</b>`), root)).toThrow('more than 400');
  });
});
