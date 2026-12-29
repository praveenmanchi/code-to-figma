// Groups the rows of all links by the Figma layer property they are about, and picks the one variable it gets
// (docs/multi-source-mapping.md rule 8). Pure.
import { bindEvidence } from '../recommend/candidates';
import { valuesEqual } from '../recommend/fields';
import { brandWriteProblem, codeValueOf, coerceToType, valueFitsType } from '../recommend/writable';
import { slotVariant } from '../recommend/naming';
import { findVariable } from '../variables/resolve';
import { storedValue, type Destination } from './destination';
import type { CompareTarget, NewVariableSpec, PropertyDiff, RecAction, Recommendation, VariableCatalog, VariableInfo, VariableRef, VariableValue } from '../../shared/spec';

/** One link: its comparison and recommendations, written to its own target. */
export interface BuildPair {
  readonly pairId: string;
  readonly mappingId: string;
  readonly target: CompareTarget;
  readonly diffs: readonly PropertyDiff[];
  readonly recommendations: readonly Recommendation[];
}

/**
 * 'write' = selected; 'follow' = nothing to decide on its own (it matches), so it joins what the others do;
 * 'out' = deselected, kept or ignored by the user, or without a code value.
 */
export type EntryRole = 'write' | 'follow' | 'out';

export interface SlotEntry {
  readonly pair: BuildPair;
  readonly dest: Destination;
  readonly diff?: PropertyDiff;
  readonly rec: Recommendation;
  readonly role: EntryRole;
}

export interface Slot {
  readonly key: string;
  readonly mappingId: string;
  readonly entries: readonly SlotEntry[];
}

const WRITING: ReadonlySet<RecAction> = new Set<RecAction>(['override', 'alias', 'bind', 'create-variable']);

/** A keep that offers no writing action was not the user's decision; one that does means "leave this alone". */
export function roleOf(rec: Recommendation, diff: PropertyDiff | undefined): EntryRole {
  if (WRITING.has(rec.action)) return rec.selected ? 'write' : 'out';
  const automaticKeep = rec.action === 'keep' && !rec.options.some((o) => WRITING.has(o));
  return automaticKeep && diff?.code?.value !== undefined ? 'follow' : 'out';
}

/** Layer + field, whatever the mapping: a layer property can only be bound once. Without a layer: mapping + property. */
function slotKeyOf(pair: BuildPair, diff: PropertyDiff | undefined, diffId: string): string {
  if (!diff) return `row|${pair.pairId}|${diffId}`;
  if (diff.figma) return `layer|${diff.figma.nodeId}|${diff.field}`;
  const variant = Object.entries(slotVariant(diff, pair.diffs) ?? {}).map(([k, v]) => `${k}=${v}`).sort().join(',');
  return `missing|${pair.mappingId}|${diff.field}|${diff.state}|${variant}`;
}

/** Slots in order of first appearance; entries in pair order. */
export function groupSlots(pairs: readonly BuildPair[], destOf: (pair: BuildPair) => Destination): Slot[] {
  const slots = new Map<string, Slot>();
  pairs.forEach((pair) => {
    const dest = destOf(pair);
    const diffs = new Map(pair.diffs.map((d) => [d.id, d]));
    pair.recommendations.forEach((rec) => {
      const diff = diffs.get(rec.diffId);
      const key = slotKeyOf(pair, diff, rec.diffId);
      const entry: SlotEntry = { pair, dest, rec, role: roleOf(rec, diff), ...(diff ? { diff } : {}) };
      const slot = slots.get(key);
      slots.set(key, slot ? { ...slot, entries: [...slot.entries, entry] } : { key, mappingId: pair.mappingId, entries: [entry] });
    });
  });
  return [...slots.values()];
}

export type EntryValue =
  | { readonly kind: 'value'; readonly value: VariableValue }
  | { readonly kind: 'none' }
  | { readonly kind: 'problem'; readonly reason: string };

/** The code value of an entry as it would be stored in an existing variable, or in a new one of the given type. */
export function entryValue(entry: SlotEntry, into: VariableInfo | NewVariableSpec, catalog: VariableCatalog): EntryValue {
  const value = entry.role === 'out' || !entry.diff ? undefined : codeValueOf(entry.diff) ?? entry.rec.value;
  if (!value || !entry.diff) return { kind: 'none' };
  const misfit: EntryValue = { kind: 'problem', reason: `${into.name} is ${into.resolvedType}; a ${value.type} value can't be written` };
  if (!('id' in into)) return valueFitsType(value, into.resolvedType) ? { kind: 'value', value } : misfit;
  const coerced = coerceToType(catalog, value, entry.diff.field, into);
  if (coerced.kind === 'ok') return { kind: 'value', value: coerced.value };
  return coerced.kind === 'review' ? { kind: 'problem', reason: coerced.reason } : misfit;
}

/** `rivals`: other variables rows asked for: an alias for an existing one, the name (a string) for a new one. */
export type Choice =
  | { readonly kind: 'bind'; readonly ref: VariableRef; readonly rivals: readonly VariableValue[] }
  | { readonly kind: 'create'; readonly spec: NewVariableSpec; readonly rivals: readonly VariableValue[] };

type Proposal = { readonly entry: SlotEntry; readonly ref?: VariableRef; readonly spec?: NewVariableSpec };

function proposalsOf(slot: Slot): Proposal[] {
  return slot.entries.flatMap((entry): Proposal[] => {
    if (entry.role !== 'write' || !entry.diff) return [];
    if (entry.rec.action === 'bind' && entry.rec.targetVariable) return [{ entry, ref: entry.rec.targetVariable }];
    if (entry.rec.action === 'create-variable' && entry.rec.newVariable) return [{ entry, spec: entry.rec.newVariable }];
    return [];
  });
}

/** True when every link that takes part already finds its own value in the variable. */
function holdsAll(slot: Slot, variable: VariableInfo, catalog: VariableCatalog): boolean {
  return slot.entries.every((e) => {
    const wanted = entryValue(e, variable, catalog);
    if (wanted.kind === 'none' || !e.diff) return true;
    const now = storedValue(catalog, e.dest, variable, e.diff.field);
    return wanted.kind === 'value' && now !== undefined && valuesEqual(now, wanted.value);
  });
}

const distinct = (refs: readonly VariableRef[]): VariableRef[] => refs.filter((r, i) => refs.findIndex((o) => o.id === r.id) === i);

/**
 * The one variable of the slot, or undefined when no selected row binds or creates one. An action the user switched to
 * beats defaults. Then: a writable variable its token points at, one that already holds every value, a new variable,
 * any writable variable, anything else.
 */
export function chooseVariable(slot: Slot, catalog: VariableCatalog): Choice | undefined {
  const all = proposalsOf(slot);
  const manual = all.filter((p) => p.entry.rec.action !== p.entry.rec.options[0]);
  const pool = manual.length > 0 ? manual : all;
  const binds = pool.flatMap((p) => {
    if (!p.ref) return [];
    const variable = findVariable(catalog, p.ref.id);
    const { target } = p.entry.pair;
    const writable = brandWriteProblem(catalog, target, variable) === undefined;
    return [{ ref: p.ref, variable, writable, evidence: variable ? bindEvidence(variable, p.entry.diff?.code?.tokenRef, target.platform) : 0 }];
  });
  const pointed = [...binds].filter((b) => b.writable && b.evidence > 0).sort((a, b) => b.evidence - a.evidence)[0];
  const holding = binds.find((b) => b.variable && holdsAll(slot, b.variable, catalog));
  const spec = pool.find((p) => p.spec)?.spec;
  const refs = distinct(binds.map((b) => b.ref));
  const bind = pointed ?? holding ?? (spec ? undefined : binds.find((b) => b.writable) ?? binds[0]);
  const aliases = refs.filter((r) => r.id !== bind?.ref.id).map((r): VariableValue => ({ type: 'alias', id: r.id }));
  if (bind) {
    const created: VariableValue[] = manual.length > 0 && spec ? [{ type: 'string', value: spec.name }] : [];
    return { kind: 'bind', ref: bind.ref, rivals: [...aliases, ...created] };
  }
  // Creating over a default bind is not a disagreement; over a bind the user asked for, it is.
  if (spec) return { kind: 'create', spec, rivals: manual.length > 0 ? aliases : [] };
  return undefined;
}
