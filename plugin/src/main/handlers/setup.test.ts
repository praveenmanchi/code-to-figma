import { describe, expect, it } from 'vitest';
import { createFakeFigma } from '../testing/fakeFigma';
import { createSetupHandlers, fileId, MAX_FILES } from './setup';

describe('setup handlers', () => {
  it('keeps one setup per Figma file', async () => {
    const { clientStorage } = createFakeFigma();
    let key = 'A';
    const h = createSetupHandlers(clientStorage, () => ({ key, name: 'File' }));
    expect(await h['setup:get']()).toBeNull();
    await h['setup:set']({ value: { a: 1 } });
    key = 'B';
    expect(await h['setup:get']()).toBeNull();
    await h['setup:set']({ value: { b: 1 } });
    key = 'A';
    expect(await h['setup:get']()).toEqual({ a: 1 });
  });
  it('drops the setup of the file used longest ago', async () => {
    const { clientStorage } = createFakeFigma();
    let key = '';
    const h = createSetupHandlers(clientStorage, () => ({ key, name: 'File' }));
    for (let i = 0; i <= MAX_FILES; i += 1) { key = `K${i}`; await h['setup:set']({ value: i }); }
    key = 'K0';
    expect(await h['setup:get']()).toBeNull();
    key = 'K1';
    expect(await h['setup:get']()).toBe(1);
  });
  it('keeps unsaved values longer than setups without', async () => {
    const { clientStorage } = createFakeFigma();
    let key = 'work';
    const h = createSetupHandlers(clientStorage, () => ({ key, name: 'File' }));
    await h['setup:set']({ value: 'edits', unsaved: true });
    for (let i = 0; i <= MAX_FILES; i += 1) { key = `K${i}`; await h['setup:set']({ value: i }); }
    key = 'work';
    expect(await h['setup:get']()).toBe('edits');
    key = 'K0';
    expect(await h['setup:get']()).toBeNull();
  });
  it('goes by the name when Figma gives no key', () => {
    expect(fileId({ name: 'Büro ✦' })).toMatch(/^name-[a-z0-9]+$/);
    expect(fileId({ name: 'A' })).not.toBe(fileId({ name: 'B' }));
    expect(fileId({ key: 'x/1', name: 'A' })).toBe('x1');
  });
});
