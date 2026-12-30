// UI contract of the Variables screen: one Figma component, its bound variables, and one column per code folder.
import type { SavedEdits } from '../../state/model';
import type { BranchList, ModeTarget } from '../../../shared/messages';
import type { CompareTarget, SpecField, SpecState, SpecValue, VariableType, VariableValue, VariantSelection } from '../../../shared/spec';
import type { RenderRequest } from '../../../core/webrender/types';
import type { FigmaComponentSummary, SourceId } from '../../../shared/types';
import type { SpecBox } from '../../lib/specRender';
import type { Loadable, MappingView } from '../builderTypes';
import type { VariantCoverage } from './coverageTypes';

export type { ClashCase, NameGap, SharedNeed, UnmatchedValue, VariantCoverage, VariantRest } from './coverageTypes';

/** A value ready to show: what a variable points at in one mode. */
export interface ShownValue {
  /** Id of the variable it is an alias of; names are not unique across collections. */
  readonly id?: string;
  /** Library variable it is an alias of, e.g. "blue/500". Absent for a plain value. */
  readonly name?: string;
  /** Concrete value (aliases followed); absent when it cannot be resolved. */
  readonly value?: VariableValue;
  /** "#1A73E8", "48", "Inter". */
  readonly text: string;
  /** CSS colour for the swatch. */
  readonly swatch?: string;
}

/** The variable a row writes to. */
export type VariableSlot =
  | {
      readonly kind: 'existing';
      readonly key: string;
      readonly variableId: string;
      readonly name: string;
      /** Made earlier for a property or state that Figma has no layer for. */
      readonly unused?: boolean;
    }
  | {
      /** The property has no variable of its own in the mode collection yet: one is created and bound. */
      readonly kind: 'new';
      readonly key: string;
      readonly name: string;
      readonly resolvedType: VariableType;
      readonly field: SpecField;
      readonly state: SpecState;
      /** Component variant whose layer it is for. */
      readonly variantKey: string;
      readonly scopes: readonly string[];
      /** Layer to bind; absent when Figma has no such layer or state. */
      readonly nodeId?: string;
      /** What the property shows today, for the modes that are not edited. */
      readonly seed?: VariableValue;
    };

/** One edited cell: a slot and a mode with the value to write. */
export interface VariableEdit {
  readonly key: string;
  readonly slot: VariableSlot;
  readonly target: CompareTarget;
  readonly modeName: string;
  readonly label: string;
  readonly field: SpecField;
  readonly state: SpecState;
  /** Component variant it was made for. With field, state and mode this is what the edit is about. */
  readonly variantKey: string;
  readonly before?: ShownValue;
  readonly after: ShownValue;
  /** An alias for a library variable, else the plain value. */
  readonly write: VariableValue;
}

export type CellStatus = 'match' | 'differs' | 'no-code';

export interface VariableCell {
  /** Edit key: slot + mode. */
  readonly key: string;
  readonly columnId: string;
  readonly code?: { readonly value: SpecValue; readonly text: string; readonly swatch?: string };
  /** Value to store so that the layer shows the code value (a layer's own paint opacity is divided out). */
  readonly wanted?: VariableValue;
  readonly before?: ShownValue;
  /** The edited value, else the current one. */
  readonly shown?: ShownValue;
  readonly edited: boolean;
  readonly status: CellStatus;
  /** The code does not have this variant, so there is no value to compare with. */
  readonly noVariant?: boolean;
  /** Why this mode cannot be edited, e.g. because two folders use it. */
  readonly problem?: string;
  /** Line under the cell, e.g. "8, code has 20". */
  readonly note: string;
}

export interface VariableRow {
  readonly key: string;
  readonly field: SpecField;
  readonly state: SpecState;
  readonly label: string;
  readonly slot: VariableSlot;
  /** Why it cannot be edited, e.g. a library collection. */
  readonly problem?: string;
  /** In column order. */
  readonly cells: readonly VariableCell[];
}

export interface SpecItem {
  readonly label: string;
  readonly text: string;
  readonly swatch?: string;
  readonly differs: boolean;
}

export interface PreviewSide {
  readonly box: SpecBox;
  /** Properties it does not set. They are drawn with a stand-in, which must not be shown as a value. */
  readonly unset: ReadonlySet<SpecField>;
  readonly items: readonly SpecItem[];
}

/** Code that can be run in the preview: a React component of a scanned web folder. */
export interface CodeRun {
  readonly sourceId: SourceId;
  readonly request: RenderRequest;
}

/** What Figma exports for the preview: a variant with its state, in one mode. */
export interface FigmaPictureRequest {
  readonly figma: FigmaComponentSummary;
  readonly variant: VariantSelection;
  readonly target: ModeTarget;
}

/** A variant value of Figma, and the names in the code that match nothing in Figma. */
export interface OtherNames {
  readonly value: string;
  readonly names: readonly string[];
}

/** One code folder, compared in its mode or in the default one. */
export interface ModeColumn {
  readonly id: string;
  readonly target: CompareTarget;
  /** The mode, or the folder when it has none. */
  readonly modeName: string;
  /** "iOS mode", or "Default mode (iOS)" for a folder without a mode. */
  readonly modeText: string;
  readonly sourceLabel: string;
  readonly fileName: string;
  /** Cells that differ from code. */
  readonly differs: number;
  /** Chosen variant values the code component does not have; its default is shown instead. */
  readonly missingVariant: readonly string[];
  /** Those of them that the code may have under another name. */
  readonly otherNames?: readonly OtherNames[];
  /** Values Figma has and the code does not, by name. The drawing of the code takes Figma's sizes and text styling for them. */
  readonly notInCode: readonly string[];
  readonly figma: PreviewSide;
  readonly code: PreviewSide;
  /** Web only; iOS and Android code cannot be run here. */
  readonly run?: CodeRun;
  /** The component as it is in Figma now; absent when edits of this mode are not in Figma yet. */
  readonly figmaPicture?: FigmaPictureRequest;
}

export interface VariantOption {
  readonly id: string;
  readonly label: string;
  readonly variant: VariantSelection;
  readonly state: SpecState;
}

export interface VariableCounts {
  readonly changed: number;
  readonly differs: number;
  readonly matches: number;
}

export interface VariablesView {
  readonly variant: VariantOption;
  readonly variants: readonly VariantOption[];
  readonly columns: readonly ModeColumn[];
  readonly rows: readonly VariableRow[];
  readonly counts: VariableCounts;
}

/** A value a new variable gets in a mode that was not edited. */
export interface FilledValue {
  readonly slotKey: string;
  /** Name of the variable. */
  readonly name: string;
  readonly modeId: string;
  readonly modeName: string;
  readonly value: ShownValue;
  readonly write: VariableValue;
  /** What the layer shows now, the code of the variant itself, the code of the default variant, or the value that was edited in another mode. */
  readonly source: 'layer' | 'own' | 'code' | 'edit';
}

/** The last thing that changed many values at once; it can be taken back until something else changes. */
export interface LastStep {
  readonly kind: 'matched' | 'discarded';
  /** Values it changed. */
  readonly count: number;
}

/** A variable, or a value that needs one, in one code folder. */
export interface InventoryValue {
  readonly status: CellStatus;
  readonly shown?: ShownValue;
  /** `token`: the name the code uses, e.g. "Color.brandPrimary". */
  readonly code?: { readonly text: string; readonly swatch?: string; readonly token?: string };
  /** `shown` is a new value that is not in Figma yet. */
  readonly edited?: boolean;
  /** Only these variants are changed, the others still need the value. */
  readonly changedIn?: string;
  /** What is left to do in the others, e.g. "Not set in Primary, small". */
  readonly left?: string;
  /** No code of a variant was found to compare with. */
  readonly noVariant?: boolean;
}

export interface InventoryItem {
  readonly key: string;
  /** Name of the variable, or the name a new one would get. */
  readonly name: string;
  readonly collection?: string;
  /** Properties it is for, e.g. "Background". */
  readonly uses: readonly string[];
  /** Variants whose code was compared with it. */
  readonly variants: readonly string[];
  /** In column order. */
  readonly values: readonly InventoryValue[];
  /** Library variable that has exactly this value already. */
  readonly suggestion?: string;
  readonly note?: string;
  /** Without a layer variable in Figma now, but every value is set and matches: nothing is left to do. */
  readonly settled?: boolean;
}

export type InventoryGroup = 'used' | 'missing' | 'notInCode';

/** Every variable of a component, over all variants and states. */
export interface Inventory {
  /** Number of variants compared, not counting their states. */
  readonly variants: number;
  /** Used in Figma, with a value in code. */
  readonly used: readonly InventoryItem[];
  /** Set in code, but the Figma layer has no variable for it. */
  readonly missing: readonly InventoryItem[];
  /** Used in Figma, but no code folder has a value for it. */
  readonly notInCode: readonly InventoryItem[];
}

export interface PickerVariable {
  readonly id: string;
  readonly name: string;
  readonly collection: string;
  readonly text: string;
  readonly swatch?: string;
  readonly exact: boolean;
}

export interface PickerList {
  readonly closest: readonly PickerVariable[];
  /** All of them, by name. */
  readonly all: readonly PickerVariable[];
}

/** How the preview shows Figma and the code of every mode. */
export type PreviewLayout = 'mode' | 'all' | 'layers' | 'parts';

/** One mode before and after the edits. */
export interface ChangedColumn {
  readonly id: string;
  readonly modeName: string;
  readonly before: SpecBox;
  readonly after: SpecBox;
  readonly code: SpecBox;
  /** Values that still differ from code with the edits. */
  readonly differs: number;
  /** Edited properties of the state that is drawn without a Figma layer: their variable is made, the drawing stays the same. */
  readonly noLayer: readonly string[];
  readonly notInCode: readonly string[];
  readonly missingVariant: readonly string[];
  /** Those of them that the code may have under another name. */
  readonly otherNames?: readonly OtherNames[];
  readonly run?: CodeRun;
}

/** A variant the edits change the look of. */
export interface ChangePreview {
  readonly variant: VariantOption;
  readonly columns: readonly ChangedColumn[];
}

/** Kept for the "Updated" screen and the report: the comparison as it was sent. */
export interface UpdateSummary {
  readonly componentName: string;
  readonly figmaName: string;
  readonly fileName: string;
  readonly collectionName: string;
  readonly branch: string;
  readonly updatedAt: string;
  readonly reportPage?: string;
  readonly simulated: boolean;
  readonly edits: readonly VariableEdit[];
  readonly view: VariablesView;
  /** What new variables get in the other modes. */
  readonly fills?: readonly FilledValue[];
  /** All variants, as they were when it was sent. */
  readonly coverage?: VariantCoverage;
}

export interface DraftRequest {
  readonly branch: string;
  readonly reportPage: string;
}

export interface UpdateRequest {
  readonly branchId: string;
  readonly reportPage?: string;
}

export interface VariablesApi {
  /** The open component. */
  readonly mapping?: MappingView;
  /** 'idle' while no Figma component or no code is chosen. */
  readonly view: Loadable<VariablesView>;
  /** Library file the values are picked from. */
  readonly fileName: string;
  readonly collectionName: string;
  /** Every edit of the open component, also of variants not shown now. */
  readonly edits: readonly VariableEdit[];
  /** What new variables get in the modes that were not edited. */
  readonly fills?: readonly FilledValue[];
  /** Edits of all components, to be saved; `restore` puts them back. */
  readonly allEdits: SavedEdits;
  restore(edits: SavedEdits): void;
  open(mappingId: string): void;
  retry(): void;
  setVariant(id: string): void;
  /** Kept while other components are opened. */
  readonly layout: PreviewLayout;
  setLayout(layout: PreviewLayout): void;
  /** What the edits change, per variant; the shown variant first. */
  changePreviews(): readonly ChangePreview[];
  /** Every variable of the open component, with the edits; undefined while it is read. */
  inventory(): Inventory | undefined;
  /** What still differs over all variants; undefined while the component is read. */
  coverage(): VariantCoverage | undefined;
  /** The report as it would be made now; nothing is sent. */
  draft(request: DraftRequest): UpdateSummary | undefined;
  /** Library variables that fit the row, closest to the code value first. */
  options(row: VariableRow, cell: VariableCell): PickerList;
  /** Points the cell at a library variable. */
  pickVariable(row: VariableRow, cell: VariableCell, variableId: string): void;
  /** Writes a typed value; false when it is not a value for this row. */
  setCustom(row: VariableRow, cell: VariableCell, text: string): boolean;
  /** Puts one cell back to what Figma has now. */
  resetValue(cell: VariableCell): void;
  matchAll(): void;
  discard(): void;
  readonly lastStep?: LastStep;
  /** Takes the last step back; does nothing without one. */
  undo(): void;
  readonly branches: Loadable<BranchList>;
  loadBranches(): void;
  readonly updating: boolean;
  readonly updateError?: string;
  /** Resolves true when the branch was updated; `updated` then describes it. */
  update(request: UpdateRequest): Promise<boolean>;
  readonly updated?: UpdateSummary;
}
