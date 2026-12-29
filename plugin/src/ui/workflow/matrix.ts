// Which component is in which code folder and in Figma, and what is missing where (pure).
import type { FigmaComponentSummary } from '../../shared/types';
import type { MappingView, SourceView } from './builderTypes';
import { figmaName } from './selectors';

export interface MatrixRow {
  readonly id: string;
  readonly name: string;
  /** File per folder, in folder order; undefined when the folder does not have the component. */
  readonly files: readonly (string | undefined)[];
  /** Number of folders that have it. */
  readonly found: number;
  /** Name in Figma; undefined when Figma does not have it. */
  readonly figma?: string;
}

export interface ComponentMatrix {
  readonly folders: readonly { readonly id: string; readonly label: string }[];
  readonly rows: readonly MatrixRow[];
  /** Components by the number of folders that have them, from all folders down to one. */
  readonly tiers: readonly { readonly count: number; readonly names: readonly string[] }[];
  /** Per folder, components that another folder has. */
  readonly missing: readonly { readonly id: string; readonly label: string; readonly names: readonly string[] }[];
  readonly notInFigma: readonly string[];
  /** Figma components without code. */
  readonly onlyInFigma: readonly string[];
}

function rowOf(view: MappingView, folders: readonly SourceView[], known: ReadonlySet<string>): MatrixRow {
  const { id, name, figma } = view.mapping;
  const files = folders.map((f) => view.links.find((l) => l.source.id === f.id && l.component)?.component?.file);
  return { id, name, files, found: files.filter((f) => f !== undefined).length, ...(figma && known.has(figma.key) ? { figma: figmaName(figma) } : {}) };
}

export function componentMatrix(views: readonly MappingView[], sources: readonly SourceView[], figmaComponents: readonly FigmaComponentSummary[]): ComponentMatrix {
  const folders = sources.filter((s) => s.status === 'ready');
  const known = new Set(figmaComponents.map((c) => c.key));
  const rows = views.map((v) => rowOf(v, folders, known)).filter((r) => r.found > 0);
  const names = (keep: (row: MatrixRow) => boolean): string[] => rows.filter(keep).map((r) => r.name);
  const used = new Set(views.flatMap((v) => (v.mapping.figma ? [v.mapping.figma.key] : [])));
  return {
    folders: folders.map(({ id, label }) => ({ id, label })),
    rows,
    tiers: folders.map((_, i) => folders.length - i).map((count) => ({ count, names: names((r) => r.found === count) })),
    missing: folders.map(({ id, label }, i) => ({ id, label, names: names((r) => r.files[i] === undefined) })),
    notInFigma: names((r) => r.figma === undefined),
    onlyInFigma: figmaComponents.filter((c) => !used.has(c.key)).map(figmaName),
  };
}

/** "In all 4 folders", "In 3 folders", "In 1 folder". */
export const tierLabel = (count: number, folders: number): string =>
  (count === folders && folders > 1 ? `In all ${folders} folders` : `In ${count} ${count === 1 ? 'folder' : 'folders'}`);
