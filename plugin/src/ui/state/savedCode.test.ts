import { describe, expect, it } from 'vitest';
import { createFakeBridge } from '../testing/fakeBridge';
import { codeKey, packCode, savedReader, unpackCode } from './savedCode';

const code = { rootLabel: 'shop', skipped: 2, files: [{ path: 'a.tsx', content: 'const a = "ü ✦ 😀";\n'.repeat(5000) }, { path: 'b.css', content: '' }] };

describe('saved code', () => {
  it('comes back as it was, much smaller', () => {
    const packed = packCode(code);
    expect(unpackCode(packed)).toEqual(code);
    expect(packed.length).toBeLessThan(code.files[0].content.length / 10);
  });
  it('refuses what it cannot read', () => {
    [undefined, 5, 'no base64 ✦', btoa('damaged')].forEach((v) => expect(unpackCode(v)).toBeUndefined());
  });
  it('is read from storage, or says that the folder has to be chosen again', async () => {
    const bridge = createFakeBridge();
    const read = savedReader(bridge, 'web', 'shop');
    await expect(read()).rejects.toThrow('The plugin has no copy of “shop”. Choose the folder again in Settings.');
    bridge.store.set(codeKey('web'), packCode(code));
    expect((await read()).files).toHaveLength(2);
  });
});
