// Readable review document for a change set (attach to a PR, a ticket or a design review).
import { formatValue } from '../recommend/fields';
import { findCollection } from '../variables/resolve';
import { summarizeChangeSet, namerFor, writtenCollection, type Namer } from './summary';
import type { ApplyResult, ChangeOp, ChangeSet, CompareTarget, VariableCatalog, VariableValue } from '../../shared/spec';

export interface MarkdownOptions {
  readonly results?: ApplyResult;
}

const PLATFORM_LABEL = { ios: 'iOS', android: 'Android', web: 'Web' } as const;

/** Escapes characters that would break inline Markdown. */
export function mdEscape(text: string): string {
  return text.replace(/([\\`*_[\]|<>#])/g, '\\$1').replace(/\r?\n/g, ' ');
}

/**
 * Inline code span that can't be broken out of: line breaks become spaces and the fence is one backtick longer
 * than the longest backtick run inside (CommonMark), padded when the text starts or ends with a backtick.
 */
export function codeSpan(text: string): string {
  const flat = text.replace(/[\r\n]+/g, ' ');
  const longest = Math.max(0, ...(flat.match(/`+/g) ?? []).map((run) => run.length));
  const fence = '`'.repeat(longest + 1);
  const pad = flat.startsWith('`') || flat.endsWith('`') ? ' ' : '';
  return `${fence}${pad}${flat}${pad}${fence}`;
}

/** Figma scope enums (FRAME_FILL) are safe as is (intraword underscores are not emphasis); anything else is escaped. */
function scopeText(scope: string): string {
  return /^[A-Za-z0-9_]+$/.test(scope) ? scope : mdEscape(scope);
}

const modeNames = (n: Namer, modeIds: readonly string[]): string => mdEscape(modeIds.map(n.mode).join(', '));

/** "`8`", or "Acme `8`, Nova `12`" when the modes differ. */
function createdValues(values: Readonly<Record<string, VariableValue>>, n: Namer): string {
  const shown = Object.entries(values).map(([modeId, v]) => ({ mode: n.mode(modeId), text: codeSpan(formatValue(v, n.variable)) }));
  const texts = new Set(shown.map((s) => s.text));
  return texts.size <= 1 ? [...texts].join('') : shown.map((s) => `${mdEscape(s.mode)} ${s.text}`).join(', ');
}

function describeOp(op: ChangeOp, cs: ChangeSet, catalog: VariableCatalog, n: Namer): string {
  const value = (v: Parameters<typeof formatValue>[0]): string => codeSpan(formatValue(v, n.variable));
  switch (op.op) {
    case 'create-extension':
      return `Create extended collection **${mdEscape(op.name)}** from ${mdEscape(n.collection(op.parentCollectionId))}`;
    case 'create-mode':
      return `Create mode **${mdEscape(op.name)}** in ${mdEscape(n.collection(op.collectionId))} with every value of ${mdEscape(n.mode(op.copyFromModeId))}`;
    case 'create-variable': {
      const values = createdValues(op.values, n);
      return `Create ${op.resolvedType} variable **${mdEscape(op.name)}** in ${mdEscape(n.collection(op.collectionId))}${values ? ` = ${values}` : ''} (scopes: ${op.scopes.map(scopeText).join(', ') || 'all'})`;
    }
    case 'set-override':
      return `Override **${mdEscape(n.variable(op.variableId))}** = ${value(op.value)} in ${mdEscape(n.collection(op.collectionId))} for ${modeNames(n, op.parentModeIds)}`;
    case 'set-value':
      return `Set **${mdEscape(n.variable(op.variableId))}** = ${value(op.value)} in base ${mdEscape(n.collection(writtenCollection(cs, catalog, op.variableId)))} for ${modeNames(n, op.modeIds)}`;
    case 'bind':
      return `Bind ${mdEscape(op.field)} of layer ${codeSpan(op.nodeId)} to **${mdEscape(n.variable(op.variableId))}**`;
    case 'set-code-syntax':
      return `Set ${mdEscape(op.platform)} code syntax of **${mdEscape(n.variable(op.variableId))}** to ${codeSpan(op.value)}`;
  }
}

function extensionText(t: CompareTarget, n: Namer): string {
  if (t.extensionCollectionId) return n.collection(t.extensionCollectionId);
  return t.createExtensionName ? `${t.createExtensionName} (to be created)` : 'none — writes go to base values';
}

function modeText(t: CompareTarget, catalog: VariableCatalog): string {
  const collection = findCollection(catalog, t.brandCollectionId)?.name ?? t.brandCollectionId;
  return t.newMode ? `${collection} · ${t.newMode.name} (new mode, starts as a copy of ${t.brandModeName})` : `${collection} · ${t.brandModeName}`;
}

/** One target in full, or one line per target: "iOS → Brand · iPhone". */
function destinationLines(cs: ChangeSet, catalog: VariableCatalog, n: Namer): string[] {
  const [only] = cs.targets;
  if (only && cs.targets.length === 1) {
    return [
      `- **Platform:** ${PLATFORM_LABEL[only.platform]}`,
      `- **Brand:** ${mdEscape(modeText(only, catalog))}`,
      `- **Extension:** ${mdEscape(extensionText(only, n))}`,
      `- **Override scope:** sizes ${only.scope.dimensions}, colours ${only.scope.colors}`,
    ];
  }
  return cs.targets.map((t) => {
    const extension = t.extensionCollectionId || t.createExtensionName ? `, extension ${extensionText(t, n)}` : '';
    return `- **${PLATFORM_LABEL[t.platform]}:** ${mdEscape(`${modeText(t, catalog)}${extension}`)}`;
  });
}

function targetLines(cs: ChangeSet, catalog: VariableCatalog, n: Namer): string[] {
  return [
    `- **File:** ${mdEscape(cs.fileName)}${cs.fileKey ? ` (${codeSpan(cs.fileKey)})` : ''}`,
    `- **Created:** ${mdEscape(cs.createdAt)}`,
    ...destinationLines(cs, catalog, n),
    `- **Components:** ${cs.pairs.length > 0 ? cs.pairs.map(mdEscape).join(', ') : '—'}`,
  ];
}

function resultLines(results: ApplyResult): string[] {
  const skipped = results.skipped.map((s) => `- Op ${s.index + 1}: ${mdEscape(s.reason)}`);
  const created = Object.entries(results.createdIds).map(([temp, real]) => `- ${codeSpan(temp)} → ${codeSpan(real)}`);
  return [
    '', '## Result', '', `Applied ${results.applied} of ${results.applied + results.skipped.length} operations.`,
    ...(skipped.length > 0 ? ['', '### Skipped', '', ...skipped] : []),
    ...(created.length > 0 ? ['', '### Created', '', ...created] : []),
  ];
}

export function toMarkdown(cs: ChangeSet, catalog: VariableCatalog, opts: MarkdownOptions = {}): string {
  const n = namerFor(cs, catalog);
  const summary = summarizeChangeSet(cs, catalog).map((s) => `- ${mdEscape(s.title)}${s.detail ? ` — ${mdEscape(s.detail)}` : ''}`);
  const ops = cs.ops.map((op, i) => `${i + 1}. ${describeOp(op, cs, catalog, n)}`);
  const lines = [
    `# Change set — ${mdEscape(cs.fileName)}`, '', cs.targets.length > 1 ? '## Targets' : '## Target', '', ...targetLines(cs, catalog, n),
    '', '## Summary', '', ...(summary.length > 0 ? summary : ['No changes.']),
    '', '## Operations', '', ...(ops.length > 0 ? ops : ['None.']),
    ...(opts.results ? resultLines(opts.results) : []),
  ];
  return `${lines.join('\n')}\n`;
}
