import { afterEach, describe, expect, it, vi } from 'vitest';
import { PROBE_COLLECTION_NAME, PROBE_EXTENSION_NAME, STORAGE_PROBE_KEY, probeExtend, runDiagnostics } from './diagnostics';
import { installFakeFigma } from '../testing/fakeFigma';

afterEach(() => {
  vi.unstubAllGlobals();
});

const byId = (rows: Awaited<ReturnType<typeof runDiagnostics>>, id: string) => rows.find((r) => r.id === id);

describe('runDiagnostics', () => {
  it('passes everything in a healthy Enterprise file and cleans up', async () => {
    const fake = installFakeFigma({ fileKey: 'FiLeKeY123' });
    const rows = await runDiagnostics({ includeExtendProbe: true });
    expect(rows.map((r) => r.id)).toEqual(['main-fetch', 'client-storage', 'file-key', 'editor-type', 'extend-probe']);
    expect(rows.every((r) => r.status === 'pass')).toBe(true);
    expect(byId(rows, 'file-key')?.detail).toContain('FiLeKeY123');
    expect(fake.variables.createVariableCollection).toHaveBeenCalledWith(PROBE_COLLECTION_NAME);
    expect(fake.variables.collections).toHaveLength(0);
    expect(fake.clientStorage.data.has(STORAGE_PROBE_KEY)).toBe(false);
    expect(fake.clientStorage.setAsync.mock.calls[0]?.[1]).toHaveLength(256 * 1024);
  });

  it('skips the probe unless requested and warns on missing fileKey / other editors / no fetch', async () => {
    const fake = installFakeFigma({ editorType: 'figjam' });
    vi.stubGlobal('fetch', undefined);
    const rows = await runDiagnostics({ includeExtendProbe: false });
    expect(byId(rows, 'extend-probe')?.status).toBe('skip');
    expect(byId(rows, 'file-key')?.status).toBe('warn');
    expect(byId(rows, 'editor-type')?.status).toBe('warn');
    expect(byId(rows, 'editor-type')?.detail).toContain('figjam');
    expect(byId(rows, 'main-fetch')?.status).toBe('warn');
    expect(fake.variables.createVariableCollection).not.toHaveBeenCalled();
  });

  it('reports storage failures and mismatches without throwing', async () => {
    const fake = installFakeFigma({});
    fake.clientStorage.setAsync.mockRejectedValueOnce(new Error('Quota exceeded'));
    fake.clientStorage.deleteAsync.mockRejectedValueOnce(new Error('delete failed'));
    let rows = await runDiagnostics({ includeExtendProbe: false });
    expect(byId(rows, 'client-storage')).toMatchObject({ status: 'fail', detail: 'Quota exceeded' });
    fake.clientStorage.getAsync.mockResolvedValueOnce('truncated');
    rows = await runDiagnostics({ includeExtendProbe: false });
    expect(byId(rows, 'client-storage')?.status).toBe('fail');
    expect(fake.clientStorage.deleteAsync).toHaveBeenCalledTimes(2);
  });

  it('treats a missing options object as no probe', async () => {
    installFakeFigma({});
    const rows = await runDiagnostics(undefined as unknown as { includeExtendProbe: boolean });
    expect(byId(rows, 'extend-probe')?.status).toBe('skip');
  });
});

describe('probeExtend', () => {
  it('fails with the enterprise message and still removes the parent', async () => {
    const fake = installFakeFigma({
      extendError: new Error('in extend: Cannot create extended collections outside of enterprise plan.'),
    });
    const row = await probeExtend();
    expect(row).toMatchObject({ status: 'fail', detail: 'Extended collections need a Figma Enterprise plan.' });
    expect(fake.variables.collections).toHaveLength(0);
  });

  it('removes extension before parent, each independently', async () => {
    const fake = installFakeFigma({});
    const order: string[] = [];
    fake.variables.createVariableCollection.mockImplementationOnce((name: string) => ({
      name,
      extend: (extName: string) => ({ name: extName, remove: () => { order.push(extName); throw new Error('ext remove failed'); } }),
      remove: () => { order.push(name); },
    }));
    const row = await probeExtend();
    expect(row.status).toBe('pass');
    expect(order).toEqual([PROBE_EXTENSION_NAME, PROBE_COLLECTION_NAME]);
  });

  it('fails cleanly when the collection cannot even be created', async () => {
    const fake = installFakeFigma({});
    fake.variables.createVariableCollection.mockImplementationOnce(() => { throw new Error('read-only file'); });
    const row = await probeExtend();
    expect(row).toMatchObject({ status: 'fail', detail: 'Could not create the extension: read-only file' });
  });

  it('survives remove() throwing on the parent', async () => {
    const fake = installFakeFigma({ removeError: new Error('locked') });
    const row = await probeExtend();
    expect(row.status).toBe('pass');
    expect(fake.variables.collections.length).toBeGreaterThan(0);
  });
});
