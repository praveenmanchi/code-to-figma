// Change-set export/import: JSON (round-trippable), Markdown review doc, recommendations CSV.
import type { ChangeSet } from '../../shared/spec';

export { parseChangeSet, type ParseResult } from './validate';
export { toMarkdown, type MarkdownOptions } from './markdown';
export { recommendationsCsv, type CsvRow } from './csv';

/** Pretty JSON. Binary data (never expected in a change set) is dropped rather than serialised as an index map. */
export function toJson(cs: ChangeSet): string {
  return JSON.stringify(cs, (_key, value: unknown) => (value instanceof Uint8Array || value instanceof Uint8ClampedArray ? undefined : value), 2);
}
