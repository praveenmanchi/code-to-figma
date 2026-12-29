// Runs one job in a frame of its own: no access to the plugin or the token. Its policy blocks requests, and the one in ui.html
// (frame-src) keeps it from going to another address. This is for code the user trusts enough to work on, not for hostile code. The frame is removed afterwards.
import script from 'virtual:c2f-sandbox';
import { SNAPSHOT_PARTS } from '../../core/webrender/types';
import type { SandboxJob, SandboxReply, Snapshot } from '../../core/webrender/types';

const POLICY = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:";
const TIMEOUT_MS = 8000;

/** Inside a script element, "</script" would end it and "<!--" would hide the rest. */
const inScript = (code: string): string => code.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const json = (value: unknown): string => JSON.stringify(value).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

export function frameHtml(job: SandboxJob): string {
  const modules = job.bundle.modules.map((m) => `<script>__c2f.define(${json(m.path)}, function (require, module, exports) {${inScript(m.code)}\n});</script>`);
  // The code was defined above; the job only needs to know how the modules are linked.
  const slim: SandboxJob = { ...job, bundle: { ...job.bundle, modules: job.bundle.modules.map((m) => ({ ...m, code: m.path === job.bundle.entry ? m.code : '' })) } };
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${POLICY}"></head><body><script>${inScript(script)}</script>${modules.join('')}<script>__c2f.start(${json(slim)});</script></body></html>`;
}

const isSize = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n < 10_000;

/** The frame runs code from the folder, so its answer is checked like any outside data. */
export function readReply(data: unknown): SandboxReply | undefined {
  const reply = (data as { c2fSnapshot?: { ok?: unknown; reason?: unknown; snapshot?: Partial<Snapshot> } } | null)?.c2fSnapshot;
  if (!reply || typeof reply !== 'object') return undefined;
  if (reply.ok !== true) return { ok: false, reason: typeof reply.reason === 'string' ? reply.reason : 'It could not be shown.' };
  const { width, height, pad, images, notes } = reply.snapshot ?? {};
  const valid = isSize(width) && isSize(height) && isSize(pad) && SNAPSHOT_PARTS.every((p) => typeof images?.[p] === 'string' && images[p].startsWith('data:image/svg+xml;charset=utf-8,') && !images[p].includes('"'));
  if (!valid || !images) return { ok: false, reason: 'It sent back a picture that could not be read.' };
  return { ok: true, snapshot: { width, height, pad, images, notes: Array.isArray(notes) ? notes.filter((n): n is string => typeof n === 'string') : [] } };
}

export function runInFrame(job: SandboxJob, timeoutMs = TIMEOUT_MS): Promise<SandboxReply> {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.title = 'Component preview';
    // Laid out at a desktop size, but never seen.
    frame.style.cssText = 'position:fixed;left:0;top:0;width:1280px;height:800px;border:0;visibility:hidden;pointer-events:none;z-index:-1';
    const focused = document.activeElement;
    const finish = (reply: SandboxReply): void => {
      const tookFocus = document.activeElement === frame;
      clearTimeout(timer);
      window.removeEventListener('message', onMessage);
      frame.remove();
      if (tookFocus && focused instanceof HTMLElement) focused.focus({ preventScroll: true });
      resolve(reply);
    };
    const onMessage = (event: MessageEvent): void => {
      if (event.source !== frame.contentWindow) return;
      const reply = readReply(event.data);
      if (reply) finish(reply);
    };
    const timer = setTimeout(() => finish({ ok: false, reason: 'It did not finish in time.' }), timeoutMs);
    window.addEventListener('message', onMessage);
    frame.srcdoc = frameHtml(job);
    document.body.appendChild(frame);
  });
}
