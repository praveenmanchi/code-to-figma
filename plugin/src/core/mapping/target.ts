// ModeChoice → CompareTarget: where a link's values are read from and written to.
import type { CollectionSummary, Platform } from '../../shared/types';
import type { CompareTarget, ModeChoice } from '../../shared/spec';
import { modeCollections, newModeTempId, settledChoice } from './modes';

/** A write only ever touches the link's own mode (rule 6). */
const OWN_MODE_SCOPE: CompareTarget['scope'] = { dimensions: 'this-brand', colors: 'this-brand' };

function newModeTarget(collection: CollectionSummary, name: string, platform: Platform): CompareTarget | undefined {
  const baseline = collection.modes[0];
  if (collection.isExtension || !baseline || name.trim() === '') return undefined;
  return {
    brandCollectionId: collection.id,
    brandModeId: baseline.id,
    brandModeName: baseline.name,
    newMode: { tempId: newModeTempId(collection.id, name), name: name.trim() },
    platform,
    scope: OWN_MODE_SCOPE,
  };
}

/**
 * Target of a mode. Extended mode: the parent collection and parent mode, read through the extension. New mode: the
 * collection's first mode as baseline plus `newMode`. Undefined when the mode does not exist (any more), is a new mode
 * in an extended collection, or belongs to an extension of an extension.
 */
export function targetFor(choice: ModeChoice, collections: readonly CollectionSummary[], platform: Platform): CompareTarget | undefined {
  const settled = settledChoice(choice, collections);
  const collection = collections.find((c) => c.id === settled.collectionId);
  if (!collection) return undefined;
  if (settled.kind === 'new') return newModeTarget(collection, settled.name, platform);
  const mode = collection.modes.find((m) => m.id === settled.modeId);
  if (!mode) return undefined;
  if (!collection.isExtension) {
    return { brandCollectionId: collection.id, brandModeId: mode.id, brandModeName: mode.name, platform, scope: OWN_MODE_SCOPE };
  }
  const parent = collections.find((c) => c.id === collection.parentId);
  if (!parent || parent.isExtension || !mode.parentModeId) return undefined;
  return {
    brandCollectionId: parent.id,
    brandModeId: mode.parentModeId,
    brandModeName: mode.name,
    platform,
    extensionCollectionId: collection.id,
    scope: OWN_MODE_SCOPE,
  };
}

/**
 * Target of code without a mode: the first mode of the collection, which is what the component shows by default. In a
 * file without collections the ids are empty: layers are read as they are, and there is nowhere to write to.
 */
export function defaultTarget(collections: readonly CollectionSummary[], collectionId: string | undefined, platform: Platform): CompareTarget {
  const usable = modeCollections(collections);
  const collection = usable.find((c) => c.id === collectionId) ?? usable[0];
  const target = collection && targetFor({ kind: 'existing', collectionId: collection.id, modeId: collection.modes[0].id }, collections, platform);
  return target ?? { brandCollectionId: '', brandModeId: '', brandModeName: '', platform, scope: OWN_MODE_SCOPE };
}
