// Minimal typed fake of the Figma plugin API for main-thread tests. Install per test with installFakeFigma().
import { vi } from 'vitest';

export interface FakeMode {
  readonly modeId: string;
  readonly name: string;
  readonly parentModeId?: string;
}

export interface FakeCollection {
  readonly id: string;
  readonly key: string;
  name: string;
  readonly modes: FakeMode[];
  readonly variableIds: string[];
  readonly isExtension: boolean;
  readonly remote: boolean;
  hiddenFromPublishing: boolean;
  readonly parentVariableCollectionId?: string;
  readonly rootVariableCollectionId?: string;
  readonly variableOverrides?: Record<string, Record<string, unknown>>;
  extend(name: string): FakeCollection;
  remove(): void;
}

export interface FakeNode {
  readonly id: string;
  readonly type: 'COMPONENT' | 'COMPONENT_SET';
  readonly parent: { readonly type: string } | null;
}

export interface FakeFigmaOptions {
  readonly fileName?: string;
  readonly fileKey?: string;
  readonly editorType?: string;
  readonly userName?: string;
  readonly collections?: readonly FakeCollection[];
  readonly nodes?: readonly FakeNode[];
  /** When set, every collection's extend() throws this error. */
  readonly extendError?: Error;
  /** When set, remove() throws this error. */
  readonly removeError?: Error;
  /** figma.root.documentColorProfile. */
  readonly colorProfile?: 'SRGB' | 'DISPLAY_P3' | 'LEGACY';
}

export interface FakeFigma {
  readonly root: { name: string; findAllWithCriteria: ReturnType<typeof vi.fn>; documentColorProfile?: string };
  readonly commitUndo: ReturnType<typeof vi.fn>;
  fileKey: string | undefined;
  editorType: string;
  readonly currentUser: { name: string } | null;
  readonly loadAllPagesAsync: ReturnType<typeof vi.fn>;
  readonly showUI: ReturnType<typeof vi.fn>;
  readonly ui: {
    resize: ReturnType<typeof vi.fn>;
    postMessage: ReturnType<typeof vi.fn>;
    onmessage: ((msg: unknown) => unknown) | undefined;
  };
  readonly clientStorage: {
    readonly data: Map<string, unknown>;
    getAsync: ReturnType<typeof vi.fn>;
    setAsync: ReturnType<typeof vi.fn>;
    deleteAsync: ReturnType<typeof vi.fn>;
  };
  readonly variables: {
    readonly collections: FakeCollection[];
    extendError: Error | undefined;
    removeError: Error | undefined;
    createVariableCollection: ReturnType<typeof vi.fn>;
    getLocalVariableCollectionsAsync: ReturnType<typeof vi.fn>;
    getVariableCollectionByIdAsync: ReturnType<typeof vi.fn>;
    extendLibraryCollectionByKeyAsync: ReturnType<typeof vi.fn>;
  };
}

let idCounter = 0;
const nextId = (prefix: string): string => {
  idCounter += 1;
  return `${prefix}:${idCounter}`;
};

interface CollectionInit {
  readonly id?: string;
  readonly name: string;
  readonly modes?: readonly FakeMode[];
  readonly variableIds?: readonly string[];
  readonly remote?: boolean;
  readonly parent?: FakeCollection;
  readonly variableOverrides?: Record<string, Record<string, unknown>>;
}

type Registry = Pick<FakeFigma['variables'], 'collections' | 'extendError' | 'removeError'>;

/** Collections built before a fake exists get attached to that fake's registry when it is created. */
const registries = new WeakMap<FakeCollection, { registry?: Registry }>();

/** Builds a fake collection. Pass `registry` to make extend()/remove() update a fake's collection list. */
export function fakeCollection(init: CollectionInit, registry?: Registry): FakeCollection {
  const id = init.id ?? nextId('VariableCollectionId');
  const parent = init.parent;
  const holder: { registry?: Registry } = { registry };
  const modes = init.modes
    ? [...init.modes]
    : parent
      ? parent.modes.map((m, i) => ({ modeId: `${id}-m${i}`, name: m.name, parentModeId: m.modeId }))
      : [{ modeId: `${id}-m0`, name: 'Mode 1' }];
  const collection: FakeCollection = {
    id,
    key: `key_${id}`,
    name: init.name,
    modes,
    variableIds: [...(init.variableIds ?? parent?.variableIds ?? [])],
    isExtension: Boolean(parent),
    remote: init.remote ?? false,
    hiddenFromPublishing: false,
    ...(parent
      ? {
          parentVariableCollectionId: parent.id,
          rootVariableCollectionId: parent.rootVariableCollectionId ?? parent.id,
          variableOverrides: init.variableOverrides ?? {},
        }
      : {}),
    extend(name: string): FakeCollection {
      const reg = holder.registry;
      if (reg?.extendError) throw reg.extendError;
      // Real Figma: "extend() is only available on local variable collections".
      if (collection.remote) throw new Error('in extend: extend() is only available on local variable collections');
      const ext = fakeCollection({ name, parent: collection }, reg);
      reg?.collections.push(ext);
      return ext;
    },
    remove(): void {
      const reg = holder.registry;
      if (reg?.removeError) throw reg.removeError;
      if (!reg) return;
      const index = reg.collections.indexOf(collection);
      if (index >= 0) reg.collections.splice(index, 1);
    },
  };
  registries.set(collection, holder);
  return collection;
}

function createClientStorage(): FakeFigma['clientStorage'] {
  const data = new Map<string, unknown>();
  return {
    data,
    getAsync: vi.fn(async (key: string) => data.get(key)),
    setAsync: vi.fn(async (key: string, value: unknown) => {
      data.set(key, value);
    }),
    deleteAsync: vi.fn(async (key: string) => {
      data.delete(key);
    }),
  };
}

function createVariables(opts: FakeFigmaOptions): FakeFigma['variables'] {
  const variables = {
    collections: [] as FakeCollection[],
    extendError: opts.extendError,
    removeError: opts.removeError,
  } as FakeFigma['variables'];
  (opts.collections ?? []).forEach((c) => {
    const holder = registries.get(c);
    if (holder) holder.registry = variables;
    variables.collections.push(c);
  });
  variables.createVariableCollection = vi.fn((name: string) => {
    const created = fakeCollection({ name }, variables);
    variables.collections.push(created);
    return created;
  });
  variables.getLocalVariableCollectionsAsync = vi.fn(async () => variables.collections.filter((c) => !c.remote));
  variables.extendLibraryCollectionByKeyAsync = vi.fn(async (key: string, name: string) => {
    if (variables.extendError) throw variables.extendError;
    const parent = variables.collections.find((c) => c.key === key);
    if (!parent) throw new Error(`in extendLibraryCollectionByKeyAsync: no collection with key ${key}`);
    const ext = fakeCollection({ name, parent }, variables);
    variables.collections.push(ext);
    return ext;
  });
  variables.getVariableCollectionByIdAsync = vi.fn(
    async (id: string) => variables.collections.find((c) => c.id === id) ?? null,
  );
  return variables;
}

export function createFakeFigma(opts: FakeFigmaOptions = {}): FakeFigma {
  const nodes = opts.nodes ?? [];
  return {
    root: {
      name: opts.fileName ?? 'Acme Design System',
      findAllWithCriteria: vi.fn((criteria: { types: readonly string[] }) =>
        nodes.filter((n) => criteria.types.includes(n.type)),
      ),
      ...(opts.colorProfile !== undefined ? { documentColorProfile: opts.colorProfile } : {}),
    },
    commitUndo: vi.fn(),
    fileKey: opts.fileKey,
    editorType: opts.editorType ?? 'figma',
    currentUser: opts.userName ? { name: opts.userName } : null,
    loadAllPagesAsync: vi.fn(async () => undefined),
    showUI: vi.fn(),
    ui: { resize: vi.fn(), postMessage: vi.fn(), onmessage: undefined },
    clientStorage: createClientStorage(),
    variables: createVariables(opts),
  };
}

/** Creates a fake and installs it as the global `figma`. Call vi.unstubAllGlobals() in afterEach. */
export function installFakeFigma(opts: FakeFigmaOptions = {}): FakeFigma {
  const fake = createFakeFigma(opts);
  vi.stubGlobal('figma', fake);
  return fake;
}
