// Small helpers for the Loadable<T> union used by the workflow API.
import type { Loadable } from './types';

export const IDLE: Loadable<never> = { status: 'idle' };
export const LOADING: Loadable<never> = { status: 'loading' };

export const ready = <T>(value: T): Loadable<T> => ({ status: 'ready', value });
export const failed = (error: string): Loadable<never> => ({ status: 'error', error });

export function valueOf<T>(l: Loadable<T> | undefined): T | undefined {
  return l?.status === 'ready' ? l.value : undefined;
}

/** Message of an unknown thrown value. */
export function errorText(e: unknown): string {
  if (e instanceof Error && e.message.trim() !== '') return e.message;
  return typeof e === 'string' && e.trim() !== '' ? e : 'Unexpected error';
}

/** Structural equality for plain JSON-like data (targets, variant maps). */
export function sameJson(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}
