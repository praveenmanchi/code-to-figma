// The frames of the detailed report: everything is compared first, the pictures of a component are made when its frame is.
import type { ComponentPair, ReportFrame, VariableCatalog } from '../../../shared/spec';
import type { FigmaData } from '../../services/figmaData';
import type { AppState } from '../../state/reducer';
import type { MappingView } from '../builderTypes';
import { errorText } from '../loadable';
import type { ComponentMatrix } from '../matrix';
import { codeComponent, pairsFor } from '../selectors';
import { modeTargetOf } from '../target';
import { attachEdits } from '../variables/attach';
import { inventoryOf } from '../variables/inventory';
import { inFolderOrder } from '../variables/order';
import { editsKeyOf } from '../variables/pending';
import type { ViewInput } from '../variables/rows';
import type { VariablesApi } from '../variables/types';
import { componentFrame, overviewFrame, viewsOf } from './content';
import type { NotCompared } from './content';
import { galleriesOf } from './pictures';
import type { PictureSources } from './pictures';

export interface Work {
  readonly state: AppState;
  /** Reads the component as it is now. */
  readonly inspect: FigmaData['inspect'];
  readonly allEdits: VariablesApi['allEdits'];
  readonly catalog: VariableCatalog;
  readonly pairs: ReturnType<typeof pairsFor>;
  readonly matrix: ComponentMatrix;
  readonly pictures: PictureSources;
}

export interface FrameMaker {
  readonly name: string;
  make(): Promise<ReportFrame>;
}

async function inputOf(view: MappingView, { state, inspect, catalog, pairs }: Work): Promise<Omit<ViewInput, 'edits'> | string> {
  const { id, name, figma } = view.mapping;
  const own = pairs.filter((p: ComponentPair) => p.mappingId === id);
  if (own.length === 0) return figma ? view.issues.map((i) => i.message).join(' ') || 'No code file is chosen.' : 'It has no Figma component.';
  const columns = await Promise.all(own.map(async (pair) => {
    const component = codeComponent(state, pair);
    return { pair, spec: await inspect(pair.figma, modeTargetOf(pair.target)), ...(component ? { component } : {}) };
  }));
  return { name, columns, catalog };
}

async function makerOf(view: MappingView, work: Work): Promise<FrameMaker | NotCompared> {
  const { id, name, figma } = view.mapping;
  try {
    const input = await inputOf(view, work);
    if (typeof input === 'string') return { name, reason: input };
    const views = viewsOf(input);
    const inventory = inventoryOf(input);
    const stored = work.allEdits[editsKeyOf(work.state, id, figma?.key)] ?? {};
    const edits = inFolderOrder(Object.values(attachEdits({ ...input, edits: stored }).edits), input.columns.map((c) => c.pair.target));
    return { name, make: async () => componentFrame({ mappingId: id, name, views, inventory, edits, galleries: await galleriesOf(views, work.pictures) }, work.matrix) };
  } catch (e: unknown) {
    return { name, reason: errorText(e) };
  }
}

const isMaker = (r: FrameMaker | NotCompared): r is FrameMaker => 'make' in r;

/** Without `mappingId` for every component, with the overview first. */
export async function framesOf(all: readonly MappingView[], mappingId: string | undefined, work: Work, tell: (text: string) => void): Promise<FrameMaker[]> {
  const views = all.filter((m) => mappingId === undefined || m.mapping.id === mappingId);
  const results: (FrameMaker | NotCompared)[] = [];
  for (const [i, view] of views.entries()) {
    tell(`Comparing ${view.mapping.name}${views.length > 1 ? ` (${i + 1} of ${views.length})` : ''}…`);
    results.push(await makerOf(view, work));
  }
  const left = results.filter((r): r is NotCompared => !isMaker(r));
  if (mappingId !== undefined && left.length > 0) throw new Error(left[0].reason);
  const overview: FrameMaker = { name: 'the overview', make: async () => overviewFrame(work.matrix, left) };
  return [...(mappingId === undefined ? [overview] : []), ...results.filter(isMaker)];
}
