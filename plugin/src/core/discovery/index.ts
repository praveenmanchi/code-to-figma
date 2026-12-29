import type { DiscoveredComponent, ParseIssue, Platform, SourceFile } from '../../shared/types';
import * as android from './androidXml';
import * as swift from './swift';
import * as web from './web';

export { groupComponents, normalizeComponentName } from './group';

export interface DiscoveryResult {
  readonly components: DiscoveredComponent[];
  readonly issues: ParseIssue[];
}

interface FileResult {
  readonly components: readonly DiscoveredComponent[];
  readonly issue?: ParseIssue;
}

const SKIPPED_WEB_RE = /\.(d\.ts|test\.[jt]sx?|spec\.[jt]sx?|stories\.[jt]sx?)$/i;
const JSX_EXT_RE = /\.(tsx|jsx)$/i;
const SCRIPT_EXT_RE = /\.(ts|js|mjs|cjs)$/i;
const ANDROID_RES_RE = /(?:^|\/)res\/[^/]+\/[^/]+\.xml$/i;

function isWebCandidate(file: SourceFile): boolean {
  if (SKIPPED_WEB_RE.test(file.path)) return false;
  if (JSX_EXT_RE.test(file.path)) return true;
  return SCRIPT_EXT_RE.test(file.path) && file.content.includes('<');
}

function discoverFile(platform: Platform, file: SourceFile): FileResult {
  if (platform === 'ios') return { components: /\.swift$/i.test(file.path) ? swift.discoverSwiftComponents(file) : [] };
  if (platform === 'android') {
    return { components: ANDROID_RES_RE.test(file.path) ? android.discoverAndroidComponents(file) : [] };
  }
  return isWebCandidate(file) ? web.discoverWebComponentsDetailed(file) : { components: [] };
}

function failureIssue(file: SourceFile, err: unknown): ParseIssue {
  const reason = err instanceof Error ? err.message : 'unknown error';
  return { file: file.path, message: `Component discovery failed: ${reason}`, severity: 'error' };
}

/** Runs the platform's discoverer over every relevant file; per-file failures become issues. */
export function discoverComponents(platform: Platform, files: readonly SourceFile[]): DiscoveryResult {
  const seen = new Set<string>();
  const components: DiscoveredComponent[] = [];
  const issues: ParseIssue[] = [];
  for (const file of files) {
    let result: FileResult;
    try {
      result = discoverFile(platform, file);
    } catch (err: unknown) {
      issues.push(failureIssue(file, err));
      continue;
    }
    if (result.issue) issues.push(result.issue);
    for (const c of result.components) {
      const id = `${c.platform}\u0000${c.name}\u0000${c.file}`;
      if (seen.has(id)) continue;
      seen.add(id);
      components.push(c);
    }
  }
  return { components, issues };
}
