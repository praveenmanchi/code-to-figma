import { describe, expect, it } from 'vitest';
import type { DiscoveredComponent, PlatformIndex } from '../shared/types';
import { computeCoverage, figmaComponentKey } from './coverage';

const comp = (name: string, key: string, tokenRefs: string[] = []): DiscoveredComponent => ({ name, key, platform: 'web', stack: 'react', file: `${name}.tsx`, line: 1, variantHints: [], tokenRefs });
const index = (components: DiscoveredComponent[]): PlatformIndex => ({ platform: 'web', rootLabel: 'r', fileCount: 1, stacks: [], components, tokens: [], tokenFiles: [], issues: [] });
const fig = (key: string, name: string, setName?: string) => ({ key, name, nodeId: '1:1', fileKey: 'f', ...(setName ? { setName } : {}) });

describe('computeCoverage', () => {
  it('counts a component found in two sources of one platform once', () => {
    const out = computeCoverage([index([comp('Button', 'button', ['a'])]), index([comp('Button', 'button', ['a', 'b']), comp('Card', 'card')])], [fig('1', 'Size=sm', 'Button'), fig('2', 'Avatar')]);
    expect(out).toMatchObject({ pairs: 1, codeOnly: 1, figmaOnly: 1, tokenRefs: 3, unmatched: ['Card'], matched: [{ key: 'button', figmaName: 'Button' }] });
  });
  it('reads the component name from paths and variant names', () => {
    expect(figmaComponentKey(fig('1', 'Button/Primary'))).toBe('button');
    expect(figmaComponentKey(fig('1', 'Button, Size=md'))).toBe('button');
  });
});
