// Shows a temporary instance in the modes of a target: the collection's mode, and that of the platform extension.
import { extensionModeFor } from '../../core/variables/resolve';
import type { ModeTarget } from '../../shared/messages';
import { toCollectionSummary } from '../handlers/library';
import type { CollectionLike } from '../handlers/library';
import type { Loose } from './nodeSnapshot';

/** Far outside any realistic canvas content so the temporary instance never overlaps the user's work. */
export const OFF_CANVAS = -100_000;

export type Instance = Loose & {
  x: number;
  y: number;
  setExplicitVariableModeForCollection(collection: unknown, modeId: string): void;
  exportAsync(settings: unknown): Promise<Uint8Array>;
  remove(): void;
};

export interface ModeSetting {
  readonly collection: VariableCollection;
  readonly modeId: string;
}

/** Every mode to set for a target. */
export async function modeSettings(target: ModeTarget): Promise<ModeSetting[]> {
  // A file without variable collections has no modes to set.
  if (target.collectionId === '') return [];
  const brand = await figma.variables.getVariableCollectionByIdAsync(target.collectionId);
  if (!brand) throw new Error('The Brand collection was not found. Refresh the library and try again.');
  const own = { collection: brand, modeId: target.modeId };
  if (!target.extensionCollectionId) return [own];
  const ext = await figma.variables.getVariableCollectionByIdAsync(target.extensionCollectionId);
  if (!ext) throw new Error('The platform extension was not found. Refresh the library and try again.');
  const summary = toCollectionSummary(ext as unknown as CollectionLike);
  const childMode = extensionModeFor({ collections: [summary], variables: [], overrides: {} }, summary.id, target.modeId);
  if (!childMode) throw new Error(`The extension "${summary.name}" has no mode for the selected brand.`);
  return [own, { collection: ext, modeId: childMode }];
}

export function applyModes(instance: Instance, settings: readonly ModeSetting[]): void {
  settings.forEach(({ collection, modeId }) => instance.setExplicitVariableModeForCollection(collection, modeId));
}
