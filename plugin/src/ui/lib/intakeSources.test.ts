import { describe, expect, it } from 'vitest';
import { zipSync, strToU8 } from 'fflate';
import { droppedEntries, fromEntries, fromFileInput, fromZipFile } from './intakeSources';

type Entry = FileSystemEntry;
function fileEntry(fullPath: string, content: string): Entry {
  const name = fullPath.split('/').pop() ?? fullPath;
  return { isFile: true, isDirectory: false, name, fullPath, file: (ok: (f: File) => void) => ok(new File([content], name)) } as unknown as Entry;
}
function dirEntry(fullPath: string, children: Entry[]): Entry {
  let served = false;
  return {
    isFile: false, isDirectory: true, name: fullPath.split('/').pop(), fullPath,
    createReader: () => ({ readEntries: (ok: (e: Entry[]) => void) => { ok(served ? [] : children); served = true; } }),
  } as unknown as Entry;
}
const drop = (entries: Array<Entry | null>) => entries.map((e) => ({ webkitGetAsEntry: () => e })) as unknown as DataTransferItemList;

describe('intakeSources', () => {
  it('reads picked files and rejects an empty pick', async () => {
    const f = new File(['struct A: View {}'], 'A.swift');
    Object.defineProperty(f, 'webkitRelativePath', { value: 'repo/Sources/A.swift' });
    const r = await fromFileInput([f]);
    expect(r.rootLabel).toBe('repo');
    expect(r.files.map((x) => x.path)).toEqual(['Sources/A.swift']);
    await expect(fromFileInput([])).rejects.toThrow(/no files/);
  });

  it('walks a dropped folder, skipping ignored directories', async () => {
    const tree = dirEntry('/repo', [
      fileEntry('/repo/Button.swift', 'struct Button: View {}'),
      dirEntry('/repo/node_modules', [fileEntry('/repo/node_modules/x.swift', 'x')]),
      dirEntry('/repo/ui', [fileEntry('/repo/ui/Chip.tsx', 'export function Chip(){return <div/>}')]),
    ]);
    const r = await fromEntries(droppedEntries(drop([tree])));
    expect(r.rootLabel).toBe('repo');
    expect(r.files.map((x) => x.path).sort()).toEqual(['Button.swift', 'ui/Chip.tsx']);
  });

  it('rejects an empty drop and reads a dropped zip', async () => {
    await expect(fromEntries(droppedEntries(drop([null])))).rejects.toThrow(/Nothing to read/);
    const zip = zipSync({ 'acme/Button.swift': strToU8('struct Button: View {}') });
    const zipEntry = { isFile: true, isDirectory: false, name: 'acme.zip', fullPath: '/acme.zip', file: (ok: (f: File) => void) => ok(new File([zip], 'acme.zip')) } as unknown as Entry;
    const r = await fromEntries(droppedEntries(drop([zipEntry])));
    expect(r.files.map((x) => x.path)).toEqual(['Button.swift']);
  });

  it('labels a flat zip by its file name', async () => {
    const zip = zipSync({ 'Button.swift': strToU8('struct Button: View {}'), 'Chip.swift': strToU8('struct Chip: View {}') });
    const r = await fromZipFile(new File([zip], 'my-repo.zip'));
    expect(r.files).toHaveLength(2);
    expect(r.rootLabel).toBe('my-repo');
  });
});
