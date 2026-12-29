// Independent cross-module spot checks of risky logic (verifier pass).
import { describe, expect, it } from 'vitest';
import { zipSync, strToU8 } from 'fflate';
import { parseAndroidColor, oklchToSrgb, parseCssColor, toHex } from './units/color';
import { buildCreateExtensionBody } from './figma/summaries';
import { createRestClient, FigmaRestError } from './figma/rest';
import { readZip } from './intake/files';
import { discoverSwiftComponents } from './discovery/swift';
import type { CollectionSummary } from '../shared/types';

const TOKEN = 'figd_SECRET_TOKEN_1234567890';

describe('verifier: colors', () => {
  it('reads Android #AARRGGBB alpha first', () => {
    const c = parseAndroidColor('#80FF0000');
    expect(c).not.toBeNull();
    expect(toHex(c!, true)).toBe('#FF000080');
    expect(c!.a).toBeCloseTo(128 / 255, 5);
    expect(toHex(parseAndroidColor('#8F00')!, true)).toBe('#FF000088');
  });

  it('converts oklch(62.8% 0.2577 29.23) to about #FF0000', () => {
    expect(toHex(parseCssColor('oklch(62.8% 0.2577 29.23)')!)).toBe('#FF0000');
    expect(toHex(oklchToSrgb(0.628, 0.2577, 29.23))).toBe('#FF0000');
  });
});

describe('verifier: extended collection body', () => {
  it('maps PARENT mode id -> temp mode id', () => {
    const parent: CollectionSummary = {
      id: 'VariableCollectionId:1:1',
      name: 'Brand',
      modes: [{ id: '1:0', name: 'Light' }, { id: '1:1', name: 'Dark' }],
      variableCount: 3,
      isExtension: false,
    };
    const body = buildCreateExtensionBody(parent, 'iOS');
    const create = body.variableCollections?.[0];
    expect(create?.parentVariableCollectionId).toBe(parent.id);
    expect(create?.initialModeIdToParentModeIdMapping).toEqual({ '1:0': 'tmp_mode_0', '1:1': 'tmp_mode_1' });
  });
});

describe('verifier: REST client token hygiene', () => {
  const respond = (status: number, body: unknown): typeof fetch =>
    (async () => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })) as typeof fetch;

  it.each([400, 401, 403, 404, 500])('never echoes the token for HTTP %i', async (status) => {
    const client = createRestClient({ token: TOKEN, fetch: respond(status, { status, err: `bad token ${TOKEN}`, message: TOKEN }) });
    const err = await client.me().catch((e: unknown) => e);
    expect(err).toBeInstanceOf(FigmaRestError);
    expect(String((err as Error).message)).not.toContain(TOKEN);
    expect(JSON.stringify(err)).not.toContain(TOKEN);
  });

  it('never echoes the token on network failure', async () => {
    const failing = (async () => {
      throw new Error(`connect failed ${TOKEN}`);
    }) as typeof fetch;
    const err = await createRestClient({ token: TOKEN, fetch: failing }).me().catch((e: unknown) => e);
    expect((err as FigmaRestError).kind).toBe('network');
    expect((err as Error).message).not.toContain(TOKEN);
  });
});

describe('verifier: zip slip', () => {
  it('drops entries containing ..', () => {
    const bytes = zipSync({
      'repo/src/Button.swift': strToU8('struct Button: View { var body: some View { Text("") } }'),
      'repo/../evil.swift': strToU8('struct Evil: View {}'),
      'repo/src/../../evil2.swift': strToU8('struct Evil2: View {}'),
    });
    const result = readZip(bytes);
    const paths = result.files.map((f) => f.path);
    expect(paths.some((p) => p.includes('..'))).toBe(false);
    expect(paths.some((p) => p.includes('evil'))).toBe(false);
    expect(paths.some((p) => p.endsWith('Button.swift'))).toBe(true);
  });
});

describe('verifier: Swift discovery ignores comments and strings', () => {
  it('only finds real declarations', () => {
    const content = [
      '// struct LineComment: View {}',
      '/* struct BlockComment: View {} /* nested struct Nested: View {} */ */',
      'let s = "struct InString: View {}"',
      'let m = """',
      'struct InMultiline: View {}',
      '"""',
      'struct Real: View { var body: some View { Text("x") } }',
    ].join('\n');
    const names = discoverSwiftComponents({ path: 'A.swift', content }).map((c) => c.name);
    expect(names).toEqual(['Real']);
  });
});
