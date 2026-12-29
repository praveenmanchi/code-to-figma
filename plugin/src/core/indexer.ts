// Composes stack detection, component discovery and token extraction into one PlatformIndex.
import type { CodeIndex, DiscoveredComponent, ParseIssue, Platform, PlatformIndex, SourceFile } from '../shared/types';
import { detectStacks } from './intake/detect';
import { discoverComponents } from './discovery';
import { extractTokens } from './tokens';
import { attachSpecs } from './spec/code';

export interface IndexProgress {
  done: number;
  total: number;
}

const CHUNK = 40;

const yieldToUi = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

function assemble(
  platform: Platform,
  files: readonly SourceFile[],
  rootLabel: string,
  components: readonly DiscoveredComponent[],
  issues: readonly ParseIssue[],
): PlatformIndex {
  const tokens = extractTokens(platform, files);
  return {
    platform,
    rootLabel,
    fileCount: files.length,
    stacks: detectStacks(files),
    components: attachSpecs(components, files, tokens.tokens),
    tokens: tokens.tokens,
    tokenFiles: tokens.tokenFiles,
    issues: [...issues, ...tokens.issues],
  };
}

export function buildPlatformIndex(platform: Platform, files: readonly SourceFile[], rootLabel: string): PlatformIndex {
  const { components, issues } = discoverComponents(platform, files);
  return assemble(platform, files, rootLabel, components, issues);
}

/** Same result as buildPlatformIndex, but yields to the UI between chunks and reports progress. */
export async function buildPlatformIndexAsync(
  platform: Platform,
  files: readonly SourceFile[],
  rootLabel: string,
  onProgress?: (p: IndexProgress) => void,
): Promise<PlatformIndex> {
  const components: DiscoveredComponent[] = [];
  const issues: ParseIssue[] = [];
  for (let i = 0; i < files.length; i += CHUNK) {
    const part = discoverComponents(platform, files.slice(i, i + CHUNK));
    components.push(...part.components);
    issues.push(...part.issues);
    onProgress?.({ done: Math.min(files.length, i + CHUNK), total: files.length });
    await yieldToUi();
  }
  return assemble(platform, files, rootLabel, components, issues);
}

export function toCodeIndex(indexes: readonly PlatformIndex[], generatedAt: string): CodeIndex {
  return {
    version: 1,
    generatedAt,
    platforms: Object.fromEntries(indexes.map((i) => [i.platform, i])),
  };
}

/** Distinct token references across all components of an index. */
export function countTokenRefs(index: PlatformIndex): number {
  return index.components.reduce((n, c) => n + c.tokenRefs.length, 0);
}
