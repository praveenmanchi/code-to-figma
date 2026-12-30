// After the scan: how many components the folders share, and what is missing where.
import { useId, useState } from 'react';
import { useViewSize } from '../hooks/useViewSize';
import { cn } from '../lib/cn';
import { plural } from '../lib/diffFormat';
import { Badge, Card, CardHeader, Disclosure, Text } from '../components';
import type { MappingView } from '../workflow/types';
import { tierLabel } from '../workflow/matrix';
import type { ComponentMatrix, MatrixRow } from '../workflow/matrix';

/** 'all', 'incomplete', 'in-3' (in three folders), 'no-figma', or 'without-<folder id>'. */
export type MatrixFilter = string;

const WITHOUT = 'without-';

export function matchesFilter(row: MatrixRow | undefined, filter: MatrixFilter, { folders }: ComponentMatrix): boolean {
  if (filter === 'all') return true;
  if (!row) return filter === 'incomplete';
  if (filter === 'incomplete') return row.found < folders.length;
  if (filter === 'no-figma') return row.figma === undefined;
  if (filter.startsWith(WITHOUT)) return row.files[folders.findIndex((f) => f.id === filter.slice(WITHOUT.length))] === undefined;
  return filter === `in-${row.found}`;
}

export function filterOptions({ folders, tiers }: ComponentMatrix): readonly { readonly value: MatrixFilter; readonly label: string }[] {
  return [
    { value: 'all', label: 'All components' },
    ...tiers.map((t) => ({ value: `in-${t.count}`, label: tierLabel(t.count, folders.length) })),
    { value: 'incomplete', label: 'Missing in a folder' },
    ...folders.map((f) => ({ value: `${WITHOUT}${f.id}`, label: `Missing in ${f.label}` })),
    { value: 'no-figma', label: 'Missing in Figma' },
  ];
}

/** Why the list is empty: "No component is in only 1 folder." */
export function noMatchText(query: string, filter: MatrixFilter, matrix: ComponentMatrix): string {
  const label = filterOptions(matrix).find((o) => o.value === filter)?.label ?? '';
  if (query !== '') return `No component matches “${query}”${filter === 'all' ? '' : ` with the filter “${label}”`}.`;
  if (filter === 'in-1') return 'No component is in only 1 folder.';
  return `No component is ${label.charAt(0).toLowerCase()}${label.slice(1)}.`;
}

const SHOWN = 12;

/** "Chip, Badge and 3 more" */
export function nameList(names: readonly string[], max = SHOWN): string {
  return names.length <= max ? names.join(', ') : `${names.slice(0, max).join(', ')} and ${names.length - max} more`;
}

interface MatrixCardProps {
  matrix: ComponentMatrix;
  filter: MatrixFilter;
  onFilter: (filter: MatrixFilter) => void;
}

function Stat({ value, label, warn, active, onClick }: { value: number; label: string; warn: boolean; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button" aria-pressed={active} onClick={onClick}
      className={cn('relative flex-1 min-w-32 flex flex-col gap-0.5 px-4 py-3 text-left focus-visible:-outline-offset-2', active ? "bg-header before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-brand before:content-['']" : 'bg-surface hover:bg-header')}
    >
      <span className={cn('text-heading font-semibold tracking-tight tabular-nums', warn && value > 0 ? 'text-warning' : 'text-default')}>{value}</span>
      <Text variant="caption" tone="subtle">{label}</Text>
    </button>
  );
}

const TITLE = 'What your folders have in common';
/** A long name breaks: its end can be all that tells it from the next one. */
const NAMES = 'flex-1 min-w-0 [overflow-wrap:anywhere]';

function MissingRow({ label, names, none }: { label: string; names: readonly string[]; none: string }) {
  return (
    <div className="flex gap-3 px-4 py-2.5 border-t border-default">
      <dt className="w-32 max-sm:w-24 shrink-0"><Text weight="medium">{label}</Text></dt>
      <dd className={NAMES}>{names.length === 0 ? <Text tone="subtle">{none}</Text> : <Text tone="warning" title={names.join(', ')}>{`${names.length} missing: ${nameList(names)}`}</Text>}</dd>
    </div>
  );
}

/** "2 in all folders, 4 missing somewhere, 1 missing in Figma" */
function summaryOf({ folders, rows, notInFigma }: ComponentMatrix): string {
  const everywhere = rows.filter((r) => r.found === folders.length).length;
  const figma = notInFigma.length > 0 ? `, ${notInFigma.length} missing in Figma` : '';
  return `${everywhere} in all folders, ${rows.length - everywhere} missing somewhere${figma}`;
}

function Stats({ matrix, filter, onFilter }: MatrixCardProps) {
  const { folders, tiers, notInFigma } = matrix;
  const toggle = (value: MatrixFilter) => () => onFilter(filter === value ? 'all' : value);
  return (
    <div role="group" aria-label="Show components" className="flex flex-wrap gap-px bg-track">
      {tiers.map((t) => <Stat key={t.count} value={t.names.length} label={tierLabel(t.count, folders.length)} warn={false} active={filter === `in-${t.count}`} onClick={toggle(`in-${t.count}`)} />)}
      <Stat value={notInFigma.length} label="Missing in Figma" warn active={filter === 'no-figma'} onClick={toggle('no-figma')} />
    </div>
  );
}

function Details({ id, matrix: { missing, notInFigma, onlyInFigma } }: Pick<MatrixCardProps, 'matrix'> & { id: string }) {
  return (
    <dl id={id}>
      {missing.map((m) => <MissingRow key={m.id} label={m.label} names={m.names} none="Has every component" />)}
      <MissingRow label="Figma file" names={notInFigma} none="Has every component" />
      {onlyInFigma.length > 0 && (
        <div className="flex gap-3 px-4 py-2.5 border-t border-default">
          <dt className="w-32 max-sm:w-24 shrink-0"><Text weight="medium">Only in Figma</Text></dt>
          <dd className={NAMES}><Text tone="subtle" title={onlyInFigma.join(', ')}>{nameList(onlyInFigma)}</Text></dd>
        </div>
      )}
    </dl>
  );
}

/** Above the list, so it stays short: the numbers, or one line in a small window. The rest opens on demand. */
export function MatrixCard(props: MatrixCardProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const small = useViewSize() === 'S';
  const id = useId();
  const fold = { open, onToggle: () => setOpen(!open), controls: id };
  return (
    <Card label={TITLE} className="shrink-0">
      {small ? (
        <Disclosure {...fold} className={cn('px-3', open && 'border-b border-default')}><Text>{summaryOf(props.matrix)}</Text></Disclosure>
      ) : <CardHeader title={TITLE} action={<Disclosure look="small" {...fold}>{open ? 'Hide details' : 'Show details'}</Disclosure>} />}
      {(!small || open) && <Stats {...props} />}
      {open && <Details id={id} matrix={props.matrix} />}
    </Card>
  );
}

/** On the Variables screen: where the open component is, and how it stands among the others. */
export function CoverageCard({ matrix, mapping }: { matrix: ComponentMatrix; mapping: MappingView }): JSX.Element | null {
  const row = matrix.rows.find((r) => r.id === mapping.mapping.id);
  if (!row) return null;
  const { folders, tiers, rows, notInFigma } = matrix;
  const totals = tiers.filter((t) => t.names.length > 0).map((t) => `${t.names.length} ${tierLabel(t.count, folders.length).toLowerCase()}`);
  return (
    <Card label="Where this component is" className="shrink-0">
      <CardHeader title={`Found in ${row.found} of ${plural(folders.length, 'folder')}`} />
      <div className="flex flex-col gap-2 p-4">
        <ul className="flex flex-wrap gap-2">
          {folders.map((f, i) => <li key={f.id}><Badge tone={row.files[i] ? 'green' : 'amber'} title={row.files[i]}>{row.files[i] ? f.label : `Missing in ${f.label}`}</Badge></li>)}
          <li><Badge tone={row.figma ? 'green' : 'amber'}>{row.figma ? `Figma: ${row.figma}` : 'Missing in Figma'}</Badge></li>
        </ul>
        <Text variant="caption" tone="subtle">{`All ${plural(rows.length, 'component')}: ${totals.join(', ')}. ${notInFigma.length} missing in Figma.`}</Text>
      </div>
    </Card>
  );
}
