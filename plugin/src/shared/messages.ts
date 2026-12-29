// Typed message contract between the UI iframe and the Figma main thread.
// Every request carries an id; the main thread answers with exactly one `response` message.

import type { CollectionSummary, DiagnosticResult, LocalLibrarySummary } from './types';
import type { ApplyResult, ChangeSet, FigmaComponentSpec, RenderResult, ReportPayload, VariableCatalog, VariantSelection } from './spec';

/** Where values are resolved: a Brand mode, plus overrides from a platform extension when it exists. Empty ids: the file has no collections. */
export interface ModeTarget {
  readonly collectionId: string;
  readonly modeId: string;
  readonly extensionCollectionId?: string;
}

export interface FigmaBranch {
  readonly id: string;
  readonly name: string;
  /** ISO date-time. */
  readonly createdAt: string;
}

export interface BranchList {
  readonly branches: readonly FigmaBranch[];
  /** Sample branches: an update changes nothing in Figma. */
  readonly simulated: boolean;
}

export interface BranchUpdate {
  readonly branchId: string;
  readonly changeSet: ChangeSet;
  readonly reportPage?: string;
}

export interface BranchUpdateResult extends ApplyResult {
  readonly branch: FigmaBranch;
}

export interface RequestMap {
  'storage:get': { req: { key: string }; res: unknown };
  'storage:set': { req: { key: string; value: unknown }; res: null };
  'storage:delete': { req: { key: string }; res: null };
  /** What was set up for the open file; null when nothing was. */
  'setup:get': { req: Record<string, never>; res: unknown };
  /** `unsaved`: it holds values the user has not updated yet, so it is kept longest. */
  'setup:set': { req: { value: unknown; unsaved?: boolean }; res: null };
  'library:local-summary': { req: Record<string, never>; res: LocalLibrarySummary };
  'library:create-extension': { req: { parentCollectionId: string; name: string }; res: CollectionSummary };
  'diagnostics:run': { req: { includeExtendProbe: boolean }; res: DiagnosticResult[] };
  'ui:resize': { req: { width: number; height: number }; res: { width: number; height: number } };
  /** All local variables with values and extension overrides (Plugin API mode). */
  'variables:catalog': { req: Record<string, never>; res: VariableCatalog };
  /** For each variable id, the names of the component sets / components that bind it. */
  'variables:usage': { req: { variableIds: readonly string[] }; res: Record<string, string[]> };
  /** Reads a local component (set) node: variant props and every comparable property per variant, resolved in the target. */
  'figma:inspect': { req: { nodeId: string; target: ModeTarget }; res: FigmaComponentSpec };
  /** Renders one variant of a local component in the target mode as PNG (2×). */
  'figma:render': { req: { nodeId: string; variant?: VariantSelection; target: ModeTarget }; res: RenderResult };
  /** Applies a change set inside one undo step. */
  'changeset:apply': { req: { changeSet: ChangeSet }; res: ApplyResult };
  /** Builds the audit report frame(s) on a page. */
  'report:place': { req: ReportPayload; res: { pageId: string; frameIds: string[]; /** Browser preview: nothing was added. */ simulated?: boolean } };
  /** Branches of the open file that variables can be updated on. */
  'branches:list': { req: Record<string, never>; res: BranchList };
  /** Applies a change set to a branch and, when asked, adds the report to one of its pages. */
  'branches:update': { req: BranchUpdate; res: BranchUpdateResult };
}

export type RequestType = keyof RequestMap;

export type UiRequest = {
  [K in RequestType]: { type: K; id: string; payload: RequestMap[K]['req'] };
}[RequestType];

export interface InitInfo {
  readonly fileName: string;
  readonly fileKey?: string;
  readonly editorType: string;
  readonly userName?: string;
  /** Pages of the file (for "Place report on page"). */
  readonly pages?: readonly { readonly id: string; readonly name: string }[];
}

export type MainMessage =
  | { type: 'response'; id: string; ok: true; data: unknown }
  | { type: 'response'; id: string; ok: false; error: string }
  | { type: 'init'; data: InitInfo };

/** Storage keys kept in figma.clientStorage (per user, per device). */
export const STORAGE_KEYS = {
  token: 'c2f.restToken',
  connection: 'c2f.connectionMode',
  libraries: 'c2f.libraries',
  codeIndex: 'c2f.codeIndex',
} as const;

export const UI_SIZE = {
  default: { width: 1280, height: 820 },
  min: { width: 400, height: 480 },
  max: { width: 1920, height: 1200 },
} as const;
