// Validators that rebuild PlatformIndex pieces from untrusted JSON (component-index.json).

import {
  PLATFORMS,
  type CodeToken,
  type DimensionUnit,
  type DiscoveredComponent,
  type ParseIssue,
  type Platform,
  type PlatformIndex,
  type ResolvedValue,
  type Stack,
  type TokenFileSummary,
  type TokenKind,
  type TokenSourceFormat,
} from '../../shared/types';
import { count, finite, list, oneOf, record, str, stringItem, ValidationError } from './validate';

export const STACKS: readonly Stack[] = ['swiftui', 'uikit', 'android-xml', 'react', 'tailwind', 'css', 'scss', 'css-modules'];
const KINDS: readonly TokenKind[] = ['color', 'dimension', 'typography', 'opacity', 'other'];
const UNITS: readonly DimensionUnit[] = ['px', 'pt', 'dp', 'sp', 'rem', 'em', '%', 'none'];
const SOURCES: readonly TokenSourceFormat[] = [
  'xcassets',
  'swift',
  'android-colors',
  'android-dimens',
  'android-styles',
  'css-vars',
  'scss-vars',
  'tailwind-v4-theme',
  'tailwind-v3-config',
];
const SEVERITIES: readonly ParseIssue['severity'][] = ['warning', 'error'];

function component(value: unknown, path: string): DiscoveredComponent {
  const o = record(value, path);
  return {
    name: str(o, 'name', path),
    key: str(o, 'key', path),
    platform: oneOf(o.platform, PLATFORMS, `${path}.platform`),
    stack: oneOf(o.stack, STACKS, `${path}.stack`),
    file: str(o, 'file', path),
    line: count(o, 'line', path),
    variantHints: list(o, 'variantHints', path, stringItem),
    tokenRefs: list(o, 'tokenRefs', path, stringItem),
  };
}

export function resolvedValue(value: unknown, path: string): ResolvedValue {
  const o = record(value, path);
  const type = oneOf(o.type, ['color', 'number', 'string', 'alias'] as const, `${path}.type`);
  switch (type) {
    case 'color':
      return {
        type,
        r: finite(o.r, `${path}.r`),
        g: finite(o.g, `${path}.g`),
        b: finite(o.b, `${path}.b`),
        a: finite(o.a, `${path}.a`),
      };
    case 'number':
      return { type, value: finite(o.value, `${path}.value`), unit: oneOf(o.unit, UNITS, `${path}.unit`) };
    case 'string':
      return { type, value: str(o, 'value', path) };
    case 'alias':
      return { type, ref: str(o, 'ref', path) };
  }
}

function token(value: unknown, path: string): CodeToken {
  const o = record(value, path);
  const base = {
    name: str(o, 'name', path),
    platform: oneOf(o.platform, PLATFORMS, `${path}.platform`),
    kind: oneOf(o.kind, KINDS, `${path}.kind`),
    rawValue: str(o, 'rawValue', path),
    file: str(o, 'file', path),
    line: count(o, 'line', path),
    qualifiers: list(o, 'qualifiers', path, stringItem),
    source: oneOf(o.source, SOURCES, `${path}.source`),
  };
  return 'value' in o ? { ...base, value: resolvedValue(o.value, `${path}.value`) } : base;
}

function tokenFile(value: unknown, path: string): TokenFileSummary {
  const o = record(value, path);
  return { path: str(o, 'path', path), format: oneOf(o.format, SOURCES, `${path}.format`), count: count(o, 'count', path) };
}

function issue(value: unknown, path: string): ParseIssue {
  const o = record(value, path);
  const base = {
    file: str(o, 'file', path),
    message: str(o, 'message', path),
    severity: oneOf(o.severity, SEVERITIES, `${path}.severity`),
  };
  return 'line' in o ? { ...base, line: count(o, 'line', path) } : base;
}

export function platformIndex(value: unknown, expected: Platform, path: string): PlatformIndex {
  const o = record(value, path);
  if (o.platform !== expected) throw new ValidationError(`${path}.platform`, `"${expected}"`);
  return {
    platform: expected,
    rootLabel: str(o, 'rootLabel', path),
    fileCount: count(o, 'fileCount', path),
    stacks: list(o, 'stacks', path, (v, p) => oneOf(v, STACKS, p)),
    components: list(o, 'components', path, component),
    tokens: list(o, 'tokens', path, token),
    tokenFiles: list(o, 'tokenFiles', path, tokenFile),
    issues: list(o, 'issues', path, issue),
  };
}
