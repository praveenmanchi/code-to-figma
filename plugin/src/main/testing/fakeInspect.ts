// Fake Plugin API surface for the inspect handlers: scene nodes, variables, instances and export.
// Builds on createFakeFigma; install with installFakeInspect() and call vi.unstubAllGlobals() in afterEach.
import { vi } from 'vitest';
import { createFakeFigma } from './fakeFigma';
import type { FakeFigma, FakeFigmaOptions } from './fakeFigma';

export const MIXED: unique symbol = Symbol('figma.mixed');

/** A plain scene node. Any Plugin API field may be set; children are linked to their parent on install. */
export interface FakeSceneNode {
  readonly id: string;
  readonly type: string;
  name: string;
  parent?: FakeSceneNode | null;
  children?: FakeSceneNode[];
  [field: string]: unknown;
}

export interface FakeSize {
  readonly width: number;
  readonly height: number;
}

export interface FakeInstance {
  readonly id: string;
  readonly mainComponentId: string;
  x: number;
  y: number;
  readonly width: number;
  readonly height: number;
  readonly setExplicitVariableModeForCollection: ReturnType<typeof vi.fn>;
  readonly exportAsync: ReturnType<typeof vi.fn>;
  readonly remove: ReturnType<typeof vi.fn>;
  removed: boolean;
}

export interface FakeInspectOptions extends FakeFigmaOptions {
  /** Top-level nodes (pages' contents). Descendants are found by id too. */
  readonly scene?: readonly FakeSceneNode[];
  /** Plugin API Variable-like objects (local). */
  readonly localVariables?: readonly Record<string, unknown>[];
  /** Variables only reachable through getVariableByIdAsync (library). */
  readonly remoteVariables?: readonly Record<string, unknown>[];
  /** Collections only reachable through getVariableCollectionByIdAsync (library or extension variants). */
  readonly extraCollections?: readonly Record<string, unknown>[];
  /** Raw collections returned by getLocalVariableCollectionsAsync instead of `collections` (for shapes FakeCollection cannot express). */
  readonly rawLocalCollections?: readonly Record<string, unknown>[];
  /** Size of an instance after its modes were set; its own size by default. */
  readonly sizeInModes?: (own: FakeSize, modeIds: readonly string[]) => FakeSize;
  readonly exportError?: Error;
  readonly exportBytes?: Uint8Array;
}

export interface FakeInspect extends FakeFigma {
  readonly mixed: symbol;
  readonly instances: FakeInstance[];
  readonly getNodeByIdAsync: ReturnType<typeof vi.fn>;
}

function link(node: FakeSceneNode, parent: FakeSceneNode | null): FakeSceneNode[] {
  node.parent = parent;
  return [node, ...(node.children ?? []).flatMap((c) => link(c, node))];
}

function attachInstances(nodes: readonly FakeSceneNode[], opts: FakeInspectOptions, instances: FakeInstance[]): void {
  nodes
    .filter((n) => n.type === 'COMPONENT')
    .forEach((component) => {
      component.createInstance = vi.fn(() => {
        const own: FakeSize = { width: typeof component.width === 'number' ? component.width : 0, height: typeof component.height === 'number' ? component.height : 0 };
        const setMode = vi.fn((_collection: unknown, _modeId: string): void => undefined);
        const size = (): FakeSize => opts.sizeInModes?.(own, setMode.mock.calls.map(([, modeId]) => modeId)) ?? own;
        const instance: FakeInstance = {
          id: `I${component.id}:${instances.length}`,
          mainComponentId: component.id,
          x: 0,
          y: 0,
          get width() { return size().width; },
          get height() { return size().height; },
          setExplicitVariableModeForCollection: setMode,
          exportAsync: vi.fn(async () => {
            if (opts.exportError) throw opts.exportError;
            return opts.exportBytes ?? new Uint8Array([137, 80, 78, 71]);
          }),
          remove: vi.fn(() => {
            instance.removed = true;
          }),
          removed: false,
        };
        instances.push(instance);
        return instance;
      });
    });
}

/** Creates the fake and installs it as the global `figma`. */
export function installFakeInspect(opts: FakeInspectOptions = {}): FakeInspect {
  const base = createFakeFigma(opts);
  const all = (opts.scene ?? []).flatMap((n) => link(n, null));
  const instances: FakeInstance[] = [];
  attachInstances(all, opts, instances);
  const remote = opts.remoteVariables ?? [];
  const local = opts.localVariables ?? [];
  const fake: FakeInspect = {
    ...base,
    mixed: MIXED,
    instances,
    getNodeByIdAsync: vi.fn(async (id: string) => all.find((n) => n.id === id) ?? null),
    root: { ...base.root, findAllWithCriteria: vi.fn((c: { types: readonly string[] }) => all.filter((n) => c.types.includes(n.type))) },
  };
  const variables = fake.variables as FakeFigma['variables'] & Record<string, unknown>;
  variables.getLocalVariablesAsync = vi.fn(async () => local);
  variables.getVariableByIdAsync = vi.fn(async (id: string) => [...local, ...remote].find((v) => v.id === id) ?? null);
  if (opts.rawLocalCollections) variables.getLocalVariableCollectionsAsync = vi.fn(async () => opts.rawLocalCollections);
  const extra = opts.extraCollections ?? [];
  const pool = (): readonly { readonly id?: unknown }[] => [...(variables.collections as readonly { readonly id?: unknown }[]), ...(opts.rawLocalCollections ?? []), ...extra];
  variables.getVariableCollectionByIdAsync = vi.fn(async (id: string) => pool().find((c) => c.id === id) ?? null);
  vi.stubGlobal('figma', fake);
  return fake;
}
