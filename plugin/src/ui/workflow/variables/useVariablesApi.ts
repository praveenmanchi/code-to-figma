// Variables screen: the open component's comparison, its edits, and updating a branch with them.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Dispatch } from 'react';
import type { BranchList } from '../../../shared/messages';
import type { ComponentPair } from '../../../shared/spec';
import type { Bridge } from '../../bridge';
import type { Action, AppState } from '../../state/reducer';
import type { Loadable, MappingBuilderApi } from '../builderTypes';
import { errorText, failed, IDLE, LOADING, ready, valueOf } from '../loadable';
import { codeComponent, figmaName } from '../selectors';
import { modeTargetOf, targetCollectionName } from '../target';
import type { CatalogState } from '../useCatalog';
import type { SpecCache } from '../useSpecs';
import { changeSetOf, editValue, editVariable, matchAll, queryFor, slotType } from './edits';
import { pickerList } from './picker';
import { attachEdits } from './attach';
import type { Attached } from './attach';
import { changePreviews } from './changes';
import { editsKeyOf, withPending } from './pending';
import type { Edits } from './pending';
import { inventoryOf } from './inventory';
import { inFolderOrder } from './order';
import { buildView } from './rows';
import type { ViewInput } from './rows';
import type { PickerList, PreviewLayout, UpdateRequest, UpdateSummary, VariableEdit, VariablesApi, VariablesView } from './types';
import { parseCustom, storedAs } from './values';

const VARIABLES_STEP = 4;
const UPDATE_TIMEOUT_MS = 120_000;
const NO_EDITS: Edits = {};
const NO_OPTIONS: PickerList = { closest: [], all: [] };

export interface VariablesDeps {
  readonly state: AppState;
  readonly dispatch: Dispatch<Action>;
  readonly bridge: Bridge;
  readonly pairs: readonly ComponentPair[];
  readonly catalogState: CatalogState;
  readonly specs: SpecCache;
  readonly builder: MappingBuilderApi;
  /** Forgets everything read from Figma. */
  readonly onApplied: () => void;
}

type ById<T> = Readonly<Record<string, T>>;

/** The previous array while its entries are the same, so that it can be a dependency. */
function useStable<T>(list: readonly T[]): readonly T[] {
  const last = useRef(list);
  if (list.length !== last.current.length || list.some((v, i) => v !== last.current[i])) last.current = list;
  return last.current;
}

/** Worked out the first time it is asked for. */
function lazy<T>(make: () => T): () => T {
  let made: { readonly value: T } | undefined;
  return () => {
    made ??= { value: make() };
    return made.value;
  };
}

/** What the open component is compared with; edits come from attachEdits, not from here. */
type OpenInput = Omit<ViewInput, 'edits'>;

/** Figma and code of the open component, read when the Variables screen needs them. */
function useOpenInput({ state, pairs: allPairs, catalogState, specs }: VariablesDeps, mappingId: string | undefined) {
  const { catalog, status } = catalogState;
  const pairs = useMemo(() => allPairs.filter((p) => p.mappingId === mappingId), [allPairs, mappingId]);
  const loaded = useStable(pairs.map((p) => specs.get(p.figma.key, modeTargetOf(p.target))));

  useEffect(() => {
    if (state.step < VARIABLES_STEP) return;
    pairs.forEach((p, i) => {
      if (loaded[i].status === 'idle') void specs.ensure(p.figma, modeTargetOf(p.target)).catch(() => undefined); // kept in the cache
    });
  });

  const input = useMemo((): Loadable<OpenInput> => {
    if (pairs.length === 0) return IDLE;
    if (status.status === 'error') return failed(status.error);
    const error = loaded.find((l) => l.status === 'error');
    if (error?.status === 'error') return failed(error.error);
    const name = state.mappings.find((m) => m.id === mappingId)?.name ?? '';
    const columns = pairs.flatMap((pair, i) => {
      const spec = valueOf(loaded[i]);
      const component = codeComponent(state, pair);
      return spec ? [{ pair, spec, ...(component ? { component } : {}) }] : [];
    });
    if (!catalog || columns.length < pairs.length) return LOADING;
    return ready({ name, columns, catalog });
  }, [pairs, status, catalog, state.sources, state.mappings, mappingId, loaded]);
  return { pairs, input };
}

/** The comparison with the stored edits that apply to it. */
function useOpenView(deps: VariablesDeps, mappingId: string | undefined, stored: Edits, variantId: string | undefined) {
  const { pairs, input } = useOpenInput(deps, mappingId);
  // Without the variant, so that looking at another one does not read everything again.
  const all = valueOf(input);
  const open = useMemo(() => all && { ...all, ...(variantId !== undefined ? { variantId } : {}) }, [all, variantId]);
  const { edits, hidden } = useMemo((): Attached => (open ? attachEdits({ ...open, edits: stored }) : { edits: NO_EDITS, hidden: stored }), [open, stored]);
  const show = useCallback((e: Edits, variant?: string): VariablesView | undefined => open && buildView({ ...open, edits: e, ...(variant !== undefined ? { variantId: variant } : {}) }), [open]);
  const view = useMemo((): Loadable<VariablesView> => {
    if (input.status !== 'ready') return input;
    const built = show(edits);
    return built ? ready(built) : IDLE;
  }, [input, show, edits]);
  const inventory = useMemo(() => lazy(() => all && inventoryOf(all)), [all]);
  return { pairs, edits, hidden, view, show, inventory };
}

function useBranches(bridge: Bridge) {
  const [branches, setBranches] = useState<Loadable<BranchList>>(IDLE);
  const loadBranches = useCallback(() => {
    setBranches(LOADING);
    bridge.request('branches:list', {}).then((list) => setBranches(ready(list)), (e: unknown) => setBranches(failed(errorText(e))));
  }, [bridge]);
  return { branches, loadBranches };
}

export function useVariablesApi(deps: VariablesDeps): VariablesApi {
  const { state, dispatch, bridge, catalogState, builder, specs, onApplied } = deps;
  const { catalog, collections } = catalogState;
  const [mappingId, setMappingId] = useState<string>();
  const [allEdits, setAllEdits] = useState<ById<Edits>>({});
  const [variants, setVariants] = useState<ById<string>>({});
  const [layout, setLayout] = useState<PreviewLayout>('mode');
  const [updated, setUpdated] = useState<UpdateSummary>();
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string>();
  const { branches, loadBranches } = useBranches(bridge);

  const mapping = builder.mappings.find((m) => m.mapping.id === mappingId);
  const openKey = mappingId ? editsKeyOf(state, mappingId, mapping?.mapping.figma?.key) : '';
  const stored = allEdits[openKey] ?? NO_EDITS;
  const { pairs, edits, hidden, view, show, inventory } = useOpenView(deps, mappingId, stored, variants[openKey]);
  const current = valueOf(view);
  const editList = useMemo<readonly VariableEdit[]>(() => Object.values(edits), [edits]);
  const listed = useMemo(() => inFolderOrder(editList, pairs.map((p) => p.target)), [editList, pairs]);
  const setEdits = (next: Edits): void => {
    if (mappingId) setAllEdits((all) => ({ ...all, [openKey]: { ...hidden, ...next } }));
  };
  const fileName = (state.connection === 'library' ? state.local?.fileName : state.libraries.find((l) => l.key === state.variablesFileKey)?.name) ?? '';
  const collectionName = pairs[0] ? targetCollectionName(pairs[0].target, collections) : '';

  const summaryOf = (view: VariablesView, now: NonNullable<typeof mapping>, sent: Pick<UpdateSummary, 'branch' | 'updatedAt' | 'reportPage'>): UpdateSummary => ({
    componentName: now.mapping.name, figmaName: now.mapping.figma ? figmaName(now.mapping.figma) : now.mapping.name,
    fileName, collectionName, simulated: valueOf(branches)?.simulated ?? false, edits: listed, view, ...sent,
  });

  const update = async ({ branchId, reportPage }: UpdateRequest): Promise<boolean> => {
    if (!catalog || !current || !mapping || updating) return false;
    setUpdating(true);
    setUpdateError(undefined);
    try {
      const updatedAt = new Date().toISOString();
      const fileKey = state.connection === 'library' ? state.local?.fileKey : state.variablesFileKey;
      const changeSet = changeSetOf({ edits: editList, catalog, fileName, ...(fileKey ? { fileKey } : {}), pairs: pairs.map((p) => p.id), createdAt: updatedAt });
      const result = await bridge.request('branches:update', { branchId, changeSet, ...(reportPage ? { reportPage } : {}) }, UPDATE_TIMEOUT_MS);
      if (result.skipped.length > 0) throw new Error(`${result.skipped.length} of ${changeSet.ops.length} changes were not made: ${result.skipped[0].reason}`);
      setUpdated(summaryOf(current, mapping, { branch: result.branch.name, updatedAt, ...(reportPage ? { reportPage } : {}) }));
      // Only what was sent is done: a value changed during the update is a new edit.
      const waiting = new Set(Object.values(hidden));
      const sent = new Set([...Object.values(stored).filter((e) => !waiting.has(e)), ...editList]);
      setAllEdits((all) => ({ ...all, [openKey]: Object.fromEntries(Object.entries(all[openKey] ?? NO_EDITS).filter(([, e]) => !sent.has(e))) }));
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
    ...(mapping ? { mapping } : {}),
    view, fileName, collectionName, edits: listed, branches, updating,
    ...(updateError !== undefined ? { updateError } : {}),
    ...(updated ? { updated } : {}),
    allEdits, restore: setAllEdits,
    open: (id) => {
      setMappingId(id);
      setUpdated(undefined);
      builder.focus(id);
      builder.setSelected([id], true);
    },
    retry: () => {
      if (catalogState.status.status === 'error') catalogState.reload();
      pairs.forEach((p) => { void specs.ensure(p.figma, modeTargetOf(p.target)).catch(() => undefined); });
    },
    setVariant: (id) => { if (mappingId) setVariants((v) => ({ ...v, [openKey]: id })); },
    layout, setLayout,
    changePreviews: () => (current ? changePreviews(current, edits, show) : []),
    inventory,
    draft: (request) => (current && mapping ? summaryOf(current, mapping, { ...request, updatedAt: new Date().toISOString() }) : undefined),
    options: (row, cell) => {
      const column = current?.columns.find((c) => c.id === cell.columnId);
      const query = catalog && column ? queryFor(row, cell, column, catalog) : undefined;
      return catalog && column && query ? pickerList(withPending(catalog, edits, column.target), query) : NO_OPTIONS;
    },
    pickVariable: (row, cell, id) => { if (current && catalog) setEdits(editVariable(edits, current, row, cell, id, catalog)); },
    setCustom: (row, cell, text) => {
      if (!catalog || !current) return false;
      const typed = parseCustom(text, row.field, slotType(row.slot, catalog));
      const value = typed && storedAs(catalog, row.slot, typed, row.field);
      if (!value) return false;
      setEdits(editValue(edits, current, row, cell, value));
      return true;
    },
    matchAll: () => { if (current && catalog) setEdits(matchAll(edits, current, catalog, show)); },
    discard: () => setEdits(NO_EDITS),
    loadBranches: () => { setUpdateError(undefined); loadBranches(); },
    update,
  };
}
