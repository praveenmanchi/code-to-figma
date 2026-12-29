// Fake of the write side of the Figma plugin API (variables, binding, node creation, fonts) for apply/report tests.
import { vi } from 'vitest';

export const MIXED = Symbol('mixed');

export interface FontName {
  readonly family: string;
  readonly style: string;
}

export interface FakeMode {
  readonly modeId: string;
  readonly name: string;
  readonly parentModeId?: string;
}

export type LayoutSizing = 'FIXED' | 'HUG' | 'FILL';

const isAutoLayout = (node: FakeNode | null): boolean => node?.layoutMode === 'HORIZONTAL' || node?.layoutMode === 'VERTICAL';

/**
 * Mirrors the Plugin API rules for layoutSizingHorizontal/Vertical, which throw in real Figma:
 * "FILL" only on children of auto-layout frames (so it must be set after appendChild),
 * "HUG" only on auto-layout frames and text nodes.
 */
export function checkLayoutSizing(node: FakeNode, axis: 'Horizontal' | 'Vertical', value: LayoutSizing): void {
  const where = `${node.type} "${node.name}" layoutSizing${axis}`;
  if (value === 'FILL' && !isAutoLayout(node.parent)) {
    throw new Error(`${where} = FILL: only valid on children of auto-layout frames (parent: ${node.parent?.type ?? 'none'}).`);
  }
  if (value === 'HUG' && node.type !== 'TEXT' && !isAutoLayout(node)) {
    throw new Error(`${where} = HUG: only valid on auto-layout frames and text nodes.`);
  }
}

/** A loose node: any property can be set (layout, fills, …); helpers below cover what the code reads back. */
export class FakeNode {
  [key: string]: unknown;
  readonly id: string;
  readonly type: string;
  name: string;
  parent: FakeNode | null = null;
  /** Pages only: false for an existing page that was not loaded yet (dynamic-page documents). */
  loaded = true;
  private kids: FakeNode[] = [];
  readonly bound: Record<string, string> = {};
  private sizing: { Horizontal: LayoutSizing; Vertical: LayoutSizing } = { Horizontal: 'FIXED', Vertical: 'FIXED' };

  get layoutSizingHorizontal(): LayoutSizing {
    return this.sizing.Horizontal;
  }

  set layoutSizingHorizontal(value: LayoutSizing) {
    checkLayoutSizing(this, 'Horizontal', value);
    this.sizing = { ...this.sizing, Horizontal: value };
  }

  get layoutSizingVertical(): LayoutSizing {
    return this.sizing.Vertical;
  }

  set layoutSizingVertical(value: LayoutSizing) {
    checkLayoutSizing(this, 'Vertical', value);
    this.sizing = { ...this.sizing, Vertical: value };
  }

  /** Like the Plugin API with dynamic-page loading: reading an unloaded page's children throws. */
  get children(): FakeNode[] {
    if (this.type === 'PAGE' && !this.loaded) {
      throw new Error(`Cannot read children of page "${this.name}": call setCurrentPageAsync or loadAsync first (dynamic-page).`);
    }
    return this.kids;
  }

  set children(value: FakeNode[]) {
    this.kids = value;
  }

  /** PageNode.loadAsync. */
  async loadAsync(): Promise<void> {
    this.loaded = true;
  }

  constructor(id: string, type: string, name: string, props: Record<string, unknown> = {}) {
    this.id = id;
    this.type = type;
    this.name = name;
    Object.assign(this, props);
  }

  appendChild(child: FakeNode): void {
    child.parent?.removeChild(child);
    child.parent = this;
    this.kids.push(child);
  }

  removeChild(child: FakeNode): void {
    this.kids = this.kids.filter((c) => c !== child);
  }

  /** Detaches the node; `removed` lets tests check rollback. */
  remove(): void {
    this.parent?.removeChild(this);
    this.parent = null;
    this.removed = true;
  }

  setBoundVariable(field: string, variable: FakeVariable | null): void {
    if (variable) this.bound[field] = variable.id;
    else delete this.bound[field];
  }

  findOne(pred: (n: FakeNode) => boolean): FakeNode | null {
    for (const child of this.children) {
      if (pred(child)) return child;
      const deep = child.findOne(pred);
      if (deep) return deep;
    }
    return null;
  }

  findAll(pred: (n: FakeNode) => boolean): FakeNode[] {
    return this.children.flatMap((c) => [...(pred(c) ? [c] : []), ...c.findAll(pred)]);
  }

  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
  }

  getRangeAllFontNames(): FontName[] {
    const ranges = this.fontRanges;
    return Array.isArray(ranges) ? (ranges as FontName[]) : [];
  }
}

export interface FakeVariable {
  readonly id: string;
  name: string;
  readonly variableCollectionId: string;
  readonly resolvedType: string;
  scopes: string[];
  readonly valuesByMode: Record<string, unknown>;
  readonly codeSyntax: Record<string, string>;
  removed: boolean;
  setValueForMode(modeId: string, value: unknown): void;
  setVariableCodeSyntax(platform: string, value: string): void;
  remove(): void;
}

export interface FakeCollection {
  readonly id: string;
  readonly name: string;
  readonly modes: FakeMode[];
  readonly variableIds: readonly string[];
  readonly isExtension: boolean;
  readonly key: string;
  remote: boolean;
  extend(name: string): FakeCollection;
  addMode(name: string): string;
  removeMode(modeId: string): void;
}

let counter = 0;
const nextId = (prefix: string): string => `${prefix}:${(counter += 1)}`;

export interface WriteOptions {
  /** extend() throws this error when set. */
  readonly extendError?: Error;
  /** addMode throws this error when set (e.g. a plan limit). */
  readonly addModeError?: Error;
  /** setValueForMode throws only for this variable id. */
  readonly failValuesOf?: string;
  /** setValueForMode throws this error when set. */
  readonly setValueError?: Error;
  /** Fonts returned by listAvailableFontsAsync. Default: Inter (4 styles) + Roboto Mono Regular. */
  readonly fonts?: readonly FontName[];
  /** figma.root.documentColorProfile. */
  readonly colorProfile?: 'SRGB' | 'DISPLAY_P3' | 'LEGACY';
  /** createImage throws this error (e.g. an image over 4096 px). */
  readonly imageError?: Error;
  /** The n-th createFrame call (1-based) throws, to test report rollback. */
  readonly failFrameAt?: number;
}

export const DEFAULT_FONTS: readonly FontName[] = [
  { family: 'Inter', style: 'Regular' },
  { family: 'Inter', style: 'Medium' },
  { family: 'Inter', style: 'Semi Bold' },
  { family: 'Inter', style: 'Bold' },
  { family: 'Roboto Mono', style: 'Regular' },
];

function createVariableStore(opts: WriteOptions) {
  const collections: FakeCollection[] = [];
  const variables: FakeVariable[] = [];

  function makeVariable(name: string, collectionId: string, resolvedType: string, id = nextId('VariableID')): FakeVariable {
    const variable: FakeVariable = {
      id, name, variableCollectionId: collectionId, resolvedType, scopes: ['ALL_SCOPES'],
      valuesByMode: {}, codeSyntax: {}, removed: false,
      setValueForMode(modeId, value) {
        if (opts.setValueError) throw opts.setValueError;
        if (opts.failValuesOf === id) throw new Error('in setValueForMode: rejected');
        variable.valuesByMode[modeId] = value;
      },
      setVariableCodeSyntax(platform, value) {
        variable.codeSyntax[platform] = value;
      },
      remove() {
        variable.removed = true;
        variables.splice(variables.indexOf(variable), 1);
      },
    };
    variables.push(variable);
    return variable;
  }

  function makeCollection(name: string, modes: readonly FakeMode[], id = nextId('VariableCollectionId'), isExtension = false): FakeCollection {
    const collection: FakeCollection = {
      id, name, modes: [...modes], isExtension, key: `key_${id}`, remote: false,
      get variableIds() {
        return variables.filter((v) => v.variableCollectionId === id).map((v) => v.id);
      },
      // Mirrors spike S3: what a new mode starts with is not reliable, so the fake leaves it empty.
      addMode(modeName) {
        if (opts.addModeError) throw opts.addModeError;
        const modeId = nextId('mode');
        collection.modes.push({ modeId, name: modeName });
        return modeId;
      },
      removeMode(modeId) {
        collection.modes.splice(collection.modes.findIndex((m) => m.modeId === modeId), 1);
        variables.forEach((v) => delete v.valuesByMode[modeId]);
      },
      extend(extName) {
        if (opts.extendError) throw opts.extendError;
        if (collection.remote) throw new Error('in extend: extend() is only available on local variable collections');
        const extId = nextId('VariableCollectionId');
        const extModes = collection.modes.map((m, i) => ({ modeId: `${extId}-m${i}`, name: m.name, parentModeId: m.modeId }));
        return makeCollection(extName, extModes, extId, true);
      },
    };
    collections.push(collection);
    return collection;
  }

  const variablesApi = {
    getVariableByIdAsync: vi.fn(async (id: string) => variables.find((v) => v.id === id) ?? null),
    getVariableCollectionByIdAsync: vi.fn(async (id: string) => collections.find((c) => c.id === id) ?? null),
    extendLibraryCollectionByKeyAsync: vi.fn(async (key: string, extName: string) => {
      if (opts.extendError) throw opts.extendError;
      const parent = collections.find((c) => c.key === key);
      if (!parent) throw new Error(`in extendLibraryCollectionByKeyAsync: no collection with key ${key}`);
      const extId = nextId('VariableCollectionId');
      const extModes = parent.modes.map((m, i) => ({ modeId: `${extId}-m${i}`, name: m.name, parentModeId: m.modeId }));
      return makeCollection(extName, extModes, extId, true);
    }),
    createVariable: vi.fn((name: string, collection: FakeCollection, type: string) => makeVariable(name, collection.id, type)),
    createVariableAlias: vi.fn((v: FakeVariable) => ({ type: 'VARIABLE_ALIAS', id: v.id })),
    setBoundVariableForPaint: vi.fn((paint: Record<string, unknown>, _field: string, v: FakeVariable) => ({
      ...paint,
      boundVariables: { color: { type: 'VARIABLE_ALIAS', id: v.id } },
    })),
  };
  return { collections, variables, makeVariable, makeCollection, variablesApi };
}

function createNodeStore() {
  const nodes = new Map<string, FakeNode>();
  const root = new FakeNode('0:0', 'DOCUMENT', 'File');
  const register = (node: FakeNode): FakeNode => {
    nodes.set(node.id, node);
    return node;
  };
  const create = (type: string, name: string, props: Record<string, unknown> = {}): FakeNode =>
    register(new FakeNode(nextId('node'), type, name, { fills: [], strokes: [], ...props }));
  /** Existing pages start unloaded (only the current page is loaded on run); created pages are loaded. */
  const addPage = (name: string, loaded = false): FakeNode => {
    const page = register(new FakeNode(nextId('page'), 'PAGE', name, { loaded }));
    root.appendChild(page);
    return page;
  };
  return { nodes, root, create, addPage };
}

function createNodeApi(store: ReturnType<typeof createNodeStore>, opts: WriteOptions) {
  const images: Uint8Array[] = [];
  let frames = 0;
  if (opts.colorProfile !== undefined) store.root.documentColorProfile = opts.colorProfile;
  const api = {
    mixed: MIXED,
    root: store.root,
    currentPage: store.addPage('Page 1', true),
    commitUndo: vi.fn(),
    getNodeByIdAsync: vi.fn(async (id: string) => store.nodes.get(id) ?? null),
    setCurrentPageAsync: vi.fn(async (page: FakeNode) => {
      page.loaded = true;
      api.currentPage = page;
    }),
    createPage: vi.fn(() => store.addPage('Page', true)),
    createFrame: vi.fn(() => {
      frames += 1;
      if (opts.failFrameAt === frames) throw new Error('createFrame failed');
      return onPage(store.create('FRAME', 'Frame', { width: 100, height: 100, x: 0, y: 0 }));
    }),
    createText: vi.fn(() => onPage(store.create('TEXT', 'Text', { characters: '', fontName: { family: 'Inter', style: 'Regular' }, width: 10, height: 10 }))),
    createRectangle: vi.fn(() => onPage(store.create('RECTANGLE', 'Rectangle', { width: 100, height: 100 }))),
    createImage: vi.fn((bytes: Uint8Array) => {
      if (opts.imageError) throw opts.imageError;
      images.push(bytes);
      return { hash: `img${images.length}` };
    }),
    listAvailableFontsAsync: vi.fn(async () => (opts.fonts ?? DEFAULT_FONTS).map((fontName) => ({ fontName }))),
    loadFontAsync: vi.fn(async (_font: FontName) => undefined),
    viewport: { scrollAndZoomIntoView: vi.fn() },
  };
  function onPage(node: FakeNode): FakeNode {
    api.currentPage.appendChild(node);
    return node;
  }
  return { api, images };
}

export function createFakeWrite(opts: WriteOptions = {}) {
  const vars = createVariableStore(opts);
  const store = createNodeStore();
  const { api: nodeApi, images } = createNodeApi(store, opts);
  const api = Object.assign(nodeApi, { variables: vars.variablesApi });
  return {
    api,
    collections: vars.collections,
    variables: vars.variables,
    nodes: store.nodes,
    images,
    makeVariable: vars.makeVariable,
    makeCollection: vars.makeCollection,
    /** An existing, not-yet-loaded page (pass true to model an already loaded one). */
    addPage: store.addPage,
    /** A frame-like layer registered for getNodeByIdAsync (not attached to a page). */
    frame: (name: string, props: Record<string, unknown> = {}): FakeNode => store.create('FRAME', name, props),
    text: (name: string, props: Record<string, unknown> = {}): FakeNode =>
      store.create('TEXT', name, { characters: 'Label', fontName: { family: 'Inter', style: 'Medium' }, ...props }),
  };
}

export type FakeWrite = ReturnType<typeof createFakeWrite>;

/** Creates the fake and installs it as the global `figma`. Call vi.unstubAllGlobals() in afterEach. */
export function installFakeWrite(opts: WriteOptions = {}): FakeWrite {
  const fake = createFakeWrite(opts);
  vi.stubGlobal('figma', fake.api);
  return fake;
}

/** Scalar properties of an auto-layout frame (no per-corner radius, no per-side strokes). */
export const FRAME_SCALARS: Record<string, unknown> = {
  width: 100, height: 40, minHeight: 0, itemSpacing: 0, opacity: 1,
  paddingLeft: 0, paddingRight: 0, paddingTop: 0, paddingBottom: 0, cornerRadius: 0, strokeWeight: 1,
};

export const CORNER_AND_SIDE_PROPS: Record<string, unknown> = {
  topLeftRadius: 0, topRightRadius: 0, bottomLeftRadius: 0, bottomRightRadius: 0,
  strokeTopWeight: 1, strokeRightWeight: 1, strokeBottomWeight: 1, strokeLeftWeight: 1,
};
