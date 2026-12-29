// Text for what a row of the mapping table really does. The links of a mapping share one variable per layer property, so
// that can differ from the row's own action (docs/multi-source-mapping.md rule 8). Pure.
import { formatValue } from '../recommend/fields';
import { notesText } from '../recommend/reasons';
import type { Recommendation } from '../../shared/spec';
import type { PlannedRow } from './accumulator';

export type JoinedRow = PlannedRow & Required<Pick<PlannedRow, 'variable' | 'value'>>;

/** The plan of a row whose layer property gets one variable for all links; undefined when the row's own action says it all. */
export function joinedPlan(rec: Recommendation, plan: PlannedRow | undefined): JoinedRow | undefined {
  if (!plan?.variable || !plan.value || plan.effect === 'blocked') return undefined;
  const joins = plan.binds || plan.shared || plan.variable.isNew || rec.action === 'bind';
  return joins ? { ...plan, variable: plan.variable, value: plan.value } : undefined;
}

/** "→ spacing/md = 12 (was 16)", "→ spacing/md" when it holds the value already, "12 (new button/gap/default)". */
export function plannedText({ variable, value, was, effect }: JoinedRow, nameOf?: (id: string) => string | undefined): string {
  if (variable.isNew) return `${formatValue(value, nameOf)} (new ${variable.name})`;
  if (effect !== 'write' && effect !== 'changed') return `→ ${variable.name}`;
  return `→ ${variable.name} = ${formatValue(value, nameOf)}${was ? ` (was ${formatValue(was, nameOf)})` : ''}`;
}

/** Why and what is written for a row: its own reason, corrected when the links settled on another variable. */
export function plannedReason(rec: Recommendation, plan: PlannedRow | undefined, modeName = 'this mode'): string {
  const joined = joinedPlan(rec, plan);
  if (!joined) return rec.reason;
  const { variable, value, was, effect, shared } = joined;
  const text = formatValue(value);
  if (effect === 'changed') return `Not written, but the layer is bound to ${variable.name}: ${modeName} will show ${text} instead of ${was ? formatValue(was) : 'the current value'}`;
  if (effect === 'seed') return `Not written: ${variable.name} is created for the other links and keeps the Figma value ${text} in ${modeName}`;
  const notes = notesText('bind', rec.notes ?? []);
  if (variable.isNew) return shared ? `Create ${variable.name} = ${text}, shared with the other links, and bind it${notes}` : rec.reason;
  const own = shared ? `Bind to ${variable.name}, shared with the other links${notes}` : rec.reason;
  return effect === 'write' ? `${own}. Sets ${variable.name} = ${text} in ${modeName}${was ? ` (was ${formatValue(was)})` : ''}` : own;
}
