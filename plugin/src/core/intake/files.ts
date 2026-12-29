// Turns a picked folder (File list) or a zip archive into SourceFile[] for the indexer.

import { unzipSync, type UnzipFileInfo } from 'fflate';
import type { SourceFile } from '../../shared/types';
import { commonRoot, normalisePath, stripRoot } from './paths';

export const IGNORED_DIRS: readonly string[] = [
  'node_modules',
  '.git',
  'build',
  'dist',
  'Pods',
  'DerivedData',
  '.gradle',
  '.idea',
  '.next',
  'coverage',
];

export const DEFAULT_MAX_FILE_BYTES = 512 * 1024;
export const DEFAULT_MAX_FILES = 5000;
/** Budget for all file contents together (decompressed); stops zip bombs and huge folders from hanging the UI thread. */
export const DEFAULT_MAX_TOTAL_BYTES = 64 * 1024 * 1024;

export interface IntakeOptions {
  readonly maxFileBytes?: number;
  readonly maxFiles?: number;
  readonly maxTotalBytes?: number;
}

export interface IntakeResult {
  readonly files: SourceFile[];
  readonly skipped: number;
  readonly rootLabel: string;
  /** Set when the input could not be read at all (e.g. a corrupt zip). */
  readonly error?: string;
}

export interface PickedFile {
  readonly path: string;
  readonly size: number;
  text(): Promise<string>;
}

const IGNORED_SET = new Set(IGNORED_DIRS);
const SOURCE_EXT = /\.(swift|xml|tsx|jsx|ts|js|css|scss|sass)$/i;
const TAILWIND_CONFIG = /^tailwind\.config\.[cm]?[jt]s$/i;
const COLORSET_JSON = /\.colorset\/Contents\.json$/;
const TOKENS_JSON = /(^|[.\-_])tokens?\.json$/i;
const EXCLUDED = /(\.d\.ts|\.min\.js)$/i;

/** True when any directory segment (not the file name) is an ignored build/vendor folder. */
export function isIgnoredPath(path: string): boolean {
  const dirs = path.split('/').slice(0, -1);
  return dirs.some((d) => IGNORED_SET.has(d));
}

/** Whether the file is worth indexing. Size limits are enforced by the caller. */
export function isRelevantFile(path: string): boolean {
  if (path === '' || isIgnoredPath(path)) return false;
  const base = path.split('/').pop() ?? '';
  if (TAILWIND_CONFIG.test(base)) return true;
  if (base.toLowerCase().endsWith('.json')) {
    return COLORSET_JSON.test(path) || TOKENS_JSON.test(base);
  }
  return SOURCE_EXT.test(base) && !EXCLUDED.test(base);
}

function isJunk(path: string): boolean {
  const base = path.split('/').pop() ?? '';
  return path.startsWith('__MACOSX/') || base.startsWith('._') || base === '.DS_Store';
}

function byPath(a: SourceFile, b: SourceFile): number {
  return a.path < b.path ? -1 : a.path > b.path ? 1 : 0;
}

interface Candidate {
  readonly path: string;
  readonly file: PickedFile;
}

function selectCandidates(
  files: ReadonlyArray<PickedFile>,
  maxFileBytes: number,
): { candidates: Candidate[]; skipped: number; root: string | null } {
  const normalised = files.map((file) => ({ file, path: normalisePath(file.path) }));
  const valid = normalised.filter((n): n is Candidate => n.path !== null);
  const root = commonRoot(valid.map((v) => v.path));
  const candidates = valid
    .map((v) => ({ file: v.file, path: stripRoot(v.path, root) }))
    .filter((c) => isRelevantFile(c.path) && c.file.size <= maxFileBytes)
    .sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return { candidates, skipped: files.length - candidates.length, root };
}

async function readCandidate(c: Candidate): Promise<SourceFile | null> {
  try {
    return { path: c.path, content: await c.file.text() };
  } catch {
    return null;
  }
}

/** Candidates (in path order) until their summed size would pass the total budget. */
function withinBudget(candidates: readonly Candidate[], maxTotalBytes: number): Candidate[] {
  const kept: Candidate[] = [];
  let total = 0;
  for (const c of candidates) {
    if (total + c.file.size > maxTotalBytes) continue;
    total += c.file.size;
    kept.push(c);
  }
  return kept;
}

/** Reads files picked via <input webkitdirectory>; paths come from File.webkitRelativePath. */
export async function readFileList(
  files: ReadonlyArray<PickedFile>,
  opts: IntakeOptions = {},
): Promise<IntakeResult> {
  const maxFileBytes = opts.maxFileBytes ?? DEFAULT_MAX_FILE_BYTES;
  const maxFiles = opts.maxFiles ?? DEFAULT_MAX_FILES;
  const { candidates, skipped, root } = selectCandidates(files, maxFileBytes);
  const read = await Promise.all(withinBudget(candidates.slice(0, maxFiles), opts.maxTotalBytes ?? DEFAULT_MAX_TOTAL_BYTES).map(readCandidate));
  const ok = read.filter((f): f is SourceFile => f !== null);
  return { files: ok, skipped: skipped + (candidates.length - ok.length), rootLabel: root ?? 'folder' };
}

/** First pass: list entry names without inflating anything. */
function listZipNames(bytes: Uint8Array): string[] {
  const names: string[] = [];
  unzipSync(bytes, {
    filter: (f: UnzipFileInfo) => {
      names.push(f.name);
      return false;
    },
  });
  return names;
}

interface ZipPlan {
  readonly root: string | null;
  readonly fileCount: number;
}

function planZip(names: readonly string[]): ZipPlan {
  const files = names.filter((n) => !n.endsWith('/') && !isJunk(n));
  const valid = files.map(normalisePath).filter((p): p is string => p !== null);
  return { root: commonRoot(valid), fileCount: files.length };
}

function inflateSelected(bytes: Uint8Array, root: string | null, opts: IntakeOptions): Map<string, Uint8Array> {
  const maxFileBytes = opts.maxFileBytes ?? DEFAULT_MAX_FILE_BYTES;
  const maxFiles = opts.maxFiles ?? DEFAULT_MAX_FILES;
  const maxTotalBytes = opts.maxTotalBytes ?? DEFAULT_MAX_TOTAL_BYTES;
  const accepted = new Map<string, string>();
  // Local accumulator inside this call: fflate's output buffer is sized from originalSize, so this caps real inflation.
  let totalBytes = 0;
  const unzipped = unzipSync(bytes, {
    filter: (f: UnzipFileInfo) => {
      if (f.name.endsWith('/') || isJunk(f.name) || accepted.size >= maxFiles) return false;
      const norm = normalisePath(f.name);
      if (norm === null) return false;
      const path = stripRoot(norm, root);
      const ok = isRelevantFile(path) && f.originalSize <= maxFileBytes && totalBytes + f.originalSize <= maxTotalBytes
        && (f.compression === 0 || f.compression === 8);
      if (!ok) return false;
      totalBytes += f.originalSize;
      accepted.set(f.name, path);
      return true;
    },
  });
  return new Map(Object.entries(unzipped).map(([name, data]) => [accepted.get(name) ?? name, data]));
}

/** Reads a zip archive with fflate, skipping ignored / irrelevant / oversized entries before inflating. */
export function readZip(bytes: Uint8Array, opts: IntakeOptions = {}): IntakeResult {
  try {
    const plan = planZip(listZipNames(bytes));
    const inflated = inflateSelected(bytes, plan.root, opts);
    const decoder = new TextDecoder('utf-8', { fatal: false });
    const files = [...inflated.entries()].map(([path, data]) => ({ path, content: decoder.decode(data) })).sort(byPath);
    return { files, skipped: plan.fileCount - files.length, rootLabel: plan.root ?? 'archive' };
  } catch (err: unknown) {
    const reason = err instanceof Error ? err.message : 'unknown error';
    return { files: [], skipped: 0, rootLabel: 'archive', error: `Could not read zip: ${reason}` };
  }
}
