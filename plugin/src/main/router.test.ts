import { describe, expect, it } from 'vitest';
import { createRouter, errorMessage } from './router';
import type { Handlers } from './router';

const ok = async () => null;
const base = {
  'storage:get': async () => 'v',
  'storage:set': ok,
  'storage:delete': ok,
  'library:local-summary': async () => ({ fileName: 'f', componentCount: 0, componentSetCount: 0, collections: [] }),
  'library:create-extension': async () => { throw new Error('nope'); },
  'diagnostics:run': async () => [],
  'ui:resize': async (p: { width: number; height: number }) => p,
} as unknown as Handlers;

describe('router', () => {
  const route = createRouter(base);
  it('ignores non-requests', async () => {
    expect(await route(null)).toBeNull();
    expect(await route({ type: 'unknown', id: 'x' })).toBeNull();
    expect(await route({ type: 'storage:get' })).toBeNull();
  });
  it('wraps success', async () => {
    expect(await route({ type: 'storage:get', id: 'a', payload: { key: 'c2f.x' } })).toEqual({ type: 'response', id: 'a', ok: true, data: 'v' });
  });
  it('wraps errors', async () => {
    expect(await route({ type: 'library:create-extension', id: 'b', payload: {} })).toEqual({ type: 'response', id: 'b', ok: false, error: 'nope' });
  });
  it('formats unknown errors', () => {
    expect(errorMessage('s')).toBe('s');
    expect(errorMessage(42)).toBe('Unexpected error');
  });
});
