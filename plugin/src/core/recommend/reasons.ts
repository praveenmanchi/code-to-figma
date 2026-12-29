// One-line explanations for recommendations, shown in the table and the report.
import { findCollection } from '../variables/resolve';
import { formatValue, toVariableValue } from './fields';
import { figmaSeedValue, undoPaintOpacity } from './writable';
import type { Platform } from '../../shared/types';
import type { CompareTarget, OverrideScope, PropertyDiff, RecAction, Recommendation, VariableCatalog } from '../../shared/spec';

export interface ReasonLabels {
  /** Undefined = unknown (no context). Null = no extension: writes go to the base collection. */
  readonly extensionName?: string | null;
  /** The mode written to (the new mode's name while it does not exist yet). */
  readonly brandModeName?: string;
  readonly collectionName?: string;
  /** The mode is created on apply. */
  readonly isNewMode?: boolean;
  readonly nameOf?: (id: string) => string | undefined;
  /** Target platform, for notes such as "base value seeded from iOS code". */
  readonly platform?: Platform;
}

const PLATFORM_NAMES: Readonly<Record<Platform, string>> = { ios: 'iOS', android: 'Android', web: 'web' };

const capitalize = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export function labelsFor(catalog: VariableCatalog, target: CompareTarget): ReasonLabels {
  const existing = target.extensionCollectionId ? findCollection(catalog, target.extensionCollectionId)?.name ?? 'the platform extension' : undefined;
  const extensionName = existing ?? target.createExtensionName ?? null;
  const nameOf = (id: string): string | undefined => catalog.variables.find((v) => v.id === id)?.name;
  return {
    extensionName,
    brandModeName: target.newMode?.name ?? target.brandModeName,
    collectionName: findCollection(catalog, target.brandCollectionId)?.name ?? 'Brand',
    isNewMode: target.newMode !== undefined,
    nameOf,
    platform: target.platform,
  };
}

function scopeLabel(scope: OverrideScope, labels: ReasonLabels): string {
  return scope === 'all-brands' ? 'all brands' : labels.brandModeName ?? 'this brand';
}

function where(scope: OverrideScope, labels: ReasonLabels): string {
  const scopeText = scopeLabel(scope, labels);
  if (labels.extensionName === null) {
    const collection = labels.collectionName ?? 'Brand';
    if (scope === 'all-brands') return ` in base ${collection} (${scopeText}) — no platform extension`;
    return ` in ${collection} · ${scopeText}${labels.isNewMode ? ' (new mode)' : ''}`;
  }
  if (labels.extensionName === undefined) return ` (${scopeText})`;
  return ` in ${labels.extensionName} (${scopeText})`;
}

/** Note for a property the Figma component does not have at all. */
export function missingInFigmaNote(diff: PropertyDiff): string {
  if (diff.state === 'default') return `Figma component has no ${diff.label.toLowerCase()} — add it and bind it`;
  const state = capitalize(diff.state);
  return `Figma component lacks the ${state} state — add a ${state} variant and bind it`;
}

export type ReasonInput = Pick<Recommendation, 'variable' | 'targetVariable' | 'newVariable' | 'value' | 'scope' | 'notes'>;

export interface ReasonExtras {
  readonly diff?: PropertyDiff;
  /** Why the bind target was chosen, e.g. "code syntax matches Color.brandPrimary". */
  readonly why?: string;
  /** Extra sentence, e.g. why an override on the bound variable was not offered. */
  readonly note?: string;
}

const WRITES_VALUE: ReadonlySet<RecAction> = new Set<RecAction>(['override', 'alias', 'bind', 'create-variable']);
const REVIEW_PREFIX = 'Review: ';
const SEEDED_PREFIX = 'Base value seeded from ';

/** Notes derived from the diff: paint opacity that can't be divided out, and a base value seeded from platform code. */
function derivedNotes(rec: ReasonInput, labels: ReasonLabels, diff: PropertyDiff | undefined): string[] {
  const notes: string[] = [];
  if (diff?.code?.value) {
    const warning = undoPaintOpacity(toVariableValue(diff.code.value, diff.field), diff.field, diff.figma?.paintOpacity).warning;
    if (warning) notes.push(`${REVIEW_PREFIX}${warning}`);
  }
  const seeded = rec.newVariable !== undefined && figmaSeedValue(diff, rec.newVariable.resolvedType) === undefined;
  if (seeded && typeof labels.extensionName === 'string') {
    const platform = labels.platform ? PLATFORM_NAMES[labels.platform] : 'platform';
    notes.push(`${SEEDED_PREFIX}${platform} code (also set as an override in ${labels.extensionName}) — review the base value`);
  }
  return notes;
}

const isDerived = (note: string): boolean => note.startsWith(REVIEW_PREFIX) || note.startsWith(SEEDED_PREFIX);

/** True when a note applies to the action: paint warnings to writes, seeded-base notes to create, others always. */
function appliesTo(action: RecAction, note: string): boolean {
  if (note.startsWith(SEEDED_PREFIX)) return action === 'create-variable';
  if (note.startsWith(REVIEW_PREFIX)) return WRITES_VALUE.has(action);
  return true;
}

/**
 * Every review / "Not overriding" note of a recommendation, whatever the action, for storing on it so the reason
 * can be rebuilt later. Fresh values (note, diff) win; without them the notes stored on `rec` are reused.
 */
export function collectNotes(rec: ReasonInput, labels: ReasonLabels, extras: ReasonExtras = {}): string[] {
  const stored = rec.notes ?? [];
  const context = extras.note ? [extras.note] : stored.filter((n) => !isDerived(n));
  const derived = extras.diff ? derivedNotes(rec, labels, extras.diff) : stored.filter(isDerived);
  return [...context, ...derived];
}

/** The notes of a recommendation that apply to an action, as sentences to append. */
export function notesText(action: RecAction, notes: readonly string[]): string {
  return notes.filter((n) => appliesTo(action, n)).map((n) => `. ${n}`).join('');
}

function writeReason(action: RecAction, rec: ReasonInput, labels: ReasonLabels, extras: ReasonExtras): string | undefined {
  const val = rec.value ? formatValue(rec.value, labels.nameOf) : '?';
  const note = extras.diff?.status === 'missing-in-figma' ? `. ${missingInFigmaNote(extras.diff)}` : '';
  const why = extras.why ? ` (${extras.why})` : '';
  if (action === 'override' && rec.variable) return `Override ${rec.variable.name} = ${val}${where(rec.scope, labels)}`;
  if (action === 'alias' && rec.variable && rec.targetVariable) {
    return `Alias ${rec.variable.name} → ${rec.targetVariable.name}${where(rec.scope, labels)}`;
  }
  if (action === 'bind' && rec.targetVariable) return `Bind to ${rec.targetVariable.name}${why}${note}`;
  if (action === 'create-variable' && rec.newVariable) return `Create ${rec.newVariable.name} = ${val} and bind it${note}`;
  return undefined;
}

/** Reason for an action, with the notes that apply to it. Keep/ignore (and actions missing their data) fall back to `fallback`. */
export function reasonFor(action: RecAction, rec: ReasonInput, labels: ReasonLabels, extras: ReasonExtras = {}, fallback?: string): string {
  const notes = collectNotes(rec, labels, extras);
  const written = writeReason(action, rec, labels, extras);
  if (written !== undefined) return `${written}${notesText(action, notes)}`;
  if (action === 'ignore') return 'Ignored — nothing will be written';
  return fallback ?? `Kept as is — nothing will be written${notesText(action, notes)}`;
}
