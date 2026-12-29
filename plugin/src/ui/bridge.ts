// UI-side request/response bridge to the Figma main thread.
import type { InitInfo, MainMessage, RequestMap, RequestType } from '../shared/messages';

type Pending = { resolve: (value: unknown) => void; reject: (error: Error) => void; timer: ReturnType<typeof setTimeout> };

const DEFAULT_TIMEOUT_MS = 30_000;

/** Figma did not answer in time; it can still be working on it. */
export class BridgeTimeout extends Error {}

export interface Bridge {
  request<K extends RequestType>(type: K, payload: RequestMap[K]['req'], timeoutMs?: number): Promise<RequestMap[K]['res']>;
  onInit(listener: (info: InitInfo) => void): () => void;
  dispose(): void;
}

export interface BridgeEnv {
  /** Sends a message to the main thread (parent.postMessage in the plugin iframe). */
  post(message: unknown): void;
  /** Subscribes to messages from the main thread; returns an unsubscribe function. */
  subscribe(listener: (message: unknown) => void): () => void;
}

export function createBridge(env: BridgeEnv): Bridge {
  const pending = new Map<string, Pending>();
  const initListeners = new Set<(info: InitInfo) => void>();
  let lastInit: InitInfo | undefined;
  let counter = 0;

  const unsubscribe = env.subscribe((raw) => {
    const msg = raw as MainMessage | undefined;
    if (!msg || typeof msg !== 'object' || !('type' in msg)) return;
    if (msg.type === 'init') {
      lastInit = msg.data;
      initListeners.forEach((l) => l(msg.data));
      return;
    }
    if (msg.type !== 'response') return;
    const entry = pending.get(msg.id);
    if (!entry) return;
    pending.delete(msg.id);
    clearTimeout(entry.timer);
    if (msg.ok) entry.resolve(msg.data);
    else entry.reject(new Error(msg.error));
  });

  return {
    request(type, payload, timeoutMs = DEFAULT_TIMEOUT_MS) {
      counter += 1;
      const id = `r${counter}`;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(new BridgeTimeout(`Request "${type}" timed out after ${timeoutMs} ms`));
        }, timeoutMs);
        pending.set(id, { resolve: resolve as (v: unknown) => void, reject, timer });
        env.post({ type, id, payload });
      });
    },
    onInit(listener) {
      initListeners.add(listener);
      if (lastInit) listener(lastInit);
      return () => initListeners.delete(listener);
    },
    dispose() {
      unsubscribe();
      pending.forEach((p) => {
        clearTimeout(p.timer);
        p.reject(new Error('Bridge disposed'));
      });
      pending.clear();
      initListeners.clear();
    },
  };
}

/** Figma is around the plugin. Previews run other people's code in frames inside it, which must not be able to answer for Figma. */
function isFromFigma(source: MessageEventSource | null): boolean {
  // Only an event made in this window has no source.
  if (source === null) return true;
  const around = (w: Window): Window[] => (w.parent === w ? [w] : [w, ...around(w.parent)]);
  return around(window.parent).some((w) => w === source);
}

/** Bridge bound to the real plugin iframe environment. */
export function createPluginBridge(): Bridge {
  return createBridge({
    post: (message) => parent.postMessage({ pluginMessage: message }, '*'),
    subscribe: (listener) => {
      const handler = (event: MessageEvent) => {
        if (!isFromFigma(event.source)) return;
        const data = (event.data as { pluginMessage?: unknown } | null)?.pluginMessage;
        if (data !== undefined) listener(data);
      };
      window.addEventListener('message', handler);
      return () => window.removeEventListener('message', handler);
    },
  });
}
