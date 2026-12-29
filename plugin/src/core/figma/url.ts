// Parse Figma file URLs (or bare file keys) into a file key, optional node id and file kind.

export type FigmaUrlKind = 'design' | 'file' | 'board' | 'proto' | 'make';

export interface ParsedFigmaUrl {
  readonly fileKey: string;
  readonly nodeId?: string;
  readonly kind: FigmaUrlKind;
}

const KINDS: readonly FigmaUrlKind[] = ['design', 'file', 'board', 'proto', 'make'];
const BARE_KEY = /^[A-Za-z0-9]{22,128}$/;
const PATH_KEY = /^[A-Za-z0-9]{1,128}$/;
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i;

function toUrl(input: string): URL | null {
  const withScheme = HAS_SCHEME.test(input) ? input : `https://${input}`;
  try {
    return new URL(withScheme);
  } catch {
    return null;
  }
}

function isFigmaHost(host: string): boolean {
  const h = host.toLowerCase();
  return h === 'figma.com' || h.endsWith('.figma.com');
}

function isKind(segment: string | undefined): segment is FigmaUrlKind {
  return segment !== undefined && (KINDS as readonly string[]).includes(segment);
}

function normalizeNodeId(raw: string | null): string | undefined {
  if (raw === null) return undefined;
  const trimmed = raw.trim();
  return trimmed === '' ? undefined : trimmed.replace(/-/g, ':');
}

function keyFromSegments(segments: readonly string[]): string | null {
  const key = segments[1];
  if (key === undefined || !PATH_KEY.test(key)) return null;
  if (segments[2] !== 'branch') return key;
  const branchKey = segments[3];
  return branchKey !== undefined && PATH_KEY.test(branchKey) ? branchKey : null;
}

/** Returns null for anything that is not a recognisable Figma file URL or bare key. */
export function parseFigmaUrl(input: string): ParsedFigmaUrl | null {
  if (typeof input !== 'string') return null;
  const trimmed = input.trim();
  if (trimmed === '') return null;
  if (BARE_KEY.test(trimmed)) return { fileKey: trimmed, kind: 'design' };

  const url = toUrl(trimmed);
  if (url === null || (url.protocol !== 'https:' && url.protocol !== 'http:')) return null;
  if (!isFigmaHost(url.hostname)) return null;

  const segments = url.pathname.split('/').filter((s) => s !== '');
  const kind = segments[0];
  if (!isKind(kind)) return null;
  const fileKey = keyFromSegments(segments);
  if (fileKey === null) return null;

  const nodeId = normalizeNodeId(url.searchParams.get('node-id'));
  return nodeId === undefined ? { fileKey, kind } : { fileKey, nodeId, kind };
}
