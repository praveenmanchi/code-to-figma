// "Create report": reads every component it is about, makes the pictures, and puts the report on the Figma canvas.
import { useState } from 'react';
import type { ReportOptions } from '../../../shared/spec';
import { BridgeTimeout } from '../../bridge';
import { usePictureStore } from '../../render/pictures';
import { createFigmaPictures } from '../../render/figmaPictures';
import type { FigmaData } from '../../services/figmaData';
import type { AppState } from '../../state/reducer';
import type { MappingBuilderApi } from '../builderTypes';
import { errorText } from '../loadable';
import { componentMatrix } from '../matrix';
import { pairsFor } from '../selectors';
import { collectionsOf } from '../useCatalog';
import type { VariablesApi } from '../variables/types';
import { framesOf } from './frames';
import type { FrameMaker, Work } from './frames';

export interface ReportRequest {
  /** Undefined = every component. */
  readonly mappingId?: string;
  /** Undefined = the page that is open in Figma. */
  readonly pageName?: string;
}

export type ReportStatus =
  | { readonly status: 'idle' }
  | { readonly status: 'working'; readonly text: string }
  | { readonly status: 'done'; readonly frames: number; readonly pageName?: string; readonly simulated: boolean }
  | { readonly status: 'failed'; readonly title: string; readonly error: string };

export interface ReportApi {
  readonly state: ReportStatus;
  create(request: ReportRequest): Promise<void>;
  /** Forgets the result of the last one. */
  reset(): void;
}

export interface ReportDeps {
  readonly state: AppState;
  readonly figmaData: FigmaData;
  readonly builder: MappingBuilderApi;
  readonly allEdits: VariablesApi['allEdits'];
}

const optionsOf = (pageName: string | undefined): ReportOptions => ({
  renders: true, diffTable: true, recommendations: false, snippets: false, unmatched: false, layout: 'per-component',
  pageName: pageName ?? '', ...(pageName === undefined ? { currentPage: true } : { reusePage: true }),
});

/** Why it stopped, and what is in Figma already: another try would add that part again. */
function failure(error: unknown, placed: number, total: number): string {
  const late = error instanceof BridgeTimeout ? 'Figma did not answer in time, so the last part can still appear. Look at the page before you try again.' : '';
  const left = placed > 0 ? ` ${placed} of ${total} frames were added before that. Delete them, if they are still there, before you try again.` : '';
  const why = late || errorText(error);
  return left ? `${/[.!?]\s*$/.test(why) ? why.trim() : `${why}.`}${left}` : why.trim();
}

const NOT_CREATED = 'The report was not created';

type Tell = (text: string) => void;

/** The frames go to Figma one by one: together, the pictures of many components are too much for one message. */
async function place(frames: readonly FrameMaker[], pageName: string | undefined, figmaData: FigmaData, tell: Tell): Promise<ReportStatus> {
  const generatedAt = new Date().toISOString();
  let options = optionsOf(pageName);
  let simulated = false;
  for (const [i, frame] of frames.entries()) {
    const placedIds = options.placedIds ?? [];
    try {
      tell(`Adding ${frame.name} to Figma${frames.length > 1 ? ` (${i + 1} of ${frames.length})` : ''}…`);
      const placed = await figmaData.placeReport({ frames: [await frame.make()], items: [], unmatched: [], generatedAt, options: { ...options, more: i < frames.length - 1 } });
      simulated = placed.simulated ?? false;
      // The rest goes to the same page, also when another one is opened meanwhile.
      options = { ...options, pageId: placed.pageId, placedIds: [...placedIds, ...placed.frameIds] };
    } catch (e: unknown) {
      const done = simulated ? 0 : placedIds.length;
      const title = done > 0 ? 'The report is not complete' : e instanceof BridgeTimeout ? 'Figma has not answered yet' : NOT_CREATED;
      return { status: 'failed', title, error: failure(e, done, frames.length) };
    }
  }
  return { status: 'done', frames: options.placedIds?.length ?? 0, simulated, ...(pageName ? { pageName } : {}) };
}

export function useReport(deps: ReportDeps): ReportApi {
  const [status, setStatus] = useState<ReportStatus>({ status: 'idle' });
  const code = usePictureStore();
  const create = async ({ mappingId, pageName }: ReportRequest): Promise<void> => {
    const { state, builder, figmaData } = deps;
    const tell: Tell = (text) => setStatus({ status: 'working', text });
    tell('Reading the variables from Figma…');
    try {
      // Read again, because the file can have changed since the components were opened.
      figmaData.invalidate();
      const catalog = await figmaData.catalog();
      const figma = createFigmaPictures((r) => figmaData.render(r.figma, r.variant, r.target));
      // The report also covers components that are not chosen for an update.
      const pairs = pairsFor({ ...state, mappings: state.mappings.map((m) => ({ ...m, selected: true })) }, collectionsOf(catalog, state));
      const matrix = componentMatrix(builder.mappings, builder.sources, builder.figmaComponents);
      const work: Work = { state, inspect: figmaData.inspect, allEdits: deps.allEdits, catalog, pairs, matrix, pictures: { figma, ...(code ? { code } : {}) } };
      const frames = await framesOf(builder.mappings, mappingId, work, tell);
      setStatus(await place(frames, pageName, figmaData, tell));
    } catch (e: unknown) {
      setStatus({ status: 'failed', title: NOT_CREATED, error: errorText(e) });
    }
  };
  return { state: status, create, reset: () => setStatus({ status: 'idle' }) };
}
