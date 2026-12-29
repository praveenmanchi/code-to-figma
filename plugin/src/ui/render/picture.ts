// A picture of a component, from its own code or exported by Figma.
import type { Snapshot, SnapshotPart } from '../../core/webrender/types';
import type { RenderBounds } from '../../shared/spec';

export interface Picture extends Omit<Snapshot, 'images'> {
  /** Figma only exports the whole component, not its parts. */
  readonly images: Partial<Record<SnapshotPart, string>>;
  /** What the image covers when that is not the component itself, e.g. with a shadow. */
  readonly bounds?: RenderBounds;
}

export type PictureState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly snapshot: Picture }
  | { readonly status: 'failed'; readonly reason: string };

/** Waits until a picture is made or has failed. */
export function settled<S extends { readonly status: string }>(get: () => S | undefined, subscribe: (listener: () => void) => () => void): Promise<Exclude<S, { status: 'loading' }> | undefined> {
  return new Promise((resolve) => {
    let stop: () => void = () => undefined;
    const check = (): boolean => {
      const state = get();
      if (state?.status === 'loading') return false;
      stop();
      resolve(state as Exclude<S, { status: 'loading' }> | undefined);
      return true;
    };
    if (!check()) stop = subscribe(check);
  });
}
