// Minimal typed shapes of the Figma REST responses/bodies used by the plugin.
// Only fields we read are declared; Figma may return more.

export interface MeResponse {
  readonly id: string;
  readonly email: string;
  readonly handle: string;
  readonly img_url?: string;
}

export interface FigmaDocumentNode {
  readonly id: string;
  readonly name: string;
  readonly type: string;
  readonly children?: readonly FigmaDocumentNode[];
}

export interface FileResponse {
  readonly name: string;
  readonly lastModified: string;
  readonly version: string;
  readonly document?: FigmaDocumentNode;
  readonly role?: string;
  readonly editorType?: string;
  readonly thumbnailUrl?: string;
}

export interface ComponentMeta {
  readonly key: string;
  readonly name: string;
  readonly node_id: string;
  readonly file_key: string;
  readonly description?: string;
  readonly containing_frame?: {
    readonly name?: string;
    readonly nodeId?: string;
    readonly containingStateGroup?: { readonly name?: string; readonly nodeId?: string };
  };
}

export interface ComponentsResponse {
  readonly meta: { readonly components: readonly ComponentMeta[] };
}

export interface ComponentSetsResponse {
  readonly meta: { readonly component_sets: readonly ComponentMeta[] };
}

export interface RestVariableMode {
  readonly modeId: string;
  readonly name: string;
  readonly parentModeId?: string;
}

export interface RestVariableCollection {
  readonly id: string;
  readonly key?: string;
  readonly name: string;
  readonly modes: readonly RestVariableMode[];
  readonly defaultModeId?: string;
  readonly remote?: boolean;
  readonly hiddenFromPublishing?: boolean;
  readonly variableIds: readonly string[];
  readonly isExtension?: boolean;
  readonly parentVariableCollectionId?: string;
  readonly rootVariableCollectionId?: string;
  readonly variableOverrides?: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
}

export interface RestVariable {
  readonly id: string;
  readonly name?: string;
  readonly key?: string;
  readonly variableCollectionId?: string;
  readonly resolvedType?: 'BOOLEAN' | 'FLOAT' | 'STRING' | 'COLOR';
  readonly valuesByMode?: Readonly<Record<string, unknown>>;
  readonly remote?: boolean;
  readonly description?: string;
  readonly hiddenFromPublishing?: boolean;
  readonly scopes?: readonly string[];
  readonly codeSyntax?: Readonly<Partial<Record<'WEB' | 'ANDROID' | 'iOS', string>>>;
}

export interface LocalVariablesResponse {
  readonly status?: number;
  readonly error?: boolean;
  readonly meta: {
    readonly variables: Readonly<Record<string, RestVariable>>;
    readonly variableCollections: Readonly<Record<string, RestVariableCollection>>;
  };
}

export type PostAction = 'CREATE' | 'UPDATE' | 'DELETE';

export interface PostVariableCollectionChange {
  readonly action: PostAction;
  readonly id: string;
  readonly name?: string;
  readonly initialModeId?: string;
  readonly hiddenFromPublishing?: boolean;
  readonly parentVariableCollectionId?: string;
  /** Key = PARENT collection mode id, value = temp mode id for the new extension. */
  readonly initialModeIdToParentModeIdMapping?: Readonly<Record<string, string>>;
}

export interface PostVariableModeChange {
  readonly action: PostAction;
  readonly id: string;
  readonly name?: string;
  readonly variableCollectionId: string;
}

export interface PostVariableChange {
  readonly action: PostAction;
  readonly id: string;
  readonly name?: string;
  readonly variableCollectionId?: string;
  readonly resolvedType?: 'BOOLEAN' | 'FLOAT' | 'STRING' | 'COLOR';
  readonly description?: string;
  readonly hiddenFromPublishing?: boolean;
  readonly scopes?: readonly string[];
  readonly codeSyntax?: Readonly<Partial<Record<'WEB' | 'ANDROID' | 'iOS', string>>>;
}

export interface PostVariableModeValue {
  readonly variableId: string;
  readonly modeId: string;
  readonly value: unknown;
}

export interface PostVariablesBody {
  readonly variableCollections?: readonly PostVariableCollectionChange[];
  readonly variableModes?: readonly PostVariableModeChange[];
  readonly variables?: readonly PostVariableChange[];
  readonly variableModeValues?: readonly PostVariableModeValue[];
}

export interface PostVariablesResponse {
  readonly status?: number;
  readonly error?: boolean;
  readonly meta: { readonly tempIdToRealId: Readonly<Record<string, string>> };
}

/** A node from GET /v1/files/:key/nodes. Kept loose (unknown fields): restNodes.ts parses it defensively. */
export type RestNodeJson = Readonly<Record<string, unknown>>;

export interface NodesResponseEntry {
  readonly document: RestNodeJson;
  readonly components?: Readonly<Record<string, unknown>>;
  readonly componentSets?: Readonly<Record<string, unknown>>;
}

export interface NodesResponse {
  readonly name: string;
  readonly lastModified?: string;
  readonly version?: string;
  /** Null for ids that do not exist in the file. */
  readonly nodes: Readonly<Record<string, NodesResponseEntry | null>>;
}

export type ImageFormat = 'png' | 'jpg' | 'svg' | 'pdf';

export interface ImagesResponse {
  readonly err: string | null;
  /** Node id → temporary image URL (null when the node could not be rendered). */
  readonly images: Readonly<Record<string, string | null>>;
}
