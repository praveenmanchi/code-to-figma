import { describe, expect, it, vi } from 'vitest';
import { browserName, checkDecompression, checkFigmaApi, checkFolderDrop, checkFolderInput, checkWasm, checkWorker } from './envChecks';

const res = (status: number) => ({ ok: status >= 200 && status < 300, status }) as Response;

describe('envChecks', () => {
  it('names browsers', () => {
    expect(browserName('Mozilla/5.0 Figma/124.0')).toBe('Figma desktop');
    expect(browserName('Chrome/120 Safari/537 Edg/120')).toBe('Edge');
    expect(browserName('Gecko Firefox/121')).toBe('Firefox');
    expect(browserName('Chrome/120 Safari/537')).toBe('Chrome');
    expect(browserName('Version/17 Safari/605')).toBe('Safari');
    expect(browserName('curl')).toBe('Unknown browser');
  });
  it('detects folder input support', () => {
    expect(['pass', 'warn']).toContain(checkFolderInput().status);
    expect(['pass', 'warn']).toContain(checkFolderDrop().status);
    expect(['pass', 'warn']).toContain(checkDecompression().status);
  });
  it('compiles an empty wasm module', async () => {
    expect((await checkWasm()).status).toBe('pass');
  });
  it('reports missing workers as a warning', async () => {
    expect((await checkWorker(10)).status).toBe('warn');
  });
  it('treats 401 without token as reachable', async () => {
    const f = vi.fn(async () => res(401));
    expect((await checkFigmaApi('', f as unknown as typeof fetch)).status).toBe('pass');
    expect(f).toHaveBeenCalledWith('https://api.figma.com/v1/me', { headers: {} });
  });
  it('fails a rejected token, passes an accepted one, warns on odd status', async () => {
    expect((await checkFigmaApi('t', (async () => res(403)) as unknown as typeof fetch)).status).toBe('fail');
    expect((await checkFigmaApi('t', (async () => res(200)) as unknown as typeof fetch)).status).toBe('pass');
    expect((await checkFigmaApi('t', (async () => res(500)) as unknown as typeof fetch)).status).toBe('warn');
  });
  it('fails when the request is blocked', async () => {
    const r = await checkFigmaApi('', (async () => { throw new TypeError('Failed to fetch'); }) as unknown as typeof fetch);
    expect(r).toMatchObject({ status: 'fail' });
    expect(r.detail).toContain('Failed to fetch');
  });
});
