import type { ComponentGroup, DiscoveredComponent, Platform, SourceId } from '../../shared/types';

const KNOWN_PREFIXES: ReadonlySet<string> = new Set(['acme', 'ds', 'app']);
const LEADING_NOISE: ReadonlySet<string> = new Set(['view', 'layout', 'item']);
const SUFFIXES: ReadonlySet<string> = new Set(['view', 'component', 'cell', 'layout', 'widget']);
const VARIANT_WORDS: ReadonlySet<string> = new Set([
  'primary',
  'secondary',
  'tertiary',
  'outline',
  'outlined',
  'filled',
  'ghost',
  'default',
  'destructive',
  'danger',
  'small',
  'medium',
  'large',
]);
const WORD_SYNONYMS: Readonly<Record<string, string>> = { btn: 'button' };
const JOINED_SYNONYMS: Readonly<Record<string, string>> = {
  switch: 'toggle',
  toggleswitch: 'toggle',
  input: 'textfield',
  inputfield: 'textfield',
  edittext: 'textfield',
  textinput: 'textfield',
  textfield: 'textfield',
  listrow: 'listitem',
  btn: 'button',
};
const PLATFORM_NAME_PRIORITY: readonly Platform[] = ['web', 'ios', 'android'];

function splitWords(name: string): string[] {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .split(/[^A-Za-z0-9]+/)
    .filter((w) => w.length > 0);
}

function dropPrefix(words: readonly string[]): string[] {
  if (words.length < 2) return [...words];
  const first = words[0];
  const isAcronym = /^[A-Z]{2,3}$/.test(first);
  return isAcronym || KNOWN_PREFIXES.has(first.toLowerCase()) ? words.slice(1) : [...words];
}

function stripWhile(words: readonly string[], set: ReadonlySet<string>, fromEnd: boolean): string[] {
  let out = [...words];
  while (out.length > 1) {
    const candidate = fromEnd ? out[out.length - 1] : out[0];
    if (!set.has(candidate)) break;
    out = fromEnd ? out.slice(0, -1) : out.slice(1);
  }
  return out;
}

/** Normalises a component name so the same component can be matched across platforms. */
export function normalizeComponentName(name: string): string {
  const raw = dropPrefix(splitWords(name));
  const lower = raw.map((w) => WORD_SYNONYMS[w.toLowerCase()] ?? w.toLowerCase());
  const noLeading = stripWhile(lower, LEADING_NOISE, false);
  const noSuffix = stripWhile(noLeading, SUFFIXES, true);
  const noVariant = stripWhile(stripWhile(noSuffix, VARIANT_WORDS, false), VARIANT_WORDS, true);
  const joined = noVariant.join('');
  return JOINED_SYNONYMS[joined] ?? joined;
}

/** Fallback display name of a key: "cardheader" → "Cardheader". */
export function titleCase(key: string): string {
  return key.length === 0 ? key : key[0].toUpperCase() + key.slice(1);
}

/** Display name for a key: a component named exactly like it, else the key in the code's own casing. Web, iOS, Android. */
function displayNameFor(key: string, components: readonly DiscoveredComponent[]): string {
  const byPriority = PLATFORM_NAME_PRIORITY.flatMap((p) => components.filter((c) => c.platform === p));
  const plain = byPriority.filter((c) => /^[A-Za-z0-9]+$/.test(c.name));
  // Not an Android file name such as "chip": titleCase below reads better.
  const exact = plain.find((c) => c.name.toLowerCase() === key && /^[A-Z]/.test(c.name));
  if (exact) return exact.name;
  // Keep the code's own casing when a name contains the key, e.g. "TextFieldView" → "TextField".
  for (const c of plain) {
    const at = c.name.toLowerCase().indexOf(key);
    const slice = at >= 0 ? c.name.slice(at, at + key.length) : '';
    if (/^[A-Z]/.test(slice)) return slice;
  }
  return titleCase(key);
}

/** Groups discovered components by normalised key; most cross-platform groups first. */
export function groupComponents(components: readonly DiscoveredComponent[]): ComponentGroup[] {
  const byKey = new Map<string, Partial<Record<Platform, DiscoveredComponent>>>();
  for (const c of components) {
    if (c.key.length === 0) continue;
    const existing = byKey.get(c.key) ?? {};
    if (!existing[c.platform]) byKey.set(c.key, { ...existing, [c.platform]: c });
  }
  const groups = [...byKey.entries()].map(([key, byPlatform]) => ({
    key,
    displayName: displayNameFor(key, Object.values(byPlatform)),
    byPlatform,
  }));
  return groups.sort((a, b) => {
    const diff = Object.keys(b.byPlatform).length - Object.keys(a.byPlatform).length;
    return diff !== 0 ? diff : a.displayName.localeCompare(b.displayName);
  });
}

/** Components of one normalised name across code sources. A source can hold several (all are listed, in scan order). */
export interface SourceComponentGroup {
  readonly key: string;
  readonly displayName: string;
  readonly bySource: ReadonlyMap<SourceId, readonly DiscoveredComponent[]>;
}

/** Groups the components of several sources (two may share a platform) by key; groups found in most sources first. */
export function groupComponentsBySource(
  sources: readonly { readonly id: SourceId; readonly components: readonly DiscoveredComponent[] }[],
): SourceComponentGroup[] {
  const byKey = new Map<string, Map<SourceId, DiscoveredComponent[]>>();
  for (const { id, components } of sources) {
    for (const c of components) {
      if (c.key.length === 0) continue;
      const group = byKey.get(c.key) ?? new Map<SourceId, DiscoveredComponent[]>();
      byKey.set(c.key, group.set(id, [...(group.get(id) ?? []), c]));
    }
  }
  return [...byKey.entries()]
    .map(([key, bySource]) => ({ key, displayName: displayNameFor(key, [...bySource.values()].flat()), bySource }))
    .sort((a, b) => b.bySource.size - a.bySource.size || a.displayName.localeCompare(b.displayName));
}
