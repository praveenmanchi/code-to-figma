// Small Figma REST client. Never logs, and never includes the token in error messages.

import type {
  ComponentsResponse,
  ComponentSetsResponse,
  FileResponse,
  ImageFormat,
  ImagesResponse,
  LocalVariablesResponse,
  MeResponse,
  NodesResponse,
  PostVariablesBody,
  PostVariablesResponse,
} from './restTypes';

export type * from './restTypes';

export type FigmaRestErrorKind = 'auth' | 'forbidden' | 'not-found' | 'rate-limit' | 'network' | 'server' | 'bad-request';

export interface FigmaRestErrorInit {
  readonly status: number;
  readonly kind: FigmaRestErrorKind;
  readonly retryAfterSec?: number;
  readonly planTier?: string;
  readonly rateLimitType?: string;
}

export class FigmaRestError extends Error {
  readonly status: number;
  readonly kind: FigmaRestErrorKind;
  readonly retryAfterSec?: number;
  readonly planTier?: string;
  readonly rateLimitType?: string;

  constructor(message: string, init: FigmaRestErrorInit) {
    super(message);
    this.name = 'FigmaRestError';
    this.status = init.status;
    this.kind = init.kind;
    this.retryAfterSec = init.retryAfterSec;
    this.planTier = init.planTier;
    this.rateLimitType = init.rateLimitType;
  }
}

export interface RestClientOptions {
  readonly token: string;
  readonly fetch?: typeof fetch;
  readonly baseUrl?: string;
  readonly maxRetries?: number;
  readonly sleep?: (ms: number) => Promise<void>;
}

export interface FigmaRestClient {
  me(): Promise<MeResponse>;
  file(key: string, opts?: { depth?: number }): Promise<FileResponse>;
  components(key: string): Promise<ComponentsResponse>;
  componentSets(key: string): Promise<ComponentSetsResponse>;
  localVariables(key: string): Promise<LocalVariablesResponse>;
  postVariables(key: string, body: PostVariablesBody): Promise<PostVariablesResponse>;
  /** GET /v1/files/:key/nodes?ids=… (subtrees of the given nodes). */
  nodes(key: string, ids: readonly string[], opts?: { depth?: number }): Promise<NodesResponse>;
  /** GET /v1/images/:key — renders nodes and returns temporary URLs. Always uses the file's default variable modes. */
  images(key: string, ids: readonly string[], opts?: { scale?: number; format?: ImageFormat }): Promise<ImagesResponse>;
  /** Downloads an image URL returned by images(). Never sends the token (the URL is a pre-signed CDN link). */
  fetchImageBytes(url: string): Promise<Uint8Array>;
}

const DEFAULT_BASE = 'https://api.figma.com';
const DEFAULT_RETRY_MS = 1000;
const MAX_RETRY_MS = 60_000;

const KIND_MESSAGES: Readonly<Record<FigmaRestErrorKind, string>> = {
  auth: 'Figma rejected the access token. Check that it is valid and has the required scopes.',
  forbidden: 'Figma denied access to this resource.',
  'not-found': 'Figma could not find this file or resource.',
  'rate-limit': 'Figma rate limit reached. Try again later.',
  network: 'Could not reach the Figma API. Check your connection.',
  server: 'The Figma API returned an unexpected error.',
  'bad-request': 'Figma rejected the request.',
};

type JsonObject = Readonly<Record<string, unknown>>;

function isObject(v: unknown): v is JsonObject {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function redact(text: string, token: string): string {
  return token === '' ? text : text.split(token).join('[redacted]');
}

function serverDetail(body: unknown): string | undefined {
  if (!isObject(body)) return undefined;
  const detail = typeof body.err === 'string' ? body.err : body.message;
  return typeof detail === 'string' && detail.trim() !== '' ? detail.trim() : undefined;
}

function kindFor(status: number, detail: string | undefined): FigmaRestErrorKind {
  if (status === 401) return 'auth';
  if (status === 403) return /invalid token|token expired|unauthori[sz]ed/i.test(detail ?? '') ? 'auth' : 'forbidden';
  if (status === 404) return 'not-found';
  if (status === 429) return 'rate-limit';
  if (status >= 500) return 'server';
  return 'bad-request';
}

function parseRetryAfter(header: string | null): number | undefined {
  if (header === null) return undefined;
  const sec = Number(header.trim());
  return Number.isFinite(sec) && sec >= 0 && header.trim() !== '' ? sec : undefined;
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return JSON.parse(await response.text()) as unknown;
  } catch {
    return undefined;
  }
}

async function errorFrom(response: Response, token: string): Promise<FigmaRestError> {
  const detail = serverDetail(await readJson(response));
  const kind = kindFor(response.status, detail);
  const message = detail === undefined ? KIND_MESSAGES[kind] : `${KIND_MESSAGES[kind]} (${redact(detail, token)})`;
  return new FigmaRestError(message, {
    status: response.status,
    kind,
    retryAfterSec: parseRetryAfter(response.headers.get('Retry-After')),
    planTier: response.headers.get('X-Figma-Plan-Tier') ?? undefined,
    rateLimitType: response.headers.get('X-Figma-Rate-Limit-Type') ?? undefined,
  });
}

interface Transport {
  readonly token: string;
  readonly fetchFn: typeof fetch;
  readonly baseUrl: string;
  readonly maxRetries: number;
  readonly sleep: (ms: number) => Promise<void>;
}

async function send(t: Transport, path: string, init: RequestInit): Promise<Response> {
  try {
    return await t.fetchFn(`${t.baseUrl}${path}`, init);
  } catch {
    throw new FigmaRestError(KIND_MESSAGES.network, { status: 0, kind: 'network' });
  }
}

async function request(t: Transport, path: string, method: 'GET' | 'POST', body?: unknown): Promise<JsonObject> {
  if (t.token.trim() === '') throw new FigmaRestError('No Figma access token is set.', { status: 401, kind: 'auth' });
  const headers: Record<string, string> = { 'X-Figma-Token': t.token };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const init: RequestInit = { method, headers, body: body === undefined ? undefined : JSON.stringify(body) };
  for (let attempt = 0; ; attempt += 1) {
    const response = await send(t, path, init);
    if (response.ok) return parseSuccess(response);
    const err = await errorFrom(response, t.token);
    if (err.kind !== 'rate-limit' || attempt >= t.maxRetries) throw err;
    const waitMs = err.retryAfterSec === undefined ? DEFAULT_RETRY_MS : Math.min(err.retryAfterSec * 1000, MAX_RETRY_MS);
    await t.sleep(waitMs);
  }
}

async function parseSuccess(response: Response): Promise<JsonObject> {
  const json = await readJson(response);
  if (!isObject(json)) {
    throw new FigmaRestError(`${KIND_MESSAGES.server} (invalid response body)`, { status: response.status, kind: 'server' });
  }
  return json;
}

function metaOf(json: JsonObject): JsonObject {
  return isObject(json.meta) ? json.meta : {};
}

function arrayField(obj: JsonObject, field: string): readonly unknown[] {
  const v = obj[field];
  return Array.isArray(v) ? v : [];
}

function recordField(obj: JsonObject, field: string): JsonObject {
  const v = obj[field];
  return isObject(v) ? v : {};
}

const filePath = (key: string): string => `/v1/files/${encodeURIComponent(key)}`;

function idsQuery(ids: readonly string[]): string {
  const clean = ids.map((id) => id.trim()).filter((id) => id !== '');
  if (clean.length === 0) throw new FigmaRestError('No node ids were given.', { status: 400, kind: 'bad-request' });
  return `ids=${clean.map(encodeURIComponent).join(',')}`;
}

function nodesPath(key: string, ids: readonly string[], depth?: number): string {
  const depthQuery = depth === undefined ? '' : `&depth=${encodeURIComponent(String(depth))}`;
  return `${filePath(key)}/nodes?${idsQuery(ids)}${depthQuery}`;
}

function imagesPath(key: string, ids: readonly string[], scale?: number, format?: ImageFormat): string {
  if (scale !== undefined && !(Number.isFinite(scale) && scale >= 0.01 && scale <= 4)) {
    throw new FigmaRestError('Image scale must be between 0.01 and 4.', { status: 400, kind: 'bad-request' });
  }
  const scaleQuery = scale === undefined ? '' : `&scale=${encodeURIComponent(String(scale))}`;
  return `/v1/images/${encodeURIComponent(key)}?${idsQuery(ids)}${scaleQuery}&format=${format ?? 'png'}`;
}

function stringRecord(obj: JsonObject): Record<string, string | null> {
  const entries = Object.entries(obj).map(([k, v]) => [k, typeof v === 'string' ? v : null] as const);
  return Object.fromEntries(entries);
}

async function fetchBytes(fetchFn: typeof fetch, url: string): Promise<Uint8Array> {
  if (!/^https:\/\//i.test(url)) throw new FigmaRestError('Image URL must use https.', { status: 400, kind: 'bad-request' });
  let response: Response;
  try {
    response = await fetchFn(url, { method: 'GET' });
  } catch {
    throw new FigmaRestError(KIND_MESSAGES.network, { status: 0, kind: 'network' });
  }
  if (!response.ok) {
    const kind = kindFor(response.status, undefined);
    throw new FigmaRestError(`Could not download the rendered image (${response.status}).`, { status: response.status, kind });
  }
  return new Uint8Array(await response.arrayBuffer());
}

export function createRestClient(opts: RestClientOptions): FigmaRestClient {
  const t: Transport = {
    token: opts.token,
    fetchFn: opts.fetch ?? ((input, init) => fetch(input, init)),
    baseUrl: (opts.baseUrl ?? DEFAULT_BASE).replace(/\/+$/, ''),
    maxRetries: Math.max(0, opts.maxRetries ?? 2),
    sleep: opts.sleep ?? defaultSleep,
  };
  return {
    me: async () => (await request(t, '/v1/me', 'GET')) as unknown as MeResponse,
    file: async (key, o) => {
      const query = o?.depth === undefined ? '' : `?depth=${encodeURIComponent(String(o.depth))}`;
      return (await request(t, `${filePath(key)}${query}`, 'GET')) as unknown as FileResponse;
    },
    components: async (key) => {
      const json = await request(t, `${filePath(key)}/components`, 'GET');
      return { ...json, meta: { components: arrayField(metaOf(json), 'components') } } as unknown as ComponentsResponse;
    },
    componentSets: async (key) => {
      const json = await request(t, `${filePath(key)}/component_sets`, 'GET');
      return { ...json, meta: { component_sets: arrayField(metaOf(json), 'component_sets') } } as unknown as ComponentSetsResponse;
    },
    localVariables: async (key) => {
      const json = await request(t, `${filePath(key)}/variables/local`, 'GET');
      const meta = metaOf(json);
      const normalized = { variables: recordField(meta, 'variables'), variableCollections: recordField(meta, 'variableCollections') };
      return { ...json, meta: normalized } as unknown as LocalVariablesResponse;
    },
    postVariables: async (key, body) => {
      const json = await request(t, `${filePath(key)}/variables`, 'POST', body);
      return { ...json, meta: { tempIdToRealId: recordField(metaOf(json), 'tempIdToRealId') } } as unknown as PostVariablesResponse;
    },
    nodes: async (key, ids, o) => {
      const json = await request(t, nodesPath(key, ids, o?.depth), 'GET');
      return { ...json, nodes: recordField(json, 'nodes') } as unknown as NodesResponse;
    },
    images: async (key, ids, o) => {
      const json = await request(t, imagesPath(key, ids, o?.scale, o?.format), 'GET');
      const err = typeof json.err === 'string' ? json.err : null;
      return { err, images: stringRecord(recordField(json, 'images')) };
    },
    fetchImageBytes: (url) => fetchBytes(t.fetchFn, url),
  };
}
