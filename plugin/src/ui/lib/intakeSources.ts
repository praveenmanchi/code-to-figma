// Turns browser inputs (folder picker, folder drop, zip) into SourceFile lists.
// Works in every browser Figma supports: webkitdirectory + webkitGetAsEntry are Baseline 2025.
import { isIgnoredPath, readFileList, readZip } from '../../core/intake/files';
import type { SourceFile } from '../../shared/types';

export interface IntakeResult {
  files: SourceFile[];
  skipped: number;
  rootLabel: string;
}

interface ListedFile {
  path: string;
  size: number;
  text(): Promise<string>;
}

/** Files from <input type="file" webkitdirectory>. Safari can return an empty list for some folders. */
export async function fromFileInput(list: FileList | readonly File[]): Promise<IntakeResult> {
  const files = Array.from(list as ArrayLike<File>);
  if (files.length === 0) throw new Error('The browser returned no files for that folder. Try dropping the folder, or a .zip of it.');
  const listed: ListedFile[] = files.map((f) => ({
    path: f.webkitRelativePath || f.name,
    size: f.size,
    text: () => f.text(),
  }));
  return readFileList(listed);
}

function readEntries(reader: FileSystemDirectoryReader): Promise<FileSystemEntry[]> {
  return new Promise((resolve, reject) => reader.readEntries(resolve, reject));
}

function entryFile(entry: FileSystemFileEntry): Promise<File> {
  return new Promise((resolve, reject) => entry.file(resolve, reject));
}

async function walk(entry: FileSystemEntry, out: ListedFile[], limit: number): Promise<void> {
  if (out.length >= limit) return;
  if (entry.isDirectory && isIgnoredPath(`${entry.fullPath}/x`)) return;
  if (entry.isFile) {
    const file = await entryFile(entry as FileSystemFileEntry);
    out.push({ path: entry.fullPath.replace(/^\//, ''), size: file.size, text: () => file.text() });
    return;
  }
  if (!entry.isDirectory) return;
  const reader = (entry as FileSystemDirectoryEntry).createReader();
  // readEntries returns results in batches; keep reading until an empty batch.
  for (let batch = await readEntries(reader); batch.length > 0; batch = await readEntries(reader)) {
    for (const child of batch) await walk(child, out, limit);
  }
}

/** Folders and files of a drop. Call it in the drop event: the browser empties the list right after. */
export function droppedEntries(items: DataTransferItemList): FileSystemEntry[] {
  return Array.from(items)
    .map((i) => (typeof i.webkitGetAsEntry === 'function' ? i.webkitGetAsEntry() : null))
    .filter((e): e is FileSystemEntry => e !== null);
}

export async function fromEntries(entries: readonly FileSystemEntry[], limit = 20000): Promise<IntakeResult> {
  if (entries.length === 0) throw new Error('Nothing to read in that drop. Drop a folder or a .zip file.');
  const zip = entries.length === 1 && entries[0].isFile && /\.zip$/i.test(entries[0].name);
  if (zip) return fromZipFile(await entryFile(entries[0] as FileSystemFileEntry));
  const listed: ListedFile[] = [];
  for (const e of entries) await walk(e, listed, limit);
  return readFileList(listed);
}

export async function fromZipFile(file: File): Promise<IntakeResult> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const result = readZip(bytes);
  return { ...result, rootLabel: result.rootLabel === 'archive' ? file.name.replace(/\.zip$/i, '') : result.rootLabel };
}
