// Test helpers shared by the spec/code tests (not part of the runtime API).
import type { ComponentSpec, SpecField, SpecProp, SpecState } from '../../../shared/spec';
import type { CodeToken, DiscoveredComponent, Platform, ResolvedValue, Stack } from '../../../shared/types';
import { toHex } from '../../units/color';

export function tok(name: string, platform: Platform, value: ResolvedValue | undefined, qualifiers: readonly string[] = []): CodeToken {
  return { name, platform, kind: 'other', rawValue: '', file: 't', line: 1, qualifiers, source: 'css-vars', ...(value ? { value } : {}) };
}

export function color(r: number, g: number, b: number, a = 1): ResolvedValue {
  return { type: 'color', r, g, b, a };
}

export function dim(value: number, unit: 'px' | 'pt' | 'dp' | 'sp' | 'rem' | '%' | 'none' = 'px'): ResolvedValue {
  return { type: 'number', value, unit };
}

export function comp(name: string, platform: Platform, stack: Stack, file: string, line = 1): DiscoveredComponent {
  return { name, key: name.toLowerCase(), platform, stack, file, line, variantHints: [], tokenRefs: [] };
}

export function find(s: ComponentSpec, field: SpecField, state: SpecState = 'default', variant?: Record<string, string>): SpecProp | undefined {
  const key = JSON.stringify(variant ?? {});
  return s.props.find((p) => p.field === field && p.state === state && JSON.stringify(p.variant ?? {}) === key);
}

export function numOf(p: SpecProp | undefined): number | undefined {
  return p?.value?.type === 'number' ? p.value.value : undefined;
}

export function hexOf(p: SpecProp | undefined, alpha = false): string | undefined {
  return p?.value?.type === 'color' ? toHex(p.value, alpha) : undefined;
}

export function strOf(p: SpecProp | undefined): string | undefined {
  return p?.value?.type === 'string' ? p.value.value : undefined;
}
