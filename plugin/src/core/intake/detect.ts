// Detects which UI stacks and which platform a set of source files belongs to.

import type { Platform, SourceFile, Stack } from '../../shared/types';

const STACK_ORDER: readonly Stack[] = ['swiftui', 'uikit', 'android-xml', 'react', 'tailwind', 'css', 'scss', 'css-modules'];

const SWIFTUI_IMPORT = /^\s*import\s+SwiftUI\b/m;
const SWIFT_VIEW_CONFORMANCE = /\b(?:struct|class|extension)\s+\w+\s*:\s*[^{]*?\bView\b/;
const UIKIT_IMPORT = /^\s*import\s+UIKit\b/m;
const ANDROID_RES_XML = /(?:^|\/)res\/(?:layout|values)[^/]*\/[^/]+\.xml$/i;
const ANY_RES_XML = /(?:^|\/)res\/[^/]+\/[^/]+\.xml$/i;
const JSX_CLOSING = /<\/[A-Za-z][\w.:-]*\s*>/;
const JSX_SELF_CLOSING = /<[A-Za-z][\w.:-]*(?:\s[^<>]*)?\/>/;
const JSX_FRAGMENT = /<>|<\/>/;
const TAILWIND_CONFIG = /(?:^|\/)tailwind\.config\.[cm]?[jt]s$/i;
const TAILWIND_CSS = /@import\s+["']tailwindcss|@tailwind\s+\w/;
const MODULE_STYLE = /\.module\.(?:css|scss|sass)$/i;

const ext = (path: string): string => {
  const base = path.split('/').pop() ?? '';
  const dot = base.lastIndexOf('.');
  return dot < 0 ? '' : base.slice(dot + 1).toLowerCase();
};

function hasJsx(content: string): boolean {
  return JSX_CLOSING.test(content) || JSX_SELF_CLOSING.test(content) || JSX_FRAGMENT.test(content);
}

function swiftStacks(file: SourceFile): Stack[] {
  const stacks: Stack[] = [];
  if (SWIFTUI_IMPORT.test(file.content) || SWIFT_VIEW_CONFORMANCE.test(file.content)) stacks.push('swiftui');
  if (UIKIT_IMPORT.test(file.content)) stacks.push('uikit');
  return stacks;
}

function styleStacks(file: SourceFile, extension: string): Stack[] {
  const stacks: Stack[] = [];
  if (TAILWIND_CSS.test(file.content)) stacks.push('tailwind');
  const isModule = MODULE_STYLE.test(file.path);
  if (extension === 'css' && !isModule) stacks.push('css');
  if (extension === 'scss' || extension === 'sass') stacks.push('scss');
  if (isModule) stacks.push('css-modules');
  return stacks;
}

function stacksForFile(file: SourceFile): Stack[] {
  const extension = ext(file.path);
  if (TAILWIND_CONFIG.test(file.path)) return ['tailwind'];
  switch (extension) {
    case 'swift':
      return swiftStacks(file);
    case 'xml':
      return ANDROID_RES_XML.test(file.path) ? ['android-xml'] : [];
    case 'tsx':
    case 'jsx':
      return hasJsx(file.content) ? ['react'] : [];
    case 'css':
    case 'scss':
    case 'sass':
      return styleStacks(file, extension);
    default:
      return [];
  }
}

/** All stacks present in the files, in canonical order. */
export function detectStacks(files: readonly SourceFile[]): Stack[] {
  const found = new Set<Stack>(files.flatMap(stacksForFile));
  return STACK_ORDER.filter((s) => found.has(s));
}

const WEB_EXT = new Set(['tsx', 'jsx', 'ts', 'js', 'mjs', 'cjs', 'css', 'scss', 'sass']);

function platformVote(path: string): Platform | null {
  const extension = ext(path);
  if (extension === 'swift' || path.endsWith('.colorset/Contents.json')) return 'ios';
  if (extension === 'xml') {
    const base = path.split('/').pop() ?? '';
    return ANY_RES_XML.test(path) || base === 'AndroidManifest.xml' ? 'android' : null;
  }
  return WEB_EXT.has(extension) ? 'web' : null;
}

/** Platform with the most matching files; null on ties or when nothing matches. */
export function detectPlatform(files: readonly SourceFile[]): Platform | null {
  const counts: Record<Platform, number> = { ios: 0, android: 0, web: 0 };
  const tally = files.reduce((acc, file) => {
    const vote = platformVote(file.path);
    return vote === null ? acc : { ...acc, [vote]: acc[vote] + 1 };
  }, counts);
  const ranked = (Object.entries(tally) as Array<[Platform, number]>).sort((a, b) => b[1] - a[1]);
  const [top, second] = ranked;
  if (top[1] === 0 || top[1] === second[1]) return null;
  return top[0];
}
