// The open component: what is read from Figma and the code for it, and its comparison with the unsaved edits.
import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { Loadable } from '../builderTypes';
import { failed, IDLE, LOADING, ready, valueOf } from '../loadable';
import { codeComponent } from '../selectors';
import { modeTargetOf } from '../target';
import { attachEdits } from './attach';
import type { Attached } from './attach';
import { compareAll, coverageOf } from './coverage';
import { defaultCodeOf, fillsOf } from './fills';
import { inventoryFrom } from './inventory';
import type { Edits } from './pending';
import { buildView } from './rows';
import type { ViewInput } from './rows';
import type { VariablesView } from './types';
import type { VariablesDeps } from './useVariablesApi';

const VARIABLES_STEP = 4;
const NO_EDITS: Edits = {};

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
export function useOpenView(deps: VariablesDeps, mappingId: string | undefined, stored: Edits, variantId: string | undefined) {
  const { pairs, input } = useOpenInput(deps, mappingId);
  // Without the variant, so that looking at another one does not read everything again.
  const all = valueOf(input);
  const open = useMemo(() => all && { ...all, ...(variantId !== undefined ? { variantId } : {}) }, [all, variantId]);
  const { edits, hidden } = useMemo((): Attached => (all ? attachEdits({ ...all, edits: stored }) : { edits: NO_EDITS, hidden: stored }), [all, stored]);
  const show = useCallback((e: Edits, variant?: string): VariablesView | undefined => open && buildView({ ...open, edits: e, ...(variant !== undefined ? { variantId: variant } : {}) }), [open]);
  const view = useMemo((): Loadable<VariablesView> => {
    if (input.status !== 'ready') return input;
    const built = show(edits);
    return built ? ready(built) : IDLE;
  }, [input, show, edits]);
  // Every variant, once for the counts and the list of variables.
  const compared = useMemo(() => lazy(() => (all ? compareAll({ ...all, edits }) : [])), [all, edits]);
  const inventory = useMemo(() => lazy(() => all && inventoryFrom(compared(), all)), [all, compared]);
  const shown = valueOf(view);
  const coverage = useMemo(() => lazy(() => shown && coverageOf(compared(), shown.variant, shown.variants)), [compared, shown]);
  const fills = useMemo(() => (all ? fillsOf(Object.values(edits), all.catalog, defaultCodeOf(all)) : []), [all, edits]);
  return { pairs, open, edits, hidden, view, show, inventory, coverage, fills };
}

export type OpenView = ReturnType<typeof useOpenView>;
