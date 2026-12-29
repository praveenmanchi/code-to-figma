// Finds the component in what its file exports, and the props to show it with.
import type { ComponentType } from 'react';
import type { RenderRequest } from '../core/webrender/types';

/** Functions and classes, or what memo and forwardRef return. */
const isComponent = (v: unknown): v is ComponentType<Record<string, unknown>> =>
  typeof v === 'function' || (typeof v === 'object' && v !== null && '$$typeof' in v && !('props' in v));

export function exportedComponent(exports: unknown, name: string): ComponentType<Record<string, unknown>> | undefined {
  const all = (exports ?? {}) as Readonly<Record<string, unknown>>;
  return [all[name], all.default].find(isComponent);
}

/** Props that often carry the text of a component. */
const TEXT_PROPS = ['label', 'text', 'title'];

const valueOf = (v: string): string | boolean => (v === 'true' ? true : v === 'false' ? false : v);

/** What to try in turn: text as content first, then without content for fields such as <input>. */
export function attemptsFor({ props, state, label }: RenderRequest, source: string): Readonly<Record<string, unknown>>[] {
  const used = (name: string): boolean => new RegExp(`\\b${name}\\b`).test(source);
  const base = {
    ...Object.fromEntries(Object.entries(props).map(([k, v]) => [k, valueOf(v)])),
    ...Object.fromEntries(TEXT_PROPS.filter(used).map((p) => [p, label])),
    ...(state === 'disabled' ? { disabled: true } : {}),
    ...(state === 'selected' ? Object.fromEntries(['selected', 'checked', 'active'].filter(used).map((p) => [p, true])) : {}),
  };
  return [{ ...base, children: label }, { ...base, defaultValue: label }, base];
}
