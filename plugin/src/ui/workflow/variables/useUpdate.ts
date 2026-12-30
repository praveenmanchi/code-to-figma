// Writing the edits of the open component to a branch, and what the result screens and the report say about it.
import { useCallback, useState } from 'react';
import type { BranchList } from '../../../shared/messages';
import type { Bridge } from '../../bridge';
import type { Loadable, MappingView } from '../builderTypes';
import { errorText, failed, IDLE, LOADING, ready, valueOf } from '../loadable';
import { figmaName } from '../selectors';
import { changeSetOf } from './edits';
import type { Edits } from './pending';
import type { UpdateRequest, UpdateSummary, VariableEdit, VariablesApi, VariablesView } from './types';
import type { OpenView } from './useOpenView';
import type { StoredEdits } from './useStoredEdits';
import type { VariablesDeps } from './useVariablesApi';

const UPDATE_TIMEOUT_MS = 120_000;
const NO_EDITS: Edits = {};

function useBranches(bridge: Bridge) {
  const [branches, setBranches] = useState<Loadable<BranchList>>(IDLE);
  const loadBranches = useCallback(() => {
    setBranches(LOADING);
    bridge.request('branches:list', {}).then((list) => setBranches(ready(list)), (e: unknown) => setBranches(failed(errorText(e))));
  }, [bridge]);
  return { branches, loadBranches };
}

export interface UpdateContext extends Pick<StoredEdits, 'replace'> {
  readonly opened: OpenView;
  readonly mapping?: MappingView;
  readonly openKey: string;
  /** The edits as they are stored, also those that do not apply now. */
  readonly stored: Edits;
  /** Those that apply, in the order of the folders. */
  readonly listed: readonly VariableEdit[];
  readonly fileName: string;
  readonly collectionName: string;
}

export interface UpdateApi extends Pick<VariablesApi, 'branches' | 'loadBranches' | 'draft' | 'updating' | 'updateError' | 'updated' | 'update'> {
  /** Forgets the last update. */
  clear(): void;
}

type Sent = Pick<UpdateSummary, 'branch' | 'updatedAt' | 'reportPage'>;

function summaryOf({ opened: { fills, coverage }, listed, fileName, collectionName }: UpdateContext, { mapping }: MappingView, view: VariablesView, simulated: boolean, sent: Sent): UpdateSummary {
  return {
    componentName: mapping.name, figmaName: mapping.figma ? figmaName(mapping.figma) : mapping.name,
    fileName, collectionName, simulated, edits: listed, view, fills, coverage: coverage(), ...sent,
  };
}

/** Sends the changes; fails when any of them was not made. */
async function send({ state, bridge, catalogState: { catalog } }: VariablesDeps, { opened, fileName }: UpdateContext, { branchId, reportPage }: UpdateRequest, createdAt: string) {
  if (!catalog) throw new Error('The variables are not read yet.');
  const fileKey = state.connection === 'library' ? state.local?.fileKey : state.variablesFileKey;
  const changeSet = changeSetOf({ edits: Object.values(opened.edits), fills: opened.fills, catalog, fileName, ...(fileKey ? { fileKey } : {}), pairs: opened.pairs.map((p) => p.id), createdAt });
  const result = await bridge.request('branches:update', { branchId, changeSet, ...(reportPage ? { reportPage } : {}) }, UPDATE_TIMEOUT_MS);
  if (result.skipped.length > 0) throw new Error(`${result.skipped.length} of ${changeSet.ops.length} changes were not made: ${result.skipped[0].reason}`);
  return result;
}

/** Only what was sent is done: a value changed during the update is a new edit. */
function forgetSent({ opened: { edits, hidden }, stored, openKey, replace }: UpdateContext): void {
  const waiting = new Set(Object.values(hidden));
  const sent = new Set([...Object.values(stored).filter((e) => !waiting.has(e)), ...Object.values(edits)]);
  replace((all) => ({ ...all, [openKey]: Object.fromEntries(Object.entries(all[openKey] ?? NO_EDITS).filter(([, e]) => !sent.has(e))) }));
}

export function useUpdate(deps: VariablesDeps, context: UpdateContext): UpdateApi {
  const { bridge, dispatch, onApplied, catalogState } = deps;
  const [updated, setUpdated] = useState<UpdateSummary>();
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string>();
  const { branches, loadBranches } = useBranches(bridge);
  const { mapping, opened } = context;
  const current = valueOf(opened.view);
  const simulated = valueOf(branches)?.simulated ?? false;

  const update = async (request: UpdateRequest): Promise<boolean> => {
    if (!catalogState.catalog || !current || !mapping || updating) return false;
    setUpdating(true);
    setUpdateError(undefined);
    try {
      const updatedAt = new Date().toISOString();
      const result = await send(deps, context, request, updatedAt);
      setUpdated(summaryOf(context, mapping, current, simulated, { branch: result.branch.name, updatedAt, ...(request.reportPage ? { reportPage: request.reportPage } : {}) }));
      forgetSent(context);
      dispatch({ type: 'applied', createdIds: result.createdIds });
      onApplied();
      return true;
    } catch (e: unknown) {
      setUpdateError(errorText(e));
      return false;
    } finally {
      setUpdating(false);
    }
  };

  return {
    branches, updating, update,
    ...(updateError !== undefined ? { updateError } : {}),
    ...(updated ? { updated } : {}),
    clear: () => setUpdated(undefined),
    loadBranches: () => { setUpdateError(undefined); loadBranches(); },
    draft: (request) => (current && mapping ? summaryOf(context, mapping, current, simulated, { ...request, updatedAt: new Date().toISOString() }) : undefined),
  };
}
