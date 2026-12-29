// Pure recommendation engine: one Recommendation per PropertyDiff (docs/approach.md §5 + §8).
// Every link writes to its own mode only (docs/multi-source-mapping.md). Which variable the links of a mapping share
// is settled across links by core/changeset (planSlots); a recommendation is one link's own proposal.
import { findCollection, findVariable } from '../variables/resolve';
import { findAliasCandidate, findBindCandidate, resolveIn, toRef, type Candidate } from './candidates';
import { fieldSlug, overrideScopeFor, resolvedTypeOf, scopesForField, valuesEqual } from './fields';
import { collectNotes, labelsFor, missingInFigmaNote, reasonFor, type ReasonExtras, type ReasonLabels } from './reasons';
import { newVariableName, slotVariant, uniqueName } from './naming';
import { brandWriteProblem, codeValueOf, coerceToType, figmaSeedValue, toVariableScale } from './writable';
import type {
  CompareTarget,
  NewVariableSpec,
  PropertyDiff,
  RecAction,
  Recommendation,
  VariableCatalog,
  VariableInfo,
  VariableRef,
  VariableValue,
} from '../../shared/spec';

export interface RecommendContext {
  readonly catalog: VariableCatalog;
  readonly target: CompareTarget;
  /** Name of the Figma master (not of the code component): new variables are named after it. */
  readonly componentName: string;
  /** variableId → names of components that use it. */
  readonly usage: Readonly<Record<string, readonly string[]>>;
  readonly writeCodeSyntax: boolean;
}

/** The context plus the comparison the diff comes from. */
interface DiffContext extends RecommendContext {
  readonly diffs: readonly PropertyDiff[];
}

type Base = Omit<Recommendation, 'action' | 'options' | 'selected' | 'reason' | 'notes'>;

const WRITING: ReadonlySet<RecAction> = new Set<RecAction>(['override', 'alias', 'bind', 'create-variable']);

const WHY: Readonly<Record<Candidate['reason'], string>> = {
  'code-syntax': 'code syntax matches',
  name: 'name matches',
  value: 'same value',
};

function affected(ctx: RecommendContext, variableId: string): string[] {
  const self = ctx.componentName.trim().toLowerCase();
  const names = (ctx.usage[variableId] ?? []).filter((n) => n.trim().toLowerCase() !== self);
  return [...new Set(names)];
}

/** Builds the recommendation; the review / "Not overriding" notes are stored so withAction can re-append them. */
function finish(base: Base, action: RecAction, options: readonly RecAction[], reason: string, notes: readonly string[] = []): Recommendation {
  return { ...base, action, options, selected: WRITING.has(action), reason, ...(notes.length > 0 ? { notes } : {}) };
}

function keep(base: Base, reason: string, notes?: readonly string[]): Recommendation {
  return finish(base, 'keep', ['keep', 'ignore'], reason, notes);
}

/** Reason plus stored notes for a writing action. */
function finishWrite(full: Base, action: RecAction, options: readonly RecAction[], labels: ReasonLabels, extras: ReasonExtras): Recommendation {
  return finish(full, action, options, reasonFor(action, full, labels, extras), collectNotes(full, labels, extras));
}

function wantedName(diff: PropertyDiff, ctx: DiffContext): string {
  return newVariableName({ componentName: ctx.componentName, fieldSlug: fieldSlug(diff.field), state: diff.state, variant: slotVariant(diff, ctx.diffs) });
}

/** The value is the seed for modes without a code value: the current Figma value, or the code value when Figma has none. */
function buildNewVariable(diff: PropertyDiff, ctx: DiffContext, codeValue: VariableValue): NewVariableSpec | undefined {
  const resolvedType = resolvedTypeOf(codeValue);
  if (resolvedType === undefined) return undefined;
  const collectionId = ctx.target.brandCollectionId;
  const name = uniqueName(ctx.catalog, collectionId, wantedName(diff, ctx));
  return { name, collectionId, resolvedType, scopes: scopesForField(diff.field), value: figmaSeedValue(diff, resolvedType) ?? codeValue };
}

function overrideRec(diff: PropertyDiff, ctx: DiffContext, base: Base, ref: VariableRef, labels: ReasonLabels): Recommendation {
  const codeValue = codeValueOf(diff);
  if (!codeValue) return keep({ ...base, variable: ref }, `Code value of ${diff.code?.raw ?? diff.label} can't be resolved statically — review manually`);
  const bound = findVariable(ctx.catalog, ref.id);
  const problem = brandWriteProblem(ctx.catalog, ctx.target, bound);
  if (problem || !bound) return bindOrCreateRec(diff, ctx, { ...base, variable: ref }, labels, { rebindFrom: ref.id, note: `Not overriding: ${problem ?? 'unknown variable'}` });
  const coerced = coerceToType(ctx.catalog, codeValue, diff.field, bound);
  if (coerced.kind === 'review') return keep({ ...base, variable: ref }, coerced.reason, [coerced.reason]);
  if (coerced.kind === 'mismatch') {
    const note = `Not overriding: ${bound.name} is a ${bound.resolvedType} variable and the code value is not`;
    return bindOrCreateRec(diff, ctx, { ...base, variable: ref }, labels, { note });
  }
  const value = coerced.value;
  // Catalog opacity values are 0–100: compare on that scale; the written value stays 0–1.
  const alias = findAliasCandidate(ctx.catalog, ctx.target, bound, toVariableScale(value, diff.field, bound), base.scope, diff.field);
  const preferAlias = alias !== undefined && alias.collectionId !== bound.collectionId;
  const action: RecAction = preferAlias ? 'alias' : 'override';
  const options: RecAction[] = alias ? (preferAlias ? ['alias', 'override', 'keep', 'ignore'] : ['override', 'alias', 'keep', 'ignore']) : ['override', 'keep', 'ignore'];
  const full: Base = { ...base, variable: ref, targetVariable: alias ? toRef(alias) : undefined, value, affectedComponents: affected(ctx, ref.id) };
  return finishWrite(full, action, options, labels, { diff });
}

/**
 * True when the candidate can't hold one value per mode (a primitive, a library variable) while the mode collection
 * can take a new variable. Creating is then recommended first; binding stays available.
 */
function preferCreate(ctx: DiffContext, candidate: Candidate): boolean {
  const collection = findCollection(ctx.catalog, ctx.target.brandCollectionId);
  return collection !== undefined && !collection.remote && brandWriteProblem(ctx.catalog, ctx.target, candidate.variable) !== undefined;
}

interface BindOrCreateOptions {
  /** Rebinding away from this (non-Brand) variable: only Brand variables other than it are bind candidates. */
  readonly rebindFrom?: string;
  readonly note?: string;
}

/**
 * The existing variable a recommendation can write a value into, whichever of its actions is chosen: the bound one
 * (override / alias) or the bind target. `affectedComponents` is about this variable.
 */
export function writableVariable(rec: Recommendation): VariableRef | undefined {
  if (rec.options.includes('override')) return rec.variable;
  return rec.options.includes('bind') ? rec.targetVariable : undefined;
}

function bindOrCreateRec(diff: PropertyDiff, ctx: DiffContext, base: Base, labels: ReasonLabels, opts: BindOrCreateOptions = {}): Recommendation {
  const codeValue = codeValueOf(diff);
  const only = opts.rebindFrom !== undefined ? { collectionId: ctx.target.brandCollectionId, excludeId: opts.rebindFrom } : {};
  const lookup = codeValue ? toVariableScale(codeValue, diff.field) : undefined;
  const candidate = findBindCandidate({ catalog: ctx.catalog, target: ctx.target, field: diff.field, tokenRef: diff.code?.tokenRef, value: lookup, ...only });
  const newVariable = codeValue ? buildNewVariable(diff, ctx, codeValue) : undefined;
  // Binding also writes this link's value into the target, unless the target can't take one.
  const writes = candidate !== undefined && brandWriteProblem(ctx.catalog, ctx.target, candidate.variable) === undefined;
  const affectedComponents = writes ? affected(ctx, candidate.variable.id) : [];
  const full: Base = { ...base, targetVariable: candidate ? toRef(candidate.variable) : undefined, newVariable, value: codeValue, affectedComponents };
  const why = candidate && candidate.reason !== 'value' ? `${WHY[candidate.reason]} ${(diff.code?.tokenRef ?? '').trim()}` : candidate && WHY.value;
  const available: RecAction[] = [...(candidate ? ['bind' as const] : []), ...(newVariable ? ['create-variable' as const] : [])];
  // Missing in Figma: there is no layer to bind yet, so creating the variable comes first when possible.
  const createFirst = diff.status === 'missing-in-figma' || (candidate !== undefined && preferCreate(ctx, candidate));
  const ordered = createFirst ? [...available].reverse() : available;
  const action = ordered[0];
  const note = opts.note ? `. ${opts.note}` : '';
  if (!action) return keep(full, `No variable matches and the code value of ${diff.code?.raw ?? diff.label} can't be resolved — review manually${note}`, opts.note ? [opts.note] : undefined);
  return finishWrite(full, action, [...ordered, 'keep', 'ignore'], labels, { diff, why: why || undefined, note: opts.note });
}

/**
 * The variable an earlier apply created for a property the Figma layer lacks. Nothing is bound to it, so its name is
 * the only link back; without this every apply would create another copy.
 */
function earlierVariable(diff: PropertyDiff, ctx: DiffContext, codeValue: VariableValue): VariableInfo | undefined {
  const name = wantedName(diff, ctx).toLowerCase();
  const found = ctx.catalog.variables.find((v) => v.collectionId === ctx.target.brandCollectionId && v.name.toLowerCase() === name);
  const reusable = found?.resolvedType === resolvedTypeOf(codeValue) && brandWriteProblem(ctx.catalog, ctx.target, found) === undefined;
  return reusable ? found : undefined;
}

function missingInFigmaRec(diff: PropertyDiff, ctx: DiffContext, base: Base, labels: ReasonLabels): Recommendation {
  const codeValue = codeValueOf(diff);
  const earlier = codeValue ? earlierVariable(diff, ctx, codeValue) : undefined;
  if (!codeValue || !earlier) return bindOrCreateRec(diff, ctx, base, labels);
  const now = resolveIn(ctx.catalog, ctx.target, earlier.id);
  if (now && valuesEqual(now, toVariableScale(codeValue, diff.field, earlier))) {
    return keep(base, `${earlier.name} already holds this value. ${missingInFigmaNote(diff)}`);
  }
  const full: Base = { ...base, targetVariable: toRef(earlier), value: codeValue, affectedComponents: affected(ctx, earlier.id) };
  return finishWrite(full, 'bind', ['bind', 'keep', 'ignore'], labels, { diff, why: 'created earlier' });
}

function recommendOne(diff: PropertyDiff, ctx: DiffContext, labels: ReasonLabels): Recommendation {
  const codeSyntax = ctx.writeCodeSyntax && diff.code?.tokenRef ? diff.code.tokenRef : undefined;
  const base: Base = { diffId: diff.id, scope: overrideScopeFor(diff.field, ctx.target), affectedComponents: [], codeSyntax };
  const variable = diff.figma?.variable;
  switch (diff.status) {
    case 'match':
      return keep({ ...base, variable }, `Matches Figma${variable ? ` (${variable.name})` : ''}`);
    case 'missing-in-code':
      return keep({ ...base, variable, codeSyntax: undefined }, `Only in Figma — code has no ${diff.label.toLowerCase()}; nothing to write`);
    case 'near':
    case 'mismatch':
      if (variable) return overrideRec(diff, ctx, base, variable, labels);
      return bindOrCreateRec(diff, ctx, base, labels);
    case 'missing-in-figma':
      return missingInFigmaRec(diff, ctx, base, labels);
    default:
      return bindOrCreateRec(diff, ctx, base, labels);
  }
}

export function recommend(diffs: readonly PropertyDiff[], ctx: RecommendContext): Recommendation[] {
  const labels = labelsFor(ctx.catalog, ctx.target);
  return diffs.map((diff) => recommendOne(diff, { ...ctx, diffs }, labels));
}

export interface WithActionContext {
  readonly catalog: VariableCatalog;
  readonly target: CompareTarget;
  readonly diff?: PropertyDiff;
}

/** Switches a recommendation to one of its options; returns the input unchanged for an action it does not offer. */
export function withAction(rec: Recommendation, action: RecAction, ctx?: WithActionContext): Recommendation {
  if (!rec.options.includes(action)) return rec;
  const labels: ReasonLabels = ctx ? labelsFor(ctx.catalog, ctx.target) : {};
  const fallback = action === 'keep' && action === rec.action ? rec.reason : undefined;
  return { ...rec, action, selected: WRITING.has(action), reason: reasonFor(action, rec, labels, { diff: ctx?.diff }, fallback) };
}
