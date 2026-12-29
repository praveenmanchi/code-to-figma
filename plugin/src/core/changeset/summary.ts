// Human-readable grouping of a change set for the review screen (wireframe screen 6).
import { findCollection, findVariable } from '../variables/resolve';
import { formatValue } from '../recommend/fields';
import type { BuildConflict } from './claims';
import type { ChangeOp, ChangeSet, CodeSyntaxPlatform, VariableCatalog } from '../../shared/spec';

export type ChangeSummaryKind = 'ext' | 'mode' | 'var' | 'override' | 'alias' | 'bind' | 'code' | 'value';

export interface ChangeSummaryItem {
  readonly kind: ChangeSummaryKind;
  readonly title: string;
  readonly detail: string;
  readonly count: number;
}

const PLATFORM_LABEL: Readonly<Record<CodeSyntaxPlatform, string>> = { iOS: 'iOS', ANDROID: 'Android', WEB: 'Web' };
const MAX_NAMES = 6;

export interface Namer {
  readonly variable: (id: string) => string;
  readonly collection: (id: string) => string;
  /** A mode of any collection, or a mode created in the change set. */
  readonly mode: (id: string) => string;
}

/** Names for real ids (catalog) and temp ids (ops earlier in the change set). */
export function namerFor(cs: ChangeSet, catalog: VariableCatalog): Namer {
  const created = new Map<string, string>();
  cs.ops.forEach((op) => {
    if (op.op === 'create-variable' || op.op === 'create-extension' || op.op === 'create-mode') created.set(op.tempId, op.name);
  });
  return {
    variable: (id) => findVariable(catalog, id)?.name ?? created.get(id) ?? id,
    collection: (id) => findCollection(catalog, id)?.name ?? created.get(id) ?? id,
    mode: (id) => catalog.collections.flatMap((c) => c.modes).find((m) => m.id === id)?.name ?? created.get(id) ?? id,
  };
}

const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`;

function nameList(names: readonly string[]): string {
  const unique = [...new Set(names)];
  const shown = unique.slice(0, MAX_NAMES).join(', ');
  return unique.length > MAX_NAMES ? `${shown} +${unique.length - MAX_NAMES} more` : shown;
}

type Op<K extends ChangeOp['op']> = Extract<ChangeOp, { op: K }>;
const ofKind = <K extends ChangeOp['op']>(ops: readonly ChangeOp[], kind: K): Op<K>[] => ops.filter((o): o is Op<K> => o.op === kind);

function groupBy<T>(items: readonly T[], key: (item: T) => string): [string, T[]][] {
  const groups = new Map<string, T[]>();
  items.forEach((item) => groups.set(key(item), [...(groups.get(key(item)) ?? []), item]));
  return [...groups.entries()];
}

/** Collection a base write goes to: the variable's own, else (unknown variable) the first target's. */
export function writtenCollection(cs: ChangeSet, catalog: VariableCatalog, variableId: string): string {
  const created = ofKind(cs.ops, 'create-variable').find((o) => o.tempId === variableId);
  return findVariable(catalog, variableId)?.collectionId ?? created?.collectionId ?? cs.targets[0]?.brandCollectionId ?? '';
}

/** One line per contradiction, e.g. for the warnings on the review screen. */
export function conflictMessage(conflict: BuildConflict, cs: ChangeSet, catalog: VariableCatalog): string {
  const n = namerFor(cs, catalog);
  const name = n.variable(conflict.variableId);
  if (conflict.kind === 'binding') {
    const others = conflict.values.slice(1).map((v) => (v.type === 'alias' ? n.variable(v.id) : formatValue(v)));
    return `${conflict.property ?? 'One layer property'}: rows ask for different variables; ${name} is used for every mode, not ${others.join(', ')}`;
  }
  if (conflict.kind === 'appearance') {
    const [after, now] = conflict.values.map((v) => formatValue(v, n.variable));
    return `${conflict.property ?? 'One layer property'}: ${conflict.modeIds.map(n.mode).join(', ')} will show ${after} instead of ${now}, because the layer is bound to ${name} and no code value is written there`;
  }
  const values = conflict.values.map((v) => formatValue(v, n.variable)).join(', ');
  const what = conflict.kind === 'code-syntax' ? `${conflict.modeIds.join(', ')} code syntaxes` : `values for ${conflict.modeIds.map(n.mode).join(', ')}`;
  return `${name}: ${conflict.values.length} different ${what} requested (${values}); the first one is used`;
}

function writeItems(cs: ChangeSet, catalog: VariableCatalog, n: Namer): ChangeSummaryItem[] {
  const overrides = ofKind(cs.ops, 'set-override');
  const values = ofKind(cs.ops, 'set-value');
  const collectionName = (o: Op<'set-value'>): string => findCollection(catalog, writtenCollection(cs, catalog, o.variableId))?.name ?? 'Brand';
  const aliases = [...overrides, ...values].filter((o) => o.value.type === 'alias');
  const plainOverrides = overrides.filter((o) => o.value.type !== 'alias');
  const plainValues = values.filter((o) => o.value.type !== 'alias');
  const overrideItems = groupBy(plainOverrides, (o) => o.collectionId).map(([collectionId, ops]): ChangeSummaryItem => ({
    kind: 'override', title: `Write overrides in ${n.collection(collectionId)} ×${ops.length}`, detail: nameList(ops.map((o) => n.variable(o.variableId))), count: ops.length,
  }));
  const valueItems = groupBy(plainValues, collectionName).map(([name, ops]): ChangeSummaryItem => ({
    kind: 'value', title: `Write values in base ${name} ×${ops.length}`, detail: nameList(ops.map((o) => n.variable(o.variableId))), count: ops.length,
  }));
  const aliasItems = aliases.map((o): ChangeSummaryItem => {
    const targetName = o.value.type === 'alias' ? n.variable(o.value.id) : '';
    const where = o.op === 'set-override' ? n.collection(o.collectionId) : `base ${collectionName(o)}`;
    return { kind: 'alias', title: `Alias ${n.variable(o.variableId)}`, detail: `→ ${targetName} in ${where}`, count: 1 };
  });
  return [...overrideItems, ...aliasItems, ...valueItems];
}

export function summarizeChangeSet(cs: ChangeSet, catalog: VariableCatalog): ChangeSummaryItem[] {
  const n = namerFor(cs, catalog);
  const extItems = ofKind(cs.ops, 'create-extension').map((o): ChangeSummaryItem => {
    const modeCount = findCollection(catalog, o.parentCollectionId)?.modes.length ?? 0;
    return { kind: 'ext', title: `Create extended collection “${o.name}”`, detail: `Inherits ${plural(modeCount, 'mode')} from ${n.collection(o.parentCollectionId)}`, count: 1 };
  });
  const modeItems = ofKind(cs.ops, 'create-mode').map((o): ChangeSummaryItem => {
    const count = catalog.variables.filter((v) => v.collectionId === o.collectionId).length;
    return { kind: 'mode', title: `Create mode “${o.name}” in ${n.collection(o.collectionId)}`, detail: `Starts with the ${n.mode(o.copyFromModeId)} values of ${plural(count, 'variable')}`, count: 1 };
  });
  const creates = ofKind(cs.ops, 'create-variable');
  const varItems: ChangeSummaryItem[] = creates.length === 0 ? [] : [{
    kind: 'var', title: creates.length === 1 ? `Create variable ${creates[0]?.name ?? ''}` : `Create ${creates.length} variables`, detail: nameList(creates.map((c) => c.name)), count: creates.length,
  }];
  const binds = ofKind(cs.ops, 'bind');
  const bindItems: ChangeSummaryItem[] = binds.length === 0 ? [] : [{
    kind: 'bind', title: `Bind ${plural(binds.length, 'layer')}`, detail: nameList(binds.map((b) => `${b.field} → ${n.variable(b.variableId)}`)), count: binds.length,
  }];
  const codeItems = groupBy(ofKind(cs.ops, 'set-code-syntax'), (o) => o.platform).map(([platform, ops]): ChangeSummaryItem => ({
    kind: 'code', title: `Write ${PLATFORM_LABEL[platform as CodeSyntaxPlatform]} code syntax on ${plural(ops.length, 'variable')}`, detail: nameList(ops.map((o) => `${n.variable(o.variableId)} = ${o.value}`)), count: ops.length,
  }));
  return [...extItems, ...modeItems, ...varItems, ...writeItems(cs, catalog, n), ...bindItems, ...codeItems];
}
