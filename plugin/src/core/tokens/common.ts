// Small helpers shared by the token parsers.
import type { DimensionUnit, ResolvedValue } from '../../shared/types';
import type { RGBA } from '../units/color';

/** Round to 4 decimals so floats from different sources compare cleanly. */
export function round4(v: number): number {
  return Math.round(v * 10000) / 10000;
}

export function colorValue(c: RGBA): ResolvedValue {
  return { type: 'color', r: round4(c.r), g: round4(c.g), b: round4(c.b), a: round4(c.a) };
}

export function numberValue(value: number, unit: DimensionUnit): ResolvedValue {
  return { type: 'number', value, unit };
}

export function stringValue(value: string): ResolvedValue {
  return { type: 'string', value };
}

export function aliasValue(ref: string): ResolvedValue {
  return { type: 'alias', ref };
}

/** 1-based line number of a character offset. */
export function lineOf(content: string, offset: number): number {
  let line = 1;
  const stop = Math.min(offset, content.length);
  for (let i = 0; i < stop; i++) if (content.charCodeAt(i) === 10) line++;
  return line;
}

/** Unique, order-preserving list. */
export function uniq<T>(items: readonly T[]): T[] {
  return Array.from(new Set(items));
}
