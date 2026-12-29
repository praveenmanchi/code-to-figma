// Where one link reads and writes: its own mode of the mode collection (base, extended, or created on apply).
import { findCollection, findVariable, rawValue, resolveVariable } from '../variables/resolve';
import { codeSyntaxPlatform } from '../recommend/fields';
import { fromVariableScale } from '../recommend/writable';
import { claimedValue, type Ledger } from './claims';
import type { CodeSyntaxPlatform, CompareTarget, OverrideScope, SpecField, VariableCatalog, VariableInfo, VariableValue } from '../../shared/spec';

export interface Destination {
  readonly target: CompareTarget;
  /** Extension (real or temp id) that takes the writes; undefined = the base collection. */
  readonly extId?: string;
  /** Ledger slot. */
  readonly slot: string;
  /** Mode id written to: the temp id while the mode is new. */
  readonly ownMode: string;
  /** Existing modes of the base collection. */
  readonly baseModes: readonly string[];
  readonly platform: CodeSyntaxPlatform;
}

export function destinationOf(target: CompareTarget, catalog: VariableCatalog, tempExtensionId: string | undefined): Destination {
  const modes = findCollection(catalog, target.brandCollectionId)?.modes.map((m) => m.id) ?? [];
  const extId = target.extensionCollectionId ?? tempExtensionId;
  return {
    target,
    ...(extId !== undefined ? { extId } : {}),
    slot: extId ?? 'base',
    ownMode: target.newMode?.tempId ?? target.brandModeId,
    baseModes: modes.length > 0 ? modes : [target.brandModeId],
    platform: codeSyntaxPlatform(target.platform),
  };
}

/** Modes a write of this scope reaches: the link's own mode; every mode only for old "all brands" targets. */
export function writeModes(dest: Destination, scope: OverrideScope): readonly string[] {
  if (scope !== 'all-brands') return [dest.ownMode];
  return dest.target.newMode ? [...dest.baseModes, dest.ownMode] : dest.baseModes;
}

/** Mode to read for a write mode: a new mode starts as a copy of the baseline mode. */
const readMode = (dest: Destination, modeId: string): string => (modeId === dest.target.newMode?.tempId ? dest.target.brandModeId : modeId);

/** What a variable holds now in a mode of the destination, in change-set units. */
export function storedValue(catalog: VariableCatalog, dest: Destination, variable: VariableInfo, field: SpecField, modeId: string = dest.ownMode): VariableValue | undefined {
  const at = { modeId: readMode(dest, modeId), extensionCollectionId: dest.target.extensionCollectionId };
  const resolved = resolveVariable(catalog, variable.id, at);
  return resolved ? fromVariableScale(catalog, resolved.value, field, variable) : undefined;
}

const MAX_DEPTH = 16;

/** What a variable will hold in the link's own mode once every claimed write is applied (aliases followed). */
export function valueAfter(catalog: VariableCatalog, ledger: Ledger, dest: Destination, variableId: string, field: SpecField): VariableValue | undefined {
  const at = { modeId: dest.target.brandModeId, extensionCollectionId: dest.target.extensionCollectionId };
  let id = variableId;
  for (let depth = 0; depth < MAX_DEPTH; depth++) {
    const claimed = claimedValue(ledger, dest.slot, id, dest.ownMode);
    if (claimed && claimed.type !== 'alias') return claimed;
    const variable = findVariable(catalog, id);
    const value = claimed ?? (variable ? rawValue(catalog, variable, at).value : undefined);
    if (!value) return undefined;
    if (value.type !== 'alias') return fromVariableScale(catalog, value, field, variable);
    id = value.id;
  }
  return undefined;
}
