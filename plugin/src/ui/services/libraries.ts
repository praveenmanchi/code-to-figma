// REST-backed library operations for screen 2. The token never leaves this module except in the request header.
import { createRestClient, FigmaRestError } from '../../core/figma/rest';
import type { ComponentMeta, FigmaRestClient } from '../../core/figma/rest';
import { buildCreateExtensionBody, inferRole, summarizeLocalVariables } from '../../core/figma/summaries';
import { parseFigmaUrl } from '../../core/figma/url';
import type { CollectionSummary, FigmaComponentSummary, LibraryFile, LibraryRole } from '../../shared/types';

export type ClientFactory = (token: string) => FigmaRestClient;
const defaultFactory: ClientFactory = (token) => createRestClient({ token });

export function friendlyError(error: unknown): string {
  if (error instanceof FigmaRestError) {
    if (error.kind === 'forbidden' && error.status === 403) {
      return `${error.message} The Variables REST API needs a full seat on a Figma Enterprise plan and a token with file_variables scopes.`;
    }
    if (error.kind === 'rate-limit' && error.retryAfterSec) return `${error.message} Retry in ${error.retryAfterSec}s.`;
    return error.message;
  }
  return error instanceof Error ? error.message : 'Unexpected error';
}

export async function checkToken(token: string, factory: ClientFactory = defaultFactory): Promise<{ handle: string }> {
  if (!/^[\w-]{20,}$/.test(token)) throw new Error('That does not look like a Figma personal access token.');
  const me = await factory(token).me();
  return { handle: me.handle };
}

function toSummary(meta: ComponentMeta, setName?: string): FigmaComponentSummary {
  return { key: meta.key, name: meta.name, nodeId: meta.node_id, fileKey: meta.file_key, setName, description: meta.description };
}

/** Component sets plus components that are not variants of a set. */
export function componentList(sets: readonly ComponentMeta[], components: readonly ComponentMeta[]): FigmaComponentSummary[] {
  const standalone = components.filter((c) => !c.containing_frame?.containingStateGroup);
  return [...sets.map((s) => toSummary(s, s.name)), ...standalone.map((c) => toSummary(c))];
}

async function readVariables(client: FigmaRestClient, key: string): Promise<{ collections: CollectionSummary[]; error?: string }> {
  try {
    return { collections: summarizeLocalVariables(await client.localVariables(key)) };
  } catch (error: unknown) {
    if (error instanceof FigmaRestError && (error.kind === 'forbidden' || error.kind === 'not-found')) {
      return { collections: [], error: friendlyError(error) };
    }
    throw error;
  }
}

export async function fetchLibrary(token: string, url: string, role: LibraryRole | 'auto', factory: ClientFactory = defaultFactory): Promise<LibraryFile> {
  const parsed = parseFigmaUrl(url);
  if (!parsed) throw new Error('Paste a Figma file link, like https://www.figma.com/design/<key>/…');
  if (parsed.kind !== 'design' && parsed.kind !== 'file') throw new Error('Only Figma Design files can hold components and variables.');
  const client = factory(token);
  const [file, comps, sets, vars] = await Promise.all([
    client.file(parsed.fileKey, { depth: 1 }),
    client.components(parsed.fileKey),
    client.componentSets(parsed.fileKey),
    readVariables(client, parsed.fileKey),
  ]);
  const components = componentList(sets.meta.component_sets, comps.meta.components);
  const standaloneCount = components.length - sets.meta.component_sets.length;
  const counts = { componentCount: standaloneCount, componentSetCount: sets.meta.component_sets.length, collections: vars.collections };
  return {
    key: parsed.fileKey,
    url,
    name: file.name,
    role: role === 'auto' ? inferRole(counts) : role,
    lastModified: file.lastModified,
    version: file.version,
    ...counts,
    variablesError: vars.error,
    components,
  };
}

/** Creates an extended collection in the file that owns `parent` (REST can only extend local collections). */
export async function createExtensionRest(
  token: string,
  file: LibraryFile,
  parent: CollectionSummary,
  name: string,
  factory: ClientFactory = defaultFactory,
): Promise<LibraryFile> {
  if (parent.remote) throw new Error(`${parent.name} is a library collection in another file. Add that file and create the extension there.`);
  await factory(token).postVariables(file.key, buildCreateExtensionBody(parent, name));
  return fetchLibrary(token, file.url, file.role, factory);
}
