// Gives the previews the pictures of the web components of the scanned code folders.
import { createContext, useContext, useMemo, useState, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import type { SnapshotPart } from '../../core/webrender/types';
import type { SourceFile, SourceId } from '../../shared/types';
import type { SpecBox } from '../lib/specRender';
import { useApp } from '../state/AppContext';
import type { CodeRun } from '../workflow/types';
import type { PictureState } from './picture';
import { createRenderer } from './renderer';
import type { Renderer, RenderState } from './renderer';

export interface Pictures {
  readonly renderer: Renderer;
  readonly filesOf: (source: SourceId) => readonly SourceFile[] | undefined;
}

const Ctx = createContext<Pictures | undefined>(undefined);

/** Without `run`, everything is drawn from its values. */
export function PicturesProvider({ run, children }: { run?: Parameters<typeof createRenderer>[0]; children: ReactNode }): JSX.Element {
  const { state } = useApp();
  const [renderer] = useState(() => (run ? createRenderer(run) : undefined));
  const value = useMemo(() => renderer && {
    renderer,
    filesOf: (id: SourceId) => {
      const found = state.sources.find((s) => s.id === id)?.state;
      return found?.status === 'ready' ? found.files : undefined;
    },
  }, [renderer, state.sources]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

const NOTHING = () => () => undefined;
const ZERO = () => 0;

export type PictureOf = (code: { readonly run?: CodeRun }) => RenderState | undefined;

/** Undefined for code that cannot be run here: iOS, Android and folders without React. */
export function usePictures(): PictureOf {
  const pictures = useContext(Ctx);
  // Also sees a picture that was finished between the first render and subscribing.
  useSyncExternalStore(pictures?.renderer.subscribe ?? NOTHING, pictures?.renderer.version ?? ZERO);
  return ({ run }) => {
    const files = run && pictures?.filesOf(run.sourceId);
    return files ? pictures?.renderer.get(files, run.request) : undefined;
  };
}

/** The box with the real size of the component, once it has been run. */
export function realBox(box: SpecBox, picture: PictureState | undefined): SpecBox {
  return picture?.status === 'ready' ? { ...box, width: picture.snapshot.width, height: picture.snapshot.height } : box;
}

/** The same pictures for code that waits for them, such as the report. */
export function usePictureStore(): Pictures | undefined {
  return useContext(Ctx);
}

export type { PictureState, RenderState, SnapshotPart };
