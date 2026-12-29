// Pictures of the real Figma component, exported by Figma one after the other and kept until Figma is read again.
import { createContext, useContext, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import type { FigmaPictureRequest } from '../workflow/types';
import type { RenderResult } from '../../shared/spec';
import { errorText } from '../workflow/loadable';
import { modeTargetKey } from '../workflow/target';
import { bytesToBase64 } from './png';
import { keep, used } from './keep';
import type { Picture, PictureState } from './picture';

export type ExportFigma = (request: FigmaPictureRequest) => Promise<RenderResult>;

export interface FigmaPictures {
  /** The picture so far; asking for it starts it. */
  get(request: FigmaPictureRequest): PictureState;
  subscribe(listener: () => void): () => void;
  version(): number;
  /** The next one who asks for a picture that could not be made tries again. */
  forgetFailed(): void;
}

const EXPORT_SCALE = 2;
/** Pictures are kept as text; as many as fit in this many characters. */
const MAX_CHARS = 60_000_000;
const sizeOf = (s: PictureState): number => (s.status === 'ready' ? s.snapshot.images.all?.length ?? 0 : 0);
const LOADING: PictureState = { status: 'loading' };
const NOTHING = () => () => undefined;
const ZERO = () => 0;

export function pictureOf({ png, width, height, bounds, note }: RenderResult): Picture {
  const size = { width: width / EXPORT_SCALE, height: height / EXPORT_SCALE };
  return { ...size, pad: 0, images: { all: `data:image/png;base64,${bytesToBase64(png)}` }, notes: note ? [note] : [], ...(bounds ? { bounds } : {}) };
}

const keyOf = ({ figma, variant, target }: FigmaPictureRequest): string => JSON.stringify([figma.key, Object.entries(variant).sort(), modeTargetKey(target)]);

export function createFigmaPictures(run: ExportFigma, maxChars = MAX_CHARS): FigmaPictures {
  const known = new Map<string, PictureState>();
  const listeners = new Set<() => void>();
  let version = 0;
  // Figma makes a temporary copy of the component for each picture, so there is only one at a time.
  let last: Promise<void> = Promise.resolve();

  const make = async (key: string, request: FigmaPictureRequest): Promise<void> => {
    const state = await run(request).then(
      (r): PictureState => (r.png.length === 0 || r.width <= 0 || r.height <= 0 ? { status: 'failed', reason: 'Figma sent back an empty picture.' } : { status: 'ready', snapshot: pictureOf(r) }),
      (e: unknown): PictureState => ({ status: 'failed', reason: errorText(e) }),
    );
    keep(known, key, state, sizeOf, maxChars);
    version += 1;
    listeners.forEach((l) => l());
  };
  return {
    get(request) {
      const key = keyOf(request);
      const found = used(known, key);
      if (found) return found;
      known.set(key, LOADING);
      last = last.then(() => make(key, request));
      return LOADING;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    version: () => version,
    forgetFailed() {
      [...known].forEach(([key, s]) => { if (s.status === 'failed') known.delete(key); });
    },
  };
}

const Ctx = createContext<FigmaPictures | undefined>(undefined);

/** Without `pictures`, Figma is drawn from its values. */
export function FigmaPicturesProvider({ pictures, children }: { pictures?: FigmaPictures; children: ReactNode }): JSX.Element {
  return <Ctx.Provider value={pictures}>{children}</Ctx.Provider>;
}

export type FigmaPictureOf = (column: { readonly figmaPicture?: FigmaPictureRequest }) => PictureState | undefined;

/** Undefined when there is nothing to export, e.g. while the values are edited: Figma does not have those yet. */
export function useFigmaPictures(): FigmaPictureOf {
  const pictures = useContext(Ctx);
  useSyncExternalStore(pictures?.subscribe ?? NOTHING, pictures?.version ?? ZERO);
  return ({ figmaPicture }) => (figmaPicture ? pictures?.get(figmaPicture) : undefined);
}
