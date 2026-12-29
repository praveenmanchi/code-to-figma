import { describe, expect, it, vi } from 'vitest';
import { FigmaRestError } from '../../core/figma/rest';
import { checkToken, componentList, createExtensionRest, fetchLibrary, friendlyError } from './libraries';
import { FILE_KEY, FILE_URL, fakeClient } from '../testing/fakeRest';

const TOKEN = 'figd_abcdefghijklmnopqrstuvwxyz';

describe('libraries service', () => {
  it('rejects malformed tokens before calling the API', async () => {
    const client = fakeClient();
    await expect(checkToken('short', () => client)).rejects.toThrow(/personal access token/);
    expect(client.me).not.toHaveBeenCalled();
    await expect(checkToken(TOKEN, () => client)).resolves.toEqual({ handle: 'Designer' });
  });

  it('lists component sets and standalone components only', () => {
    const list = componentList(
      [{ key: 's', name: 'Button', node_id: '1', file_key: 'f' }],
      [{ key: 'v', name: 'Size=sm', node_id: '2', file_key: 'f', containing_frame: { containingStateGroup: { name: 'Button' } } }, { key: 'd', name: 'Divider', node_id: '3', file_key: 'f' }],
    );
    expect(list.map((c) => c.name)).toEqual(['Button', 'Divider']);
    expect(list[0].setName).toBe('Button');
  });

  it('fetches a library file with components, collections and inferred role', async () => {
    const file = await fetchLibrary(TOKEN, FILE_URL, 'auto', () => fakeClient());
    expect(file).toMatchObject({ key: FILE_KEY, name: 'Acme DS', componentSetCount: 1, componentCount: 1, version: '7' });
    expect(file.collections?.[0].name).toBe('Brand');
    expect(file.role).toBe('both');
    expect(file.components?.map((c) => c.name)).toEqual(['Button', 'Divider']);
  });

  it('keeps the file when variables are forbidden', async () => {
    const client = fakeClient({ localVariables: vi.fn(async () => { throw new FigmaRestError('Figma denied access to this resource.', { status: 403, kind: 'forbidden' }); }) });
    const file = await fetchLibrary(TOKEN, FILE_URL, 'components', () => client);
    expect(file.role).toBe('components');
    expect(file.collections).toEqual([]);
    expect(file.variablesError).toMatch(/Enterprise/);
  });

  it('propagates other errors and validates URLs', async () => {
    const client = fakeClient({ localVariables: vi.fn(async () => { throw new FigmaRestError('down', { status: 500, kind: 'server' }); }) });
    await expect(fetchLibrary(TOKEN, FILE_URL, 'auto', () => client)).rejects.toThrow('down');
    await expect(fetchLibrary(TOKEN, 'not a url', 'auto', () => client)).rejects.toThrow(/Figma file link/);
    await expect(fetchLibrary(TOKEN, `https://www.figma.com/board/${FILE_KEY}/x`, 'auto', () => client)).rejects.toThrow(/Design files/);
  });

  it('creates an extension with parent-mode → temp-mode mapping, then refetches', async () => {
    const client = fakeClient();
    const file = await fetchLibrary(TOKEN, FILE_URL, 'auto', () => client);
    const parent = file.collections![0];
    await createExtensionRest(TOKEN, file, parent, 'Brand · iOS', () => client);
    const [key, body] = vi.mocked(client.postVariables).mock.calls[0];
    expect(key).toBe(FILE_KEY);
    const created = body.variableCollections![0] as unknown as { parentVariableCollectionId: string; initialModeIdToParentModeIdMapping: Record<string, string> };
    expect(created.parentVariableCollectionId).toBe(parent.id);
    expect(Object.keys(created.initialModeIdToParentModeIdMapping)).toEqual(['1:0', '1:1']);
    await expect(createExtensionRest(TOKEN, file, { ...parent, remote: true }, 'x', () => client)).rejects.toThrow(/another file/);
  });

  it('makes errors friendly', () => {
    expect(friendlyError(new FigmaRestError('Slow down.', { status: 429, kind: 'rate-limit', retryAfterSec: 30 }))).toBe('Slow down. Retry in 30s.');
    expect(friendlyError(new FigmaRestError('Bad.', { status: 401, kind: 'auth' }))).toBe('Bad.');
    expect(friendlyError(new Error('x'))).toBe('x');
    expect(friendlyError(5)).toBe('Unexpected error');
  });
});
