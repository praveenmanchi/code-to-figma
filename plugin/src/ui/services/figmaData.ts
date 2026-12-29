// Figma data for screens 3–6, behind one interface for both connection modes:
// library mode asks the main thread (Plugin API); REST mode calls the Figma REST API with the user's token.
import { toRestBody } from '../../core/changeset/rest';
import { catalogFromRest } from '../../core/figma/catalogFromRest';
import { createRestClient } from '../../core/figma/rest';
import type { FigmaRestClient } from '../../core/figma/rest';
import { boundsOf, boxOf } from '../../core/figma/bounds';
import type { RestNodeJson } from '../../core/figma/restTypes';
import { restNodeToSnapshot } from '../../core/figma/restNodes';
import { REST_RENDER_NOTE, snapshotToSpec } from '../../core/figma/snapshotToSpec';
import { pickVariantSelection } from '../../core/figma/variantPick';
import type { ComponentSnapshot, VariantSnapshot } from '../../core/figma/snapshot';
import type { ModeTarget, RequestMap } from '../../shared/messages';
import type { ApplyResult, ChangeSet, FigmaComponentSpec, RenderResult, ReportPayload, VariableCatalog, VariantSelection } from '../../shared/spec';
import type { ConnectionMode, FigmaComponentSummary, LibraryFile } from '../../shared/types';
import type { Bridge } from '../bridge';

const NO_VARIABLES_FILE = 'Choose the file that holds your variables on screen 2.';
const LONG_TIMEOUT_MS = 120_000;
/** Pictures of several variants take Figma a while to place. */
const REPORT_TIMEOUT_MS = 300_000;
const REST_SCALE = 2;
/** Figma takes no larger images back for the report. */
const MAX_SIDE = 4096;
const OTHER_MODE = 'Without the open file, Figma only exports the first mode.';

export type PlacedReport = RequestMap['report:place']['res'];

export interface FigmaData {
  catalog(): Promise<VariableCatalog>;
  inspect(c: FigmaComponentSummary, target: ModeTarget): Promise<FigmaComponentSpec>;
  render(c: FigmaComponentSummary, variant: VariantSelection | undefined, target: ModeTarget): Promise<RenderResult>;
  /** variableId → names of components that bind it. Always {} over REST. */
  usage(ids: readonly string[]): Promise<Record<string, string[]>>;
  apply(cs: ChangeSet, catalog: VariableCatalog): Promise<ApplyResult>;
  placeReport(payload: ReportPayload): Promise<PlacedReport>;
  /** Drops cached data (REST catalog) so the next catalog() reads the file again. Call after an apply. */
  invalidate(): void;
}

export interface FigmaDataOptions {
  readonly mode: ConnectionMode;
  readonly bridge: Bridge;
  readonly rest?: FigmaRestClient;
  readonly token?: string;
  readonly libraries: readonly LibraryFile[];
  readonly variablesFileKey?: string;
}

/** Always goes to the open file, wherever the components were read from. */
const placeReport = (bridge: Bridge, payload: ReportPayload): Promise<PlacedReport> => bridge.request('report:place', payload, REPORT_TIMEOUT_MS);

function libraryData(bridge: Bridge): FigmaData {
  return {
    catalog: () => bridge.request('variables:catalog', {}, LONG_TIMEOUT_MS),
    inspect: (c, target) => bridge.request('figma:inspect', { nodeId: c.nodeId, target }, LONG_TIMEOUT_MS),
    render: (c, variant, target) => bridge.request('figma:render', { nodeId: c.nodeId, ...(variant ? { variant } : {}), target }, LONG_TIMEOUT_MS),
    usage: async (ids) => (ids.length === 0 ? {} : bridge.request('variables:usage', { variableIds: ids }, LONG_TIMEOUT_MS)),
    apply: (cs) => bridge.request('changeset:apply', { changeSet: cs }, LONG_TIMEOUT_MS),
    placeReport: (payload) => placeReport(bridge, payload),
    // The main thread drops its own catalog cache on apply / create-extension; nothing is cached here.
    invalidate: () => undefined,
  };
}

/** The set's default variant: the one carrying every prop's defaultValue (REST componentPropertyDefinitions), else the first. */
function defaultSnapshotVariant(snapshot: ComponentSnapshot): VariantSnapshot | undefined {
  const defaults = snapshot.variantProps.filter((p) => p.defaultValue !== undefined);
  const match = defaults.length === 0 ? undefined : snapshot.variants.find((v) => defaults.every((p) => v.selection[p.name] === p.defaultValue));
  return match ?? snapshot.variants[0];
}

/** Variant matching the wanted selection (shared picker, see core/figma/variantPick); falls back to the set's default variant. */
export function pickSnapshotVariant(snapshot: ComponentSnapshot, wanted: VariantSelection | undefined): VariantSnapshot | undefined {
  return pickVariantSelection(snapshot.variants, (v) => v.selection, wanted) ?? defaultSnapshotVariant(snapshot);
}

async function restDocument(rest: FigmaRestClient, c: FigmaComponentSummary): Promise<RestNodeJson> {
  const resp = await rest.nodes(c.fileKey, [c.nodeId]);
  const entry = resp.nodes[c.nodeId];
  if (!entry) throw new Error(`${c.name} was not found in its Figma file. Refresh the library on screen 2.`);
  return entry.document;
}

const restSnapshot = async (rest: FigmaRestClient, c: FigmaComponentSummary): Promise<ComponentSnapshot> => restNodeToSnapshot(await restDocument(rest, c), c);

type JsonNode = Readonly<Record<string, unknown>>;

function nodeWithId(node: JsonNode, id: string): JsonNode | undefined {
  if (node.id === id) return node;
  const children = Array.isArray(node.children) ? (node.children as readonly JsonNode[]) : [];
  return children.reduce<JsonNode | undefined>((found, child) => found ?? nodeWithId(child, id), undefined);
}

/** Over REST, Figma draws a component in the first mode of each collection only: a picture of it must not pass for another mode. */
function assertDefaultMode({ collectionId, modeId, extensionCollectionId }: ModeTarget, { collections }: VariableCatalog): void {
  if (collectionId === '') return;
  const first = collections.find((c) => c.id === collectionId)?.modes[0]?.id;
  if (first !== modeId || extensionCollectionId !== undefined) throw new Error(OTHER_MODE);
}

async function restRender(rest: FigmaRestClient, c: FigmaComponentSummary, variant: VariantSelection | undefined): Promise<RenderResult> {
  const doc = await restDocument(rest, c);
  const id = pickSnapshotVariant(restNodeToSnapshot(doc, c), variant)?.root.id ?? c.nodeId;
  const node = nodeWithId(doc as unknown as JsonNode, id) ?? {};
  const [box, bounds] = [boxOf(node), boundsOf(node)];
  const drawn = bounds ?? box;
  const scale = drawn ? Math.min(REST_SCALE, MAX_SIDE / Math.max(drawn.width, drawn.height, 1)) : REST_SCALE;
  const resp = await rest.images(c.fileKey, [id], { scale, format: 'png' });
  const url = resp.images[id];
  if (resp.err || !url) throw new Error(resp.err ?? `Figma could not render ${c.name}.`);
  const png = await rest.fetchImageBytes(url);
  // The image can include shadows or be smaller; the size is that of the component.
  const size = box ? { width: box.width * REST_SCALE, height: box.height * REST_SCALE } : pngSize(png);
  return { png, ...size, ...(bounds ? { bounds } : {}) };
}

/** Key of the file whose variables are read and written over REST. */
function variablesFile(opts: FigmaDataOptions): string {
  if (!opts.variablesFileKey) throw new Error(NO_VARIABLES_FILE);
  return opts.variablesFileKey;
}

async function restApply(rest: FigmaRestClient, fileKey: string, cs: ChangeSet, catalog: VariableCatalog, onWritten: () => void): Promise<ApplyResult> {
  const { body, skipped } = toRestBody(cs, catalog);
  const empty = !body.variableCollections && !body.variableModes && !body.variables && !body.variableModeValues;
  if (empty) return { applied: 0, skipped, createdIds: {} };
  const resp = await rest.postVariables(fileKey, body);
  onWritten();
  return { applied: cs.ops.length - skipped.length, skipped, createdIds: { ...resp.meta.tempIdToRealId } };
}

function restData(opts: FigmaDataOptions, rest: FigmaRestClient): FigmaData {
  let catalogCache: Promise<VariableCatalog> | undefined;
  const catalog = (): Promise<VariableCatalog> => {
    if (catalogCache) return catalogCache;
    const loading = Promise.resolve().then(() => rest.localVariables(variablesFile(opts))).then(catalogFromRest);
    catalogCache = loading;
    // Only clear our own entry: a newer load (after invalidate) must survive this one failing.
    loading.catch(() => { if (catalogCache === loading) catalogCache = undefined; });
    return loading;
  };
  const invalidate = (): void => { catalogCache = undefined; };
  return {
    catalog,
    invalidate,
    inspect: async (c, target) => snapshotToSpec(await restSnapshot(rest, c), await catalog(), target, REST_RENDER_NOTE),
    render: async (c, variant, target) => {
      if (target.collectionId !== '') assertDefaultMode(target, await catalog());
      return restRender(rest, c, variant);
    },
    usage: async () => ({}),
    apply: async (cs, cat) => restApply(rest, variablesFile(opts), cs, cat, invalidate),
    placeReport: (payload) => placeReport(opts.bridge, payload),
  };
}

/** Width/height from a PNG IHDR chunk (0×0 when the bytes are not a PNG). */
export function pngSize(png: Uint8Array): { width: number; height: number } {
  if (png.length < 24 || png[0] !== 0x89 || png[1] !== 0x50) return { width: 0, height: 0 };
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

export function createFigmaData(opts: FigmaDataOptions): FigmaData {
  if (opts.mode === 'library') return libraryData(opts.bridge);
  const rest = opts.rest ?? (opts.token ? createRestClient({ token: opts.token }) : undefined);
  if (!rest) {
    const missing = (): Promise<never> => Promise.reject(new Error('Add a Figma access token on screen 2 to use the REST connection.'));
    return { catalog: missing, inspect: missing, render: missing, usage: async () => ({}), apply: missing, placeReport: (payload) => placeReport(opts.bridge, payload), invalidate: () => undefined };
  }
  return restData(opts, rest);
}
