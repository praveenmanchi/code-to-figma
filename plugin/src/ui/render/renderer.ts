// Pictures of web components, made one after the other and kept while the plugin is open.
import { bundleComponent } from '../../core/webrender/bundle';
import { RenderProblem } from '../../core/webrender/types';
import type { Bundle, RenderRequest, SandboxJob, SandboxReply, Snapshot } from '../../core/webrender/types';
import type { SourceFile } from '../../shared/types';

export type RenderState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly snapshot: Snapshot }
  | { readonly status: 'failed'; readonly reason: string };

export interface Renderer {
  /** The picture so far; asking for it starts it. */
  get(files: readonly SourceFile[], request: RenderRequest): RenderState;
  subscribe(listener: () => void): () => void;
  /** Another number each time a picture is finished. */
  version(): number;
}

type Run = (job: SandboxJob) => Promise<SandboxReply>;

const LOADING: RenderState = { status: 'loading' };
const PARALLEL = 2;
/** Pictures kept per code folder: as many as fit in this many characters, but always enough for one screen. */
const MAX_CHARS = 20_000_000;
const MIN_KEPT = 16;
const reasonOf = (e: unknown): string => (e instanceof RenderProblem ? e.message : 'Its files could not be prepared.');

const sizeOf = (s: RenderState): number => (s.status === 'ready' ? Object.values(s.snapshot.images).reduce((n, i) => n + i.length, 0) : 0);

/** The ones asked for longest ago come first in the map, and go first. */
function trim(known: Map<string, RenderState>, maxChars: number): void {
  let total = [...known.values()].reduce((n, s) => n + sizeOf(s), 0);
  const old = [...known].slice(0, Math.max(0, known.size - MIN_KEPT));
  for (const [key, state] of old) {
    if (total <= maxChars) return;
    if (state.status === 'ready') { known.delete(key); total -= sizeOf(state); }
  }
}

export function createRenderer(run: Run, maxChars = MAX_CHARS): Renderer {
  // A new scan has a new list of files, so its pictures are made again.
  const pictures = new WeakMap<readonly SourceFile[], Map<string, RenderState>>();
  const bundles = new WeakMap<readonly SourceFile[], Map<string, Bundle>>();
  const listeners = new Set<() => void>();
  const queue: (() => Promise<void>)[] = [];
  let running = 0;
  let version = 0;

  const of = <V,>(map: WeakMap<readonly SourceFile[], Map<string, V>>, files: readonly SourceFile[]): Map<string, V> => {
    const known = map.get(files) ?? new Map<string, V>();
    map.set(files, known);
    return known;
  };
  const bundle = (files: readonly SourceFile[], file: string): Bundle => {
    const known = of(bundles, files);
    const made = known.get(file) ?? bundleComponent(files, file);
    known.set(file, made);
    return made;
  };
  const make = async (files: readonly SourceFile[], request: RenderRequest): Promise<RenderState> => {
    try {
      const reply = await run({ bundle: bundle(files, request.file), request });
      return reply.ok ? { status: 'ready', snapshot: reply.snapshot } : { status: 'failed', reason: reply.reason };
    } catch (e: unknown) {
      return { status: 'failed', reason: reasonOf(e) };
    }
  };
  const next = (): void => {
    const job = running < PARALLEL ? queue.shift() : undefined;
    if (!job) return;
    running += 1;
    void job().finally(() => {
      running -= 1;
      next();
    });
    next();
  };

  return {
    get(files, request) {
      const known = of(pictures, files);
      const key = JSON.stringify([request.file, request.name, Object.entries(request.props).sort(), request.state, request.label]);
      const found = known.get(key);
      if (found) {
        // Asked for just now, so it is dropped last.
        known.delete(key);
        known.set(key, found);
        return found;
      }
      known.set(key, LOADING);
      queue.push(async () => {
        known.set(key, await make(files, request));
        trim(known, maxChars);
        version += 1;
        listeners.forEach((l) => l());
      });
      // Not during a React render.
      queueMicrotask(next);
      return LOADING;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    version: () => version,
  };
}
