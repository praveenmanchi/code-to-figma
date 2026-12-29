// Code-side spec extraction: one ComponentSpec (comparable props with token refs, resolved values,
// file + line and confidence) per discovered component. Never throws.
import type { ComponentSpec } from '../../../shared/spec';
import type { CodeToken, DiscoveredComponent, SourceFile } from '../../../shared/types';
import { extractAndroidSpec } from './androidXml';
import { EMPTY_RESULT, finalizeDrafts, type ExtractResult } from './props';
import { extractSwiftSpec } from './swift';
import { createTokenLookup, type TokenLookup } from './tokenLookup';
import { extractWebSpec } from './web';

export { createTokenLookup } from './tokenLookup';
export type { TokenLookup, ResolvedToken } from './tokenLookup';

function dispatch(component: DiscoveredComponent, file: SourceFile, lookup: TokenLookup, allFiles: readonly SourceFile[]): ExtractResult {
  switch (component.platform) {
    case 'ios':
      return extractSwiftSpec(component, file, lookup);
    case 'android':
      return extractAndroidSpec(component, file, lookup, allFiles);
    case 'web':
      return extractWebSpec(component, file, lookup, allFiles);
    default:
      return EMPTY_RESULT;
  }
}

function emptySpec(component: DiscoveredComponent): ComponentSpec {
  return { platform: component.platform, componentName: component.name, file: component.file, variantProps: [], props: [] };
}

/** Same as extractSpec with a prebuilt lookup (used when extracting many components). */
export function extractSpecWithLookup(
  component: DiscoveredComponent,
  file: SourceFile,
  lookup: TokenLookup,
  allFiles: readonly SourceFile[] = [file],
): ComponentSpec {
  try {
    const result = dispatch(component, file, lookup, allFiles);
    return { ...emptySpec(component), variantProps: result.variantProps, props: finalizeDrafts(component.file, result.drafts, result.pillFallback) };
  } catch {
    return emptySpec(component);
  }
}

/** Extracts the comparable spec of a component. Tokens of other platforms are ignored. Never throws. */
export function extractSpec(
  component: DiscoveredComponent,
  file: SourceFile,
  tokens: readonly CodeToken[],
  allFiles: readonly SourceFile[] = [file],
): ComponentSpec {
  try {
    const lookup = createTokenLookup(tokens.filter((t) => t.platform === component.platform));
    return extractSpecWithLookup(component, file, lookup, allFiles);
  } catch {
    return emptySpec(component);
  }
}

/** Returns new components with `spec` attached; components whose file is missing get an empty spec. */
export function attachSpecs(
  components: readonly DiscoveredComponent[],
  files: readonly SourceFile[],
  tokens: readonly CodeToken[],
): DiscoveredComponent[] {
  const byPath = new Map(files.map((f) => [f.path, f]));
  const lookups = new Map<string, TokenLookup>();
  const lookupFor = (platform: string): TokenLookup => {
    const existing = lookups.get(platform);
    if (existing) return existing;
    const created = createTokenLookup(tokens.filter((t) => t.platform === platform));
    lookups.set(platform, created);
    return created;
  };
  return components.map((c) => {
    const file = byPath.get(c.file);
    const spec = file ? extractSpecWithLookup(c, file, lookupFor(c.platform), files) : emptySpec(c);
    return { ...c, spec };
  });
}
