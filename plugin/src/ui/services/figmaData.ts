// Figma data for screens 3–6, behind one interface for both connection modes:
// library mode asks the main thread (Plugin API); REST mode calls the Figma REST API with the user's token.
import { toRestBody } from '../../core/changeset/rest';
import { catalogFromRest } from '../../core/figma/catalogFromRest';
import { createRestClient } from '../../core/figma/rest';
import type { FigmaRestClient } from '../../core/figma/rest';
import { restNodeToSnapshot } from '../../core/figma/restNodes';
import { REST_RENDER_NOTE, snapshotToSpec } from '../../core/figma/snapshotToSpec';
import { pickVariantSelection } from '../../core/figma/variantPick';
import type { ComponentSnapshot, VariantSnapshot } from '../../core/figma/snapshot';
import type { ModeTarget } from '../../shared/messages';
import type { ApplyResult, ChangeSet, FigmaComponentSpec, RenderResult, ReportPayload, VariableCatalog, VariantSelection } from '../../shared/spec';
import type { ConnectionMode, FigmaComponentSummary, LibraryFile } from '../../shared/types';
import type { Bridge } from '../bridge';

export const REPORT_NEEDS_PLUGIN = 'Placing a report needs the plugin running in a Figma file';
const NO_VARIABLES_FILE = 'Choose the file that holds your variables on screen 2.';
const LONG_TIMEOUT_MS = 120_000;

export interface FigmaData {
  catalog(): Promise<VariableCatalog>;
  inspect(c: FigmaComponentSummary, target: ModeTarget): Promise<FigmaComponentSpec>;
  render(c: FigmaComponentSummary, variant: VariantSelection | undefined, target: ModeTarget): Promise<RenderResult>;
  /** variableId → names of components that bind it. Always {} over REST. */
  usage(ids: readonly string[]): Promise<Record<string, string[]>>;
  apply(cs: ChangeSet, catalog: VariableCatalog): Promise<ApplyResult>;
  placeReport(payload: ReportPayload): Promise<{ pageId: string; frameIds: string[] }>;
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

function libraryData(bridge: Bridge): FigmaData {
  return {
    catalog: () => bridge.request('variables:catalog', {}, LONG_TIMEOUT_MS),
    inspect: (c, target) => bridge.request('figma:inspect', { nodeId: c.nodeId, target }, LONG_TIMEOUT_MS),
    render: (c, variant, target) => bridge.request('figma:render', { nodeId: c.nodeId, ...(variant ? { variant } : {}), target }, LONG_TIMEOUT_MS),
    usage: async (ids) => (ids.length === 0 ? {} : bridge.request('variables:usage', { variableIds: ids }, LONG_TIMEOUT_MS)),
    apply: (cs) => bridge.request('changeset:apply', { changeSet: cs }, LONG_TIMEOUT_MS),
    placeReport: (payload) => bridge.request('report:place', payload, LONG_TIMEOUT_MS),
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

async function restSnapshot(rest: FigmaRestClient, c: FigmaComponentSummary): Promise<ComponentSnapshot> {
  const resp = await rest.nodes(c.fileKey, [c.nodeId]);
  const entry = resp.nodes[c.nodeId];
  if (!entry) throw new Error(`${c.name} was not found in its Figma file. Refresh the library on screen 2.`);
  return restNodeToSnapshot(entry.document, c);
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
    render: async (c, variant) => {
      const node = pickSnapshotVariant(await restSnapshot(rest, c), variant)?.root.id ?? c.nodeId;
      const resp = await rest.images(c.fileKey, [node], { scale: 2, format: 'png' });
      const url = resp.images[node];
      if (resp.err || !url) throw new Error(resp.err ?? `Figma could not render ${c.name}.`);
      const png = await rest.fetchImageBytes(url);
      const size = pngSize(png);
      return { png, width: size.width, height: size.height, note: REST_RENDER_NOTE };
    },
    usage: async () => ({}),
    apply: async (cs, cat) => restApply(rest, variablesFile(opts), cs, cat, invalidate),
    placeReport: () => Promise.reject(new Error(REPORT_NEEDS_PLUGIN)),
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
    return { catalog: missing, inspect: missing, render: missing, usage: async () => ({}), apply: missing, placeReport: () => Promise.reject(new Error(REPORT_NEEDS_PLUGIN)), invalidate: () => undefined };
  }
  return restData(opts, rest);
}
