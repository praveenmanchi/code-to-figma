import { describe, expect, it, vi } from 'vitest';
import { createRestClient, FigmaRestError, type PostVariablesBody } from './rest';

const TOKEN = 'figd_SECRET-token-value-1234567890';
const KEY = 'aBcDeFgHiJkLmNoPqRsTuV';

interface FakeResponseInit {
  status?: number;
  body?: unknown;
  headers?: Record<string, string>;
  rawBody?: string;
}

function res({ status = 200, body = {}, headers = {}, rawBody }: FakeResponseInit): Response {
  return new Response(rawBody ?? JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', ...headers },
  });
}

function fakeFetch(...responses: Array<Response | Error>): ReturnType<typeof vi.fn> {
  const fn = vi.fn();
  responses.forEach((r) => {
    if (r instanceof Error) fn.mockRejectedValueOnce(r);
    else fn.mockResolvedValueOnce(r);
  });
  return fn;
}

function client(fetchFn: ReturnType<typeof vi.fn>, extra: { maxRetries?: number } = {}) {
  const sleep = vi.fn(async (_ms: number): Promise<void> => undefined);
  const c = createRestClient({ token: TOKEN, fetch: fetchFn as unknown as typeof fetch, sleep, ...extra });
  return { c, sleep };
}

async function catchErr(p: Promise<unknown>): Promise<FigmaRestError> {
  try {
    await p;
  } catch (e) {
    if (e instanceof FigmaRestError) return e;
    throw e;
  }
  throw new Error('expected rejection');
}

describe('createRestClient — requests', () => {
  it('GET /v1/me with the token header', async () => {
    const f = fakeFetch(res({ body: { id: '1', email: 'dev@acme.test', handle: 'Dev', img_url: 'x' } }));
    const { c } = client(f);
    const me = await c.me();
    expect(me.handle).toBe('Dev');
    const [url, init] = f.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.figma.com/v1/me');
    expect((init.headers as Record<string, string>)['X-Figma-Token']).toBe(TOKEN);
    expect(init.method).toBe('GET');
  });

  it('GET file with depth and a custom base url', async () => {
    const f = fakeFetch(
      res({ body: { name: 'Acme DS', lastModified: '2026-01-01T00:00:00Z', version: '42', document: { id: '0:0', name: 'Document', type: 'DOCUMENT' } } }),
    );
    const c = createRestClient({ token: TOKEN, fetch: f as unknown as typeof fetch, baseUrl: 'https://proxy.test/' });
    const file = await c.file(KEY, { depth: 1 });
    expect(file.name).toBe('Acme DS');
    expect(f.mock.calls[0]?.[0]).toBe(`https://proxy.test/v1/files/${KEY}?depth=1`);
  });

  it('GET file without depth', async () => {
    const f = fakeFetch(res({ body: { name: 'A', lastModified: 'x', version: '1' } }));
    await client(f).c.file(KEY);
    expect(f.mock.calls[0]?.[0]).toBe(`https://api.figma.com/v1/files/${KEY}`);
  });

  it('encodes the file key', async () => {
    const f = fakeFetch(res({ body: { name: 'A', lastModified: 'x', version: '1' } }));
    await client(f).c.file('a/b?c');
    expect(f.mock.calls[0]?.[0]).toBe('https://api.figma.com/v1/files/a%2Fb%3Fc');
  });

  it('GET components and component sets', async () => {
    const comp = { key: 'k1', name: 'Size=sm', node_id: '1:2', file_key: KEY, description: '', containing_frame: { containingStateGroup: { name: 'Button' } } };
    const f = fakeFetch(res({ body: { meta: { components: [comp] } } }), res({ body: { meta: { component_sets: [{ ...comp, name: 'Button' }] } } }));
    const { c } = client(f);
    expect((await c.components(KEY)).meta.components[0]?.containing_frame?.containingStateGroup?.name).toBe('Button');
    expect((await c.componentSets(KEY)).meta.component_sets[0]?.name).toBe('Button');
    expect(f.mock.calls[0]?.[0]).toBe(`https://api.figma.com/v1/files/${KEY}/components`);
    expect(f.mock.calls[1]?.[0]).toBe(`https://api.figma.com/v1/files/${KEY}/component_sets`);
  });

  it('normalises missing component arrays to []', async () => {
    const f = fakeFetch(res({ body: { meta: {} } }), res({ body: {} }));
    const { c } = client(f);
    expect((await c.components(KEY)).meta.components).toEqual([]);
    expect((await c.componentSets(KEY)).meta.component_sets).toEqual([]);
  });

  it('GET local variables and normalises missing maps', async () => {
    const f = fakeFetch(res({ body: { status: 200, error: false, meta: { variables: { 'V:1': { id: 'V:1' } }, variableCollections: {} } } }), res({ body: {} }));
    const { c } = client(f);
    expect(Object.keys((await c.localVariables(KEY)).meta.variables)).toEqual(['V:1']);
    const empty = await c.localVariables(KEY);
    expect(empty.meta).toEqual({ variables: {}, variableCollections: {} });
    expect(f.mock.calls[0]?.[0]).toBe(`https://api.figma.com/v1/files/${KEY}/variables/local`);
  });

  it('POST variables with a JSON body', async () => {
    const f = fakeFetch(res({ body: { status: 200, error: false, meta: { tempIdToRealId: { tmp_ext: 'VariableCollectionId:9:9' } } } }));
    const body: PostVariablesBody = {
      variableCollections: [{ action: 'CREATE', id: 'tmp_ext', name: 'iOS', parentVariableCollectionId: 'VC:1', initialModeIdToParentModeIdMapping: { '1:0': 'tmp_mode_0' } }],
    };
    const out = await client(f).c.postVariables(KEY, body);
    expect(out.meta.tempIdToRealId.tmp_ext).toBe('VariableCollectionId:9:9');
    const [url, init] = f.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`https://api.figma.com/v1/files/${KEY}/variables`);
    expect(init.method).toBe('POST');
    expect((init.headers as Record<string, string>)['Content-Type']).toBe('application/json');
    expect(JSON.parse(init.body as string)).toEqual(body);
  });

  it('normalises a POST response without meta', async () => {
    const f = fakeFetch(res({ body: { status: 200 } }));
    expect((await client(f).c.postVariables(KEY, {})).meta.tempIdToRealId).toEqual({});
  });

  it('uses the global fetch when none is injected', async () => {
    const f = fakeFetch(res({ body: { id: '1', email: 'e', handle: 'h' } }));
    vi.stubGlobal('fetch', f);
    try {
      await createRestClient({ token: TOKEN }).me();
      expect(f).toHaveBeenCalledTimes(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('createRestClient — errors', () => {
  it.each([
    [400, { status: 400, err: 'Bad request' }, 'bad-request'],
    [401, { status: 401, err: 'Unauthorized' }, 'auth'],
    [403, { status: 403, err: 'Invalid token' }, 'auth'],
    [403, { status: 403, err: 'Token expired' }, 'auth'],
    [403, { status: 403, error: true, message: 'Limited by Figma plan' }, 'forbidden'],
    [404, { status: 404, err: 'Not found' }, 'not-found'],
    [500, { status: 500, err: 'Internal' }, 'server'],
    [503, {}, 'server'],
    [418, {}, 'bad-request'],
  ] as const)('maps %i to %s', async (status, body, kind) => {
    const f = fakeFetch(res({ status, body }));
    const err = await catchErr(client(f).c.me());
    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe('FigmaRestError');
    expect(err.status).toBe(status);
    expect(err.kind).toBe(kind);
    expect(err.message).not.toContain(TOKEN);
  });

  it('reads X-Figma-Plan-Tier into the error', async () => {
    const f = fakeFetch(res({ status: 403, body: { message: 'Requires Enterprise' }, headers: { 'X-Figma-Plan-Tier': 'pro' } }));
    const err = await catchErr(client(f).c.localVariables(KEY));
    expect(err.kind).toBe('forbidden');
    expect(err.planTier).toBe('pro');
    expect(err.message).toContain('Requires Enterprise');
  });

  it('never leaks the token even if the server echoes it', async () => {
    const f = fakeFetch(res({ status: 400, body: { err: `bad header ${TOKEN}` } }));
    const err = await catchErr(client(f).c.me());
    expect(err.message).not.toContain(TOKEN);
    expect(err.message).toContain('[redacted]');
  });

  it('handles non-JSON error bodies', async () => {
    const f = fakeFetch(res({ status: 502, rawBody: '<html>Bad gateway</html>' }));
    const err = await catchErr(client(f).c.me());
    expect(err.kind).toBe('server');
  });

  it('maps fetch rejection to network', async () => {
    const f = fakeFetch(new TypeError('Failed to fetch'));
    const err = await catchErr(client(f).c.me());
    expect(err.kind).toBe('network');
    expect(err.status).toBe(0);
  });

  it('maps a non-Error rejection to network', async () => {
    const f = vi.fn().mockRejectedValueOnce('offline');
    const err = await catchErr(client(f).c.me());
    expect(err.kind).toBe('network');
  });

  it('maps an invalid JSON success body to server', async () => {
    const f = fakeFetch(res({ rawBody: 'not json' }));
    const err = await catchErr(client(f).c.me());
    expect(err.kind).toBe('server');
  });

  it('maps a non-object success body to server', async () => {
    const f = fakeFetch(res({ body: [1, 2] }));
    expect((await catchErr(client(f).c.file(KEY))).kind).toBe('server');
  });

  it('rejects an empty token without calling fetch', async () => {
    const f = vi.fn();
    const c = createRestClient({ token: '  ', fetch: f as unknown as typeof fetch });
    const err = await catchErr(c.me());
    expect(err.kind).toBe('auth');
    expect(f).not.toHaveBeenCalled();
  });
});

describe('createRestClient — rate limits', () => {
  it('retries a 429 honouring Retry-After seconds', async () => {
    const f = fakeFetch(
      res({ status: 429, body: { err: 'Rate limit' }, headers: { 'Retry-After': '3', 'X-Figma-Rate-Limit-Type': 'low' } }),
      res({ body: { id: '1', email: 'e', handle: 'h' } }),
    );
    const { c, sleep } = client(f);
    expect((await c.me()).id).toBe('1');
    expect(sleep).toHaveBeenCalledWith(3000);
    expect(f).toHaveBeenCalledTimes(2);
  });

  it('gives up after maxRetries and reports retryAfterSec and limit type', async () => {
    const r429 = (): Response => res({ status: 429, headers: { 'Retry-After': '7', 'X-Figma-Rate-Limit-Type': 'high' } });
    const f = fakeFetch(r429(), r429());
    const { c, sleep } = client(f, { maxRetries: 1 });
    const err = await catchErr(c.me());
    expect(err.kind).toBe('rate-limit');
    expect(err.retryAfterSec).toBe(7);
    expect(err.rateLimitType).toBe('high');
    expect(sleep).toHaveBeenCalledTimes(1);
  });

  it('uses a default wait when Retry-After is missing or invalid', async () => {
    const f = fakeFetch(res({ status: 429, headers: { 'Retry-After': 'soon' } }), res({ status: 429 }), res({ status: 429 }));
    const { c, sleep } = client(f);
    const err = await catchErr(c.me());
    expect(err.retryAfterSec).toBeUndefined();
    expect(sleep).toHaveBeenNthCalledWith(1, 1000);
    expect(sleep).toHaveBeenCalledTimes(2);
  });

  it('caps very long Retry-After waits', async () => {
    const f = fakeFetch(res({ status: 429, headers: { 'Retry-After': '86400' } }), res({ body: { id: '1', email: 'e', handle: 'h' } }));
    const { c, sleep } = client(f);
    await c.me();
    expect(sleep).toHaveBeenCalledWith(60_000);
  });

  it('does not retry when maxRetries is 0 (default sleep untouched)', async () => {
    const f = fakeFetch(res({ status: 429, headers: { 'Retry-After': '1' } }));
    const c = createRestClient({ token: TOKEN, fetch: f as unknown as typeof fetch, maxRetries: 0 });
    expect((await catchErr(c.me())).kind).toBe('rate-limit');
  });

  it('default sleep resolves via setTimeout', async () => {
    vi.useFakeTimers();
    try {
      const f = fakeFetch(res({ status: 429, headers: { 'Retry-After': '1' } }), res({ body: { id: '9', email: 'e', handle: 'h' } }));
      const p = createRestClient({ token: TOKEN, fetch: f as unknown as typeof fetch }).me();
      await vi.advanceTimersByTimeAsync(1000);
      expect((await p).id).toBe('9');
    } finally {
      vi.useRealTimers();
    }
  });
});
