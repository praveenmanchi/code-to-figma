import { describe, expect, it } from 'vitest';
import type { CodeToken, DiscoveredComponent, SourceFile } from '../../../shared/types';
import { attachSpecs, extractSpec, extractSpecWithLookup } from './index';
import { dedupeLastWins, finalizeDrafts, makeProp, scaleAlpha, toSpecDimension, variantKey, type PropDraft } from './props';
import { aliasTarget, createTokenLookup, type TokenLookup } from './tokenLookup';
import { color, comp, dim, find, numOf, tok } from './testUtils';

describe('props', () => {
  it('makeProp fills defaults, clamps confidence and omits empty variants', () => {
    expect(makeProp('a.swift', { field: 'height', raw: '48', line: 2, variant: {}, confidence: 3 })).toEqual({
      field: 'height', state: 'default', raw: '48', file: 'a.swift', line: 2, confidence: 1,
    });
    expect(makeProp('a', { field: 'radius', raw: 'r', line: 1, file: 'b', confidence: -1, tokenRef: 't' })).toMatchObject({ file: 'b', confidence: 0, tokenRef: 't' });
  });

  it('variantKey is order-independent; dedupe keeps the last per key', () => {
    expect(variantKey({ b: '2', a: '1' })).toBe(variantKey({ a: '1', b: '2' }));
    const drafts: PropDraft[] = [
      { field: 'height', raw: 'a', line: 1 },
      { field: 'height', raw: 'b', line: 2, state: 'pressed' },
      { field: 'height', raw: 'c', line: 3 },
    ];
    expect(dedupeLastWins(drafts).map((d) => d.raw)).toEqual(['b', 'c']);
  });

  it('pills prefer same-variant height, then base height, then any height, then min-height, then fallback', () => {
    const pill: PropDraft = { field: 'radius', raw: 'full', line: 1, pill: true, variant: { size: 'sm' } };
    const h = (v: number, variant?: Record<string, string>, field: 'height' | 'min-height' = 'height'): PropDraft => ({
      field, raw: 'h', line: 1, value: { type: 'number', value: v, unit: 'px' }, ...(variant ? { variant } : {}),
    });
    const radius = (drafts: PropDraft[], fallback?: number): number | undefined =>
      numOf(finalizeDrafts('f', drafts, fallback).find((p) => p.field === 'radius'));
    expect(radius([h(40), h(32, { size: 'sm' }), pill])).toBe(16);
    expect(radius([h(40), h(30, { size: 'lg' }), pill])).toBe(20);
    expect(radius([h(30, { size: 'lg' }), pill])).toBe(15);
    expect(radius([h(50, undefined, 'min-height'), pill])).toBe(25);
    expect(radius([pill], 9999)).toBe(9999);
    expect(radius([pill])).toBeUndefined();
  });

  it('value helpers', () => {
    expect(scaleAlpha(undefined, 0.5)).toBeUndefined();
    expect(scaleAlpha({ type: 'number', value: 1, unit: 'px' }, 0.5)).toEqual({ type: 'number', value: 1, unit: 'px' });
    expect(toSpecDimension(dim(50, '%'))).toBeUndefined();
    expect(toSpecDimension(dim(2, 'rem'))).toEqual({ type: 'number', value: 32, unit: 'px' });
  });
});

describe('tokenLookup', () => {
  it('prefers default qualifiers, ignores dark/night, accepts other qualifiers as fallback', () => {
    const lookup = createTokenLookup([
      tok('a', 'web', color(0, 0, 0), ['dark']),
      tok('a', 'web', color(1, 1, 1), ['sw600dp']),
      tok('a', 'web', color(0.5, 0.5, 0.5)),
      tok('b', 'web', color(0, 0, 1), ['night']),
      tok('c', 'web', dim(4), ['sw600dp']),
    ]);
    expect(lookup.get('a')?.value).toMatchObject({ r: 0.5 });
    expect(lookup.get('b')).toBeUndefined();
    expect(lookup.get('c')?.value).toMatchObject({ value: 4 });
  });

  it('follows alias chains and stops on cycles, dangling refs and unresolved tokens', () => {
    const lookup = createTokenLookup([
      tok('x', 'android', { type: 'alias', ref: '@color/y' }),
      tok('y', 'android', { type: 'alias', ref: 'z' }),
      tok('z', 'android', color(1, 0, 0)),
      tok('loop1', 'android', { type: 'alias', ref: 'loop2' }),
      tok('loop2', 'android', { type: 'alias', ref: 'loop1' }),
      tok('dangling', 'android', { type: 'alias', ref: 'nowhere' }),
      tok('runtime', 'android', undefined),
    ]);
    expect(lookup.get('x')?.value).toMatchObject({ r: 1 });
    expect(lookup.get('loop1')).toEqual({ token: expect.objectContaining({ name: 'loop1' }) });
    expect(lookup.get('dangling')?.value).toBeUndefined();
    expect(lookup.get('runtime')?.value).toBeUndefined();
    expect(aliasTarget(' var(--a, 1px) ')).toBe('--a');
    expect(aliasTarget('@android:dimen/b')).toBe('b');
    expect(aliasTarget('$scss')).toBe('$scss');
  });
});

describe('extractSpec', () => {
  const file: SourceFile = { path: 'B.swift', content: 'struct B: View { var body: some View { Text("").frame(height: H.h) } }' };
  const tokens: CodeToken[] = [tok('H.h', 'ios', dim(30, 'pt')), tok('H.h', 'web', dim(99))];

  it('uses only the component platform tokens', () => {
    const s = extractSpec(comp('B', 'ios', 'swiftui', 'B.swift'), file, tokens);
    expect(s).toMatchObject({ platform: 'ios', componentName: 'B', file: 'B.swift' });
    expect(numOf(find(s, 'height'))).toBe(30);
  });

  it('never throws: returns an empty spec when an extractor fails', () => {
    const throwing: TokenLookup = { get: () => { throw new Error('boom'); } };
    const s = extractSpecWithLookup(comp('B', 'ios', 'swiftui', 'B.swift'), file, throwing);
    expect(s).toEqual({ platform: 'ios', componentName: 'B', file: 'B.swift', variantProps: [], props: [] });
    const badTokens = [null] as unknown as CodeToken[];
    expect(extractSpec(comp('B', 'ios', 'swiftui', 'B.swift'), file, badTokens).props).toEqual([]);
    const unknown = { ...comp('B', 'ios', 'swiftui', 'B.swift'), platform: 'tv' } as unknown as DiscoveredComponent;
    expect(extractSpec(unknown, file, []).props).toEqual([]);
  });

  it('attachSpecs returns new components and handles missing files', () => {
    const components = [comp('B', 'ios', 'swiftui', 'B.swift'), comp('Gone', 'ios', 'swiftui', 'Gone.swift'), comp('C', 'ios', 'swiftui', 'B.swift')];
    const out = attachSpecs(components, [file], tokens);
    expect(out).not.toBe(components);
    expect(components[0].spec).toBeUndefined();
    expect(numOf(find(out[0].spec ?? { platform: 'ios', componentName: '', file: '', variantProps: [], props: [] }, 'height'))).toBe(30);
    expect(out[1].spec).toEqual({ platform: 'ios', componentName: 'Gone', file: 'Gone.swift', variantProps: [], props: [] });
    expect(out[2].spec?.componentName).toBe('C');
  });
});
