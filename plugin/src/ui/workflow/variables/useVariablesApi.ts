// Variables screen: the open component's comparison, its edits, and updating a branch with them.
import { useMemo, useState } from 'react';
import type { Dispatch } from 'react';
import type { ComponentPair } from '../../../shared/spec';
import type { Bridge } from '../../bridge';
import type { Action, AppState } from '../../state/reducer';
import type { MappingBuilderApi } from '../builderTypes';
import { valueOf } from '../loadable';
import { modeTargetOf, targetCollectionName } from '../target';
import type { CatalogState } from '../useCatalog';
import type { SpecCache } from '../useSpecs';
import { changePreviews } from './changes';
import { editActions } from './editActions';
import { inFolderOrder } from './order';
import { editsKeyOf } from './pending';
import type { Edits } from './pending';
import type { LastStep, PreviewLayout, VariablesApi } from './types';
import { useOpenView } from './useOpenView';
import { useStoredEdits } from './useStoredEdits';
import { useUpdate } from './useUpdate';

const NO_EDITS: Edits = {};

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

/** The component that is open, and the variant and layout it is looked at in. */
function useOpened({ state, builder }: VariablesDeps) {
  const [mappingId, setMappingId] = useState<string>();
  const [variants, setVariants] = useState<ById<string>>({});
  const [layout, setLayout] = useState<PreviewLayout>('mode');
  const mapping = builder.mappings.find((m) => m.mapping.id === mappingId);
  const openKey = mappingId ? editsKeyOf(state, mappingId, mapping?.mapping.figma?.key) : '';
  const setVariant = (id: string): void => { if (mappingId) setVariants((v) => ({ ...v, [openKey]: id })); };
  return { mappingId, setMappingId, mapping, openKey, variantId: variants[openKey], setVariant, layout, setLayout };
}

export function useVariablesApi(deps: VariablesDeps): VariablesApi {
  const { state, catalogState, builder, specs } = deps;
  const { mappingId, setMappingId, mapping, openKey, variantId, setVariant, layout, setLayout } = useOpened(deps);
  const store = useStoredEdits(openKey);
  const { all: allEdits, change, replace, undo, lastStep } = store;
  const stored = allEdits[openKey] ?? NO_EDITS;
  const opened = useOpenView(deps, mappingId, stored, variantId);
  const { pairs, edits, hidden, view, show, inventory, coverage, fills } = opened;
  const current = valueOf(view);
  const listed = useMemo(() => inFolderOrder(Object.values(edits), pairs.map((p) => p.target)), [edits, pairs]);
  const fileName = (state.connection === 'library' ? state.local?.fileName : state.libraries.find((l) => l.key === state.variablesFileKey)?.name) ?? '';
  const collectionName = pairs[0] ? targetCollectionName(pairs[0].target, catalogState.collections) : '';
  const { clear, ...updating } = useUpdate(deps, { opened, mapping, openKey, stored, replace, listed, fileName, collectionName });
  const setEdits = (next: Edits, step?: LastStep): void => {
    if (mappingId) change({ ...hidden, ...next }, step);
  };
  return {
    ...(mapping ? { mapping } : {}),
    view, fileName, collectionName, edits: listed, fills,
    ...updating,
    allEdits, restore: (saved) => replace(() => saved),
    open: (id) => {
      setMappingId(id);
      clear();
      builder.focus(id);
      builder.setSelected([id], true);
    },
    retry: () => {
      if (catalogState.status.status === 'error') catalogState.reload();
      pairs.forEach((p) => { void specs.ensure(p.figma, modeTargetOf(p.target)).catch(() => undefined); });
    },
    setVariant, layout, setLayout,
    changePreviews: () => (current ? changePreviews(current, edits, show) : []),
    inventory, coverage,
    ...editActions(opened, catalogState.catalog, setEdits),
    ...(lastStep ? { lastStep } : {}),
    undo,
  };
}
