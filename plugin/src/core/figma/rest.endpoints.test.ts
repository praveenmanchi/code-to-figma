import { describe, expect, it, vi } from 'vitest';
import { createRestClient, FigmaRestError } from './rest';

const TOKEN = 'figd_SECRET-token-value';

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

function setup(...responses: Array<Response | Error>) {
  const fetchFn = vi.fn();
  responses.forEach((r) => (r instanceof Error ? fetchFn.mockRejectedValueOnce(r) : fetchFn.mockResolvedValueOnce(r)));
  const client = createRestClient({ token: TOKEN, fetch: fetchFn as unknown as typeof fetch, sleep: async () => undefined });
  return { client, fetchFn };
}

async function rejection(p: Promise<unknown>): Promise<FigmaRestError> {
  const err = await p.then(() => undefined, (e: unknown) => e);
  if (!(err instanceof FigmaRestError)) throw new Error('expected FigmaRestError');
  return err;
}

describe('nodes()', () => {
  it('GETs /nodes with encoded ids and depth and normalises the nodes record', async () => {
    const { client, fetchFn } = setup(json({ name: 'DS', nodes: { '1:2': { document: { id: '1:2', type: 'COMPONENT_SET' } }, '9:9': null } }));
    const res = await client.nodes('KEY', ['1:2', ' 9:9 ', ''], { depth: 3 });
    const [url, init] = fetchFn.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.figma.com/v1/files/KEY/nodes?ids=1%3A2,9%3A9&depth=3');
    expect((init.headers as Record<string, string>)['X-Figma-Token']).toBe(TOKEN);
    expect(res.nodes['1:2']?.document.id).toBe('1:2');
    expect(res.nodes['9:9']).toBeNull();
  });

  it('defaults nodes to {} and omits depth', async () => {
    const { client, fetchFn } = setup(json({ name: 'DS' }));
    expect((await client.nodes('KEY', ['1:2'])).nodes).toEqual({});
    expect(fetchFn.mock.calls[0][0]).toBe('https://api.figma.com/v1/files/KEY/nodes?ids=1%3A2');
  });

  it('rejects an empty id list without calling the network', async () => {
    const { client, fetchFn } = setup();
    const err = await rejection(client.nodes('KEY', [' ']));
    expect(err.kind).toBe('bad-request');
    expect(fetchFn).not.toHaveBeenCalled();
  });
});

describe('images()', () => {
  it('GETs /v1/images with scale and format and keeps string urls only', async () => {
    const { client, fetchFn } = setup(json({ err: null, images: { '1:2': 'https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/a', '3:4': null, '5:6': 7 } }));
    const res = await client.images('KEY', ['1:2'], { scale: 2, format: 'png' });
    expect(fetchFn.mock.calls[0][0]).toBe('https://api.figma.com/v1/images/KEY?ids=1%3A2&scale=2&format=png');
    expect(res).toEqual({ err: null, images: { '1:2': 'https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/a', '3:4': null, '5:6': null } });
  });

  it('defaults to png, passes err strings through and tolerates missing images', async () => {
    const { client, fetchFn } = setup(json({ err: 'Render timeout' }));
    expect(await client.images('KEY', ['1:2'])).toEqual({ err: 'Render timeout', images: {} });
    expect(fetchFn.mock.calls[0][0]).toBe('https://api.figma.com/v1/images/KEY?ids=1%3A2&format=png');
  });

  it('validates scale', async () => {
    const { client } = setup();
    expect((await rejection(client.images('KEY', ['1'], { scale: 5 }))).kind).toBe('bad-request');
    expect((await rejection(client.images('KEY', ['1'], { scale: Number.NaN }))).kind).toBe('bad-request');
  });

  it('maps API errors', async () => {
    const { client } = setup(json({ status: 404, err: 'Not found' }, 404));
    expect((await rejection(client.images('KEY', ['1']))).kind).toBe('not-found');
  });
});

describe('fetchImageBytes()', () => {
  it('downloads bytes without sending the token', async () => {
    const { client, fetchFn } = setup(new Response(new Uint8Array([137, 80, 78, 71]), { status: 200 }));
    const bytes = await client.fetchImageBytes('https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/a');
    expect([...bytes]).toEqual([137, 80, 78, 71]);
    const init = fetchFn.mock.calls[0][1] as RequestInit;
    expect(init.headers).toBeUndefined();
    expect(JSON.stringify(fetchFn.mock.calls)).not.toContain(TOKEN);
  });

  it('rejects non-https urls', async () => {
    const { client, fetchFn } = setup();
    expect((await rejection(client.fetchImageBytes('http://evil.test/x'))).kind).toBe('bad-request');
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('maps network failures and HTTP errors', async () => {
    const { client } = setup(new TypeError('offline'), new Response('denied', { status: 403 }));
    expect((await rejection(client.fetchImageBytes('https://x.test/a'))).kind).toBe('network');
    const err = await rejection(client.fetchImageBytes('https://x.test/a'));
    expect(err.kind).toBe('forbidden');
    expect(err.status).toBe(403);
  });
});
