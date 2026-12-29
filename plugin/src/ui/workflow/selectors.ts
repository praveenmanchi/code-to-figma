// Selectors over AppState for screens 1–6: pairs, code components, collections and labels (pure).
import { componentId, componentsOf, findComponent, pairsOf } from '../../core/mapping';
import type { MappingContext } from '../../core/mapping';
import type { CompareTarget, ComponentLink, ComponentPair } from '../../shared/spec';
import type { CodeSourceInfo, CollectionSummary, DiscoveredComponent, FigmaComponentSummary, SourceId, Stack } from '../../shared/types';
import { mappingSources } from '../state/reducer';
import type { AppState, CodeSource } from '../state/reducer';
import { figmaTargetLabel } from './target';

export { knownFigmaComponents } from '../state/reducer';

const STACK_LABEL: Readonly<Record<Stack, string>> = {
  swiftui: 'SwiftUI', uikit: 'UIKit', 'android-xml': 'XML', react: 'React', tailwind: 'Tailwind', css: 'CSS', scss: 'SCSS', 'css-modules': 'CSS Modules',
};

/** Collections to fall back to when the variable catalog cannot be loaded. */
export function fallbackCollections(state: Pick<AppState, 'connection' | 'local' | 'libraries' | 'variablesFileKey'>): CollectionSummary[] {
  if (state.connection === 'library') return [...(state.local?.collections ?? [])];
  const file = state.libraries.find((l) => l.key === state.variablesFileKey) ?? state.libraries.find((l) => (l.collections?.length ?? 0) > 0);
  return [...(file?.collections ?? [])];
}

export function sourceById(state: Pick<AppState, 'sources'>, id: SourceId): CodeSource | undefined {
  return state.sources.find((s) => s.id === id);
}

/** What validateMapping, resolveLinks and pairsOf need besides the mappings. */
export function mappingContext(state: Pick<AppState, 'sources' | 'sourceModes'> & Partial<Pick<AppState, 'modeCollectionId'>>, collections: readonly CollectionSummary[]): MappingContext {
  return { sources: mappingSources(state), sourceModes: state.sourceModes, collections, ...(state.modeCollectionId ? { modeCollectionId: state.modeCollectionId } : {}) };
}

/** Every pair to audit and write: valid links of selected mappings, each with its own target. */
export function pairsFor(state: Pick<AppState, 'sources' | 'sourceModes' | 'mappings'> & Partial<Pick<AppState, 'modeCollectionId'>>, collections: readonly CollectionSummary[]): ComponentPair[] {
  return pairsOf(state.mappings, mappingContext(state, collections));
}

/** The scanned component of a pair or link; undefined when its source is not scanned or no longer has it. */
export function codeComponent(state: Pick<AppState, 'sources'>, ref: Pick<ComponentLink, 'sourceId' | 'component'>): DiscoveredComponent | undefined {
  const source = sourceById(state, ref.sourceId)?.state;
  return source?.status === 'ready' ? findComponent(source, ref.component) : undefined;
}

export interface UncoveredComponent {
  readonly source: CodeSourceInfo;
  readonly component: DiscoveredComponent;
}

/** Scanned components no pair covers (the "unmatched" section of the report). */
export function uncoveredComponents(state: Pick<AppState, 'sources'>, pairs: readonly ComponentPair[]): UncoveredComponent[] {
  const covered = new Set(pairs.map((p) => `${p.sourceId}|${componentId(p.component)}`));
  return mappingSources(state).flatMap((source) =>
    componentsOf(source).filter((c) => !covered.has(`${source.id}|${componentId(c)}`)).map((component) => ({ source, component })));
}

export function stacksLabel(stacks: readonly Stack[]): string {
  return stacks.map((s) => STACK_LABEL[s]).join(' + ');
}

/** "Marketing site · React" for one component of a source. */
export function codeLabel(component: Pick<DiscoveredComponent, 'stack'> | undefined, source: Pick<CodeSourceInfo, 'label'>): string {
  return component ? `${source.label} · ${STACK_LABEL[component.stack]}` : source.label;
}

/** Last path segment: "Sources/Components/Button.swift" → "Button.swift". */
export function fileBaseName(path: string): string {
  const parts = path.split(/[\\/]/).filter((p) => p !== '');
  return parts[parts.length - 1] ?? path;
}

/** Component set name, else the component's own name. */
export function figmaName(figma: FigmaComponentSummary): string {
  return figma.setName ?? figma.name;
}

/** Figma pane header: "Button · iOS · Brand". */
export function figmaPaneLabel(figma: FigmaComponentSummary, target: CompareTarget, collections: readonly CollectionSummary[]): string {
  return `${figmaName(figma)} · ${figmaTargetLabel(target, collections)}`;
}
