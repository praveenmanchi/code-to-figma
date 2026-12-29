// Main-thread capability checks shown on the diagnostics screen. Never throws: every failure becomes a result row.
import type { DiagnosticResult } from '../../shared/types';
import { errorMessage } from '../router';
import { friendlyExtendError } from './library';

export const PROBE_COLLECTION_NAME = '__c2f_probe__';
export const PROBE_EXTENSION_NAME = '__c2f_probe_ext__';
export const STORAGE_PROBE_KEY = 'c2f.__diagnostics_probe__';
export const STORAGE_PROBE_BYTES = 256 * 1024;

type Status = DiagnosticResult['status'];

const result = (id: string, label: string, status: Status, detail: string): DiagnosticResult => ({ id, label, status, detail });

function checkFetch(): DiagnosticResult {
  const available = typeof fetch === 'function';
  return result(
    'main-fetch',
    'Network from main thread',
    available ? 'pass' : 'warn',
    available ? 'fetch() is available.' : 'fetch() is not available; REST calls will run from the UI instead.',
  );
}

async function checkClientStorage(): Promise<DiagnosticResult> {
  const label = 'Client storage (256 KB round-trip)';
  const payload = 'x'.repeat(STORAGE_PROBE_BYTES);
  try {
    await figma.clientStorage.setAsync(STORAGE_PROBE_KEY, payload);
    const back = await figma.clientStorage.getAsync(STORAGE_PROBE_KEY);
    const ok = back === payload;
    return result('client-storage', label, ok ? 'pass' : 'fail', ok ? 'Stored and read back 256 KB.' : 'Value read back did not match.');
  } catch (error: unknown) {
    return result('client-storage', label, 'fail', errorMessage(error));
  } finally {
    await figma.clientStorage.deleteAsync(STORAGE_PROBE_KEY).catch(() => undefined);
  }
}

function checkFileKey(): DiagnosticResult {
  const key = figma.fileKey;
  return key
    ? result('file-key', 'File key', 'pass', `figma.fileKey = ${key}`)
    : result('file-key', 'File key', 'warn', 'figma.fileKey is unavailable. Paste the file URL to link REST data.');
}

function checkEditorType(): DiagnosticResult {
  const type = String(figma.editorType);
  return type === 'figma'
    ? result('editor-type', 'Editor', 'pass', 'Running in Figma Design.')
    : result('editor-type', 'Editor', 'warn', `Running in "${type}". Library features need Figma Design.`);
}

function safeRemove(collection: { remove(): void } | undefined): void {
  if (!collection) return;
  try {
    collection.remove();
  } catch {
    // Best-effort cleanup: the probe must never fail the diagnostics run.
  }
}

/** Creates a throwaway collection and tries to extend it. Always removes both, extension first. */
export async function probeExtend(): Promise<DiagnosticResult> {
  const label = 'Extended collections (plan check)';
  let parent: VariableCollection | undefined;
  let extension: ExtendedVariableCollection | undefined;
  try {
    parent = figma.variables.createVariableCollection(PROBE_COLLECTION_NAME);
    extension = parent.extend(PROBE_EXTENSION_NAME);
    return result('extend-probe', label, 'pass', 'This file can create extended collections.');
  } catch (error: unknown) {
    return result('extend-probe', label, 'fail', friendlyExtendError(error));
  } finally {
    safeRemove(extension);
    safeRemove(parent);
    // Keep the probe's create/remove in its own undo step, apart from the next Apply.
    figma.commitUndo();
  }
}

export async function runDiagnostics(opts: { includeExtendProbe: boolean }): Promise<DiagnosticResult[]> {
  const probe = opts?.includeExtendProbe === true
    ? await probeExtend()
    : result('extend-probe', 'Extended collections (plan check)', 'skip', 'Not run. Enable the plan probe to check.');
  return [checkFetch(), await checkClientStorage(), checkFileKey(), checkEditorType(), probe];
}
