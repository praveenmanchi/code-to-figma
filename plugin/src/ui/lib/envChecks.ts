// Checks that must run inside the real plugin iframe (null origin, Figma CSP) on each browser.
import type { DiagnosticResult } from '../../shared/types';

/** Smallest valid WebAssembly module: magic + version. Compiling it tests the iframe CSP for WASM. */
const EMPTY_WASM = new Uint8Array([0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00]);

const pass = (id: string, label: string, detail: string): DiagnosticResult => ({ id, label, status: 'pass', detail });
const fail = (id: string, label: string, detail: string): DiagnosticResult => ({ id, label, status: 'fail', detail });
const warn = (id: string, label: string, detail: string): DiagnosticResult => ({ id, label, status: 'warn', detail });
const msg = (e: unknown): string => (e instanceof Error ? e.message : String(e));

export function browserName(ua: string): string {
  if (/Figma\//.test(ua)) return 'Figma desktop';
  if (/Edg\//.test(ua)) return 'Edge';
  if (/Firefox\//.test(ua)) return 'Firefox';
  if (/Chrome\//.test(ua)) return 'Chrome';
  if (/Safari\//.test(ua)) return 'Safari';
  return 'Unknown browser';
}

export function checkFolderInput(doc: Document = document): DiagnosticResult {
  const ok = 'webkitdirectory' in doc.createElement('input');
  return ok ? pass('folder', 'Folder picker', 'webkitdirectory is supported') : warn('folder', 'Folder picker', 'Not supported — use folder drop, .zip or component-index.json');
}

export function checkFolderDrop(): DiagnosticResult {
  const ok = typeof DataTransferItem !== 'undefined' && 'webkitGetAsEntry' in DataTransferItem.prototype;
  return ok ? pass('drop', 'Folder drag & drop', 'webkitGetAsEntry is supported') : warn('drop', 'Folder drag & drop', 'Not supported — use the picker or a .zip');
}

export async function checkWasm(): Promise<DiagnosticResult> {
  if (typeof WebAssembly === 'undefined') return warn('wasm', 'WebAssembly', 'Unavailable — Swift parsing falls back to the built-in lexer');
  try {
    await WebAssembly.compile(EMPTY_WASM);
    return pass('wasm', 'WebAssembly', 'Compiles in the plugin iframe (tree-sitter possible)');
  } catch (e: unknown) {
    return warn('wasm', 'WebAssembly', `Blocked (${msg(e)}) — Swift parsing falls back to the built-in lexer`);
  }
}

export function checkWorker(timeoutMs = 3000): Promise<DiagnosticResult> {
  return new Promise((resolve) => {
    let url = '';
    try {
      url = URL.createObjectURL(new Blob(['self.onmessage=e=>self.postMessage(e.data*2)'], { type: 'text/javascript' }));
      const worker = new Worker(url);
      const done = (r: DiagnosticResult) => {
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve(r);
      };
      const timer = setTimeout(() => done(warn('worker', 'Background worker', 'No reply — parsing runs on the UI thread')), timeoutMs);
      worker.onmessage = (e) => {
        clearTimeout(timer);
        done(e.data === 42 ? pass('worker', 'Background worker', 'Blob workers run') : warn('worker', 'Background worker', 'Unexpected reply'));
      };
      worker.onerror = () => {
        clearTimeout(timer);
        done(warn('worker', 'Background worker', 'Blocked — parsing runs on the UI thread'));
      };
      worker.postMessage(21);
    } catch (e: unknown) {
      if (url) URL.revokeObjectURL(url);
      resolve(warn('worker', 'Background worker', `Blocked (${msg(e)}) — parsing runs on the UI thread`));
    }
  });
}

export function checkDecompression(): DiagnosticResult {
  return typeof DecompressionStream === 'function'
    ? pass('gzip', 'DecompressionStream', 'Native gzip available for bundled grammars')
    : warn('gzip', 'DecompressionStream', 'Missing — bundled data uses the JS fallback');
}

/** Without a token, a 401 still proves CORS and networkAccess allow api.figma.com. */
export async function checkFigmaApi(token: string, fetcher: typeof fetch = fetch): Promise<DiagnosticResult> {
  const label = 'Figma REST API';
  try {
    const headers: Record<string, string> = token ? { 'X-Figma-Token': token } : {};
    const res = await fetcher('https://api.figma.com/v1/me', { headers });
    if (res.ok) return pass('rest', label, 'Reachable, token accepted');
    if (res.status === 401 || res.status === 403) {
      return token ? fail('rest', label, `Reachable, but the token was rejected (${res.status})`) : pass('rest', label, 'Reachable (no token to test)');
    }
    return warn('rest', label, `Reachable, unexpected status ${res.status}`);
  } catch (e: unknown) {
    return fail('rest', label, `Blocked: ${msg(e)} (check manifest networkAccess)`);
  }
}

export async function runUiChecks(token: string): Promise<DiagnosticResult[]> {
  const [wasm, worker, rest] = await Promise.all([checkWasm(), checkWorker(), checkFigmaApi(token)]);
  return [checkFolderInput(), checkFolderDrop(), wasm, worker, checkDecompression(), rest];
}
