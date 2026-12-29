import { describe, expect, it } from 'vitest';
import { buildPlatformIndex, buildPlatformIndexAsync, countTokenRefs, toCodeIndex } from './indexer';
import type { SourceFile } from '../shared/types';

const files: SourceFile[] = [
  { path: 'Sources/Button.swift', content: 'import SwiftUI\nstruct AcmeButton: View {\n  var body: some View { Text("x").background(Color.brandPrimary).padding(Spacing.md) }\n}' },
  { path: 'Sources/Tokens.swift', content: 'import SwiftUI\nenum Spacing { static let md: CGFloat = 16 }' },
  { path: 'Assets.xcassets/Primary.colorset/Contents.json', content: JSON.stringify({ colors: [{ color: { 'color-space': 'srgb', components: { red: '0.000', green: '0.400', blue: '1.000', alpha: '1.000' } }, idiom: 'universal' }] }) },
];

describe('indexer', () => {
  it('builds a platform index with stacks, components and tokens', () => {
    const index = buildPlatformIndex('ios', files, 'acme-ios');
    expect(index).toMatchObject({ platform: 'ios', rootLabel: 'acme-ios', fileCount: 3 });
    expect(index.stacks).toContain('swiftui');
    expect(index.components.map((c) => c.name)).toContain('AcmeButton');
    expect(index.tokens.map((t) => t.name)).toEqual(expect.arrayContaining(['Spacing.md', 'Primary']));
    expect(countTokenRefs(index)).toBeGreaterThan(0);
  });

  it('async build matches sync build and reports progress', async () => {
    const many = Array.from({ length: 95 }, (_, i) => ({ path: `S/V${i}.swift`, content: `import SwiftUI\nstruct V${i}: View { var body: some View { EmptyView() } }` }));
    const progress: number[] = [];
    const a = await buildPlatformIndexAsync('ios', many, 'r', (p) => progress.push(p.done));
    const b = buildPlatformIndex('ios', many, 'r');
    expect(a.components.length).toBe(b.components.length);
    expect(progress).toEqual([40, 80, 95]);
  });

  it('wraps indexes into a CodeIndex', () => {
    const index = buildPlatformIndex('ios', files, 'r');
    const ci = toCodeIndex([index], '2026-12-24T00:00:00Z');
    expect(ci).toMatchObject({ version: 1, generatedAt: '2026-12-24T00:00:00Z' });
    expect(ci.platforms.ios?.rootLabel).toBe('r');
  });
});
