// Defensive checks on a ReportPayload before anything is drawn. Pure.
import type { ReportPayload } from '../../shared/spec';

const isRecord = (v: unknown): v is Readonly<Record<string, unknown>> => typeof v === 'object' && v !== null && !Array.isArray(v);

function checkItem(item: unknown, index: number): void {
  const where = `Report item ${index + 1}`;
  if (!isRecord(item)) throw new Error(`${where} is not an object.`);
  for (const key of ['title', 'codeLabel', 'figmaLabel', 'targetLabel', 'source']) {
    if (typeof item[key] !== 'string') throw new Error(`${where}: "${key}" must be text.`);
  }
  if (!isRecord(item.counts)) throw new Error(`${where}: counts are missing.`);
  if (!Array.isArray(item.rows)) throw new Error(`${where}: rows are missing.`);
  checkSnippets(item.snippets, where);
}

function checkSnippets(snippets: unknown, where: string): void {
  if (snippets === undefined) return;
  if (!Array.isArray(snippets)) throw new Error(`${where}: code snippets must be a list.`);
  snippets.forEach((s: unknown, i: number) => {
    if (!isRecord(s) || typeof s.label !== 'string' || typeof s.code !== 'string') {
      throw new Error(`${where}: code snippet ${i + 1} needs a label and code text.`);
    }
  });
}

const isText = (v: unknown): boolean => typeof v === 'string';
const isSize = (v: unknown): boolean => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const optional = (v: unknown, ok: (value: unknown) => boolean): boolean => v === undefined || ok(v);
const listOf = (ok: (value: unknown) => boolean) => (v: unknown): boolean => Array.isArray(v) && v.every(ok);

const isStat = (v: unknown): boolean => isRecord(v) && isText(v.label) && isText(v.value);
const isPicture = (v: unknown): boolean => isRecord(v) && isText(v.label) && isSize(v.width) && isSize(v.height) && optional(v.png, (p) => p instanceof Uint8Array);
const isGallery = (v: unknown): boolean => isRecord(v) && isText(v.title) && listOf(listOf(isPicture))(v.rows);
const isCell = (v: unknown): boolean => isRecord(v) && isText(v.text) && optional(v.sub, isText) && optional(v.color, isText);
const isTable = (v: unknown): boolean => isRecord(v) && isText(v.title) && listOf(isText)(v.columns) && listOf(listOf(isCell))(v.rows);

function checkFrames(frames: unknown): number {
  if (frames === undefined) return 0;
  if (!Array.isArray(frames)) throw new Error('The report frames must be a list.');
  frames.forEach((f: unknown, i) => {
    const ok = isRecord(f) && isText(f.title) && optional(f.subtitle, isText) && optional(f.stats, listOf(isStat)) && optional(f.galleries, listOf(isGallery)) && optional(f.tables, listOf(isTable));
    if (!ok) throw new Error(`Report frame ${i + 1} is not valid.`);
  });
  return frames.length;
}

/** The last message of a report that was stopped: nothing to add, only the undo step of the frames before it to end. */
export const endsReport = ({ frames, items, options }: ReportPayload): boolean => frames?.length === 0 && items.length === 0 && !options.more && (options.placedIds?.length ?? 0) > 0 && options.pageId !== undefined;

export function parseReportPayload(input: unknown): ReportPayload {
  if (!isRecord(input)) throw new Error('The report request is not a valid object.');
  const options = input.options;
  if (!isRecord(options)) throw new Error('The report request has no options.');
  if (options.layout !== 'per-component' && options.layout !== 'single') throw new Error('Unknown report layout.');
  if (options.pageId !== undefined && typeof options.pageId !== 'string') throw new Error('The report page id is invalid.');
  if (options.placedIds !== undefined && !listOf(isText)(options.placedIds)) throw new Error('The list of placed frames is invalid.');
  if (!Array.isArray(input.items)) throw new Error('The report request has no items.');
  if (!Array.isArray(input.unmatched) || input.unmatched.some((n) => typeof n !== 'string')) {
    throw new Error('The unmatched list must be a list of names.');
  }
  input.items.forEach((item: unknown, i: number) => checkItem(item, i));
  if (checkFrames(input.frames) + input.items.length === 0 && !endsReport(input as unknown as ReportPayload) && !(options.unmatched === true && input.unmatched.length > 0)) {
    throw new Error('There is nothing to put in the report.');
  }
  return input as unknown as ReportPayload;
}
