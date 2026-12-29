// Labels and read targets of a CompareTarget (pure). Targets are built by core/mapping targetFor, one per pair.
import type { CompareTarget } from '../../shared/spec';
import type { ModeTarget } from '../../shared/messages';
import type { CollectionSummary } from '../../shared/types';

/** Collection the target's mode belongs to: the extended collection when there is one, else the base collection. */
export function targetCollectionName(target: CompareTarget, collections: readonly CollectionSummary[]): string {
  const id = target.extensionCollectionId ?? target.brandCollectionId;
  return collections.find((c) => c.id === id)?.name ?? 'Unknown collection';
}

/** Name of the mode that is written: the new mode, else the existing one. */
export function targetModeName(target: CompareTarget): string {
  return target.newMode?.name ?? target.brandModeName;
}

/** "iOS · Brand", or "Web promo (new) · Brand" while the mode does not exist. */
export function figmaTargetLabel(target: CompareTarget, collections: readonly CollectionSummary[]): string {
  return `${targetModeName(target)}${target.newMode ? ' (new)' : ''} · ${targetCollectionName(target, collections)}`;
}

/** 'Mode "iOS" in Brand', or 'New mode "Web promo" in Brand, compared with "Acme"'. */
export function targetSummary(target: CompareTarget, collections: readonly CollectionSummary[]): string {
  const collection = targetCollectionName(target, collections);
  if (!target.newMode) return `Mode "${target.brandModeName}" in ${collection}`;
  return `New mode "${target.newMode.name}" in ${collection}, compared with "${target.brandModeName}"`;
}

/** Where the main thread / REST should resolve values (the baseline mode while the target's mode is new). */
export function modeTargetOf(target: CompareTarget): ModeTarget {
  return {
    collectionId: target.brandCollectionId,
    modeId: target.brandModeId,
    ...(target.extensionCollectionId ? { extensionCollectionId: target.extensionCollectionId } : {}),
  };
}

export function modeTargetKey(t: ModeTarget): string {
  return `${t.collectionId}|${t.modeId}|${t.extensionCollectionId ?? ''}`;
}

/** modeKey of the mode a target writes to: the same key as the ModeChoice it was built from. */
export function targetModeKey(target: CompareTarget): string {
  const collectionId = target.extensionCollectionId ?? target.brandCollectionId;
  return target.newMode ? target.newMode.tempId : `${collectionId}|${target.brandModeId}`;
}
