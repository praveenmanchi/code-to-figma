import { describe, expect, it } from 'vitest';
import { createStorageHandlers } from './storage';
import { createFakeFigma } from '../testing/fakeFigma';
import { STORAGE_KEYS } from '../../shared/messages';

describe('storage handlers', () => {
  it('round-trips namespaced keys', async () => {
    const { clientStorage } = createFakeFigma();
    const h = createStorageHandlers(clientStorage);
    expect(await h['storage:get']({ key: STORAGE_KEYS.token })).toBeNull();
    expect(await h['storage:set']({ key: STORAGE_KEYS.libraries, value: [{ key: 'abc' }] })).toBeNull();
    expect(await h['storage:get']({ key: STORAGE_KEYS.libraries })).toEqual([{ key: 'abc' }]);
    expect(await h['storage:delete']({ key: STORAGE_KEYS.libraries })).toBeNull();
    expect(clientStorage.data.has(STORAGE_KEYS.libraries)).toBe(false);
  });

  it('rejects keys outside the c2f namespace', async () => {
    const h = createStorageHandlers(createFakeFigma().clientStorage);
    await expect(h['storage:get']({ key: 'other.token' })).rejects.toThrow('Invalid storage key: other.token');
    await expect(h['storage:set']({ key: 'c2f.', value: 1 })).rejects.toThrow('Invalid storage key');
    await expect(h['storage:delete']({ key: 7 as unknown as string })).rejects.toThrow('Invalid storage key: 7');
    await expect(h['storage:get']({ key: `c2f.${'a'.repeat(65)}` })).rejects.toThrow('Invalid storage key');
  });
});
