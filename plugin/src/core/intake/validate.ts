// Tiny defensive readers for untrusted JSON. They throw ValidationError, which callers catch at the boundary.

export class ValidationError extends Error {
  constructor(path: string, expected: string) {
    super(`${path} must be ${expected}`);
    this.name = 'ValidationError';
  }
}

export type Rec = Readonly<Record<string, unknown>>;

export function isRecord(value: unknown): value is Rec {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function record(value: unknown, path: string): Rec {
  if (!isRecord(value)) throw new ValidationError(path, 'an object');
  return value;
}

export function str(obj: Rec, key: string, path: string): string {
  const value = obj[key];
  if (typeof value !== 'string') throw new ValidationError(`${path}.${key}`, 'a string');
  return value;
}

export function finite(value: unknown, path: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new ValidationError(path, 'a finite number');
  return value;
}

export function count(obj: Rec, key: string, path: string): number {
  const value = obj[key];
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
    throw new ValidationError(`${path}.${key}`, 'a non-negative integer');
  }
  return value;
}

export function oneOf<T extends string>(value: unknown, allowed: readonly T[], path: string): T {
  const match = allowed.find((a) => a === value);
  if (match === undefined) throw new ValidationError(path, `one of ${allowed.join(', ')}`);
  return match;
}

export function list<T>(obj: Rec, key: string, path: string, item: (value: unknown, path: string) => T): T[] {
  const value = obj[key];
  const at = `${path}.${key}`;
  if (!Array.isArray(value)) throw new ValidationError(at, 'an array');
  return value.map((v: unknown, i) => item(v, `${at}[${i}]`));
}

export function stringItem(value: unknown, path: string): string {
  if (typeof value !== 'string') throw new ValidationError(path, 'a string');
  return value;
}
