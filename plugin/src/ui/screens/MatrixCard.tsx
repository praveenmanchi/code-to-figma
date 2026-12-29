// After the scan: how many components the folders share, and what is missing where.
import { cn } from '../lib/cn';
import { plural } from '../lib/diffFormat';
import { Badge, Card, CardHeader, Text } from '../components';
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
      className={cn('flex-1 min-w-28 flex flex-col gap-0.5 p-3 rounded-control border text-left hover:border-hover', active ? 'border-focus' : 'border-default')}
    >
      <span className={cn('text-section font-semibold', warn && value > 0 ? 'text-warning' : 'text-default')}>{value}</span>
      <Text variant="caption" tone="subtle">{label}</Text>
    </button>
  );
}

function MissingRow({ label, names, none }: { label: string; names: readonly string[]; none: string }) {
  return (
    <div className="flex gap-3 px-4 py-2.5 border-t border-default">
      <dt className="w-32 max-sm:w-24 shrink-0"><Text weight="medium">{label}</Text></dt>
      <dd className="flex-1 min-w-0">{names.length === 0 ? <Text tone="subtle">{none}</Text> : <Text tone="warning" title={names.join(', ')}>{`${names.length} missing: ${nameList(names)}`}</Text>}</dd>
    </div>
  );
}

export function MatrixCard({ matrix, filter, onFilter }: MatrixCardProps): JSX.Element {
  const { folders, tiers, missing, notInFigma, onlyInFigma } = matrix;
  const toggle = (value: MatrixFilter) => () => onFilter(filter === value ? 'all' : value);
  return (
    <Card label="Component matrix" className="shrink-0">
      <CardHeader title="What your folders have in common" />
      <div role="group" aria-label="Show components" className="flex flex-wrap gap-2 p-4">
        {tiers.map((t) => <Stat key={t.count} value={t.names.length} label={tierLabel(t.count, folders.length)} warn={false} active={filter === `in-${t.count}`} onClick={toggle(`in-${t.count}`)} />)}
        <Stat value={notInFigma.length} label="Missing in Figma" warn active={filter === 'no-figma'} onClick={toggle('no-figma')} />
      </div>
      <dl>
        {missing.map((m) => <MissingRow key={m.id} label={m.label} names={m.names} none="Has every component" />)}
        <MissingRow label="Figma file" names={notInFigma} none="Has every component" />
        {onlyInFigma.length > 0 && (
          <div className="flex gap-3 px-4 py-2.5 border-t border-default">
            <dt className="w-32 max-sm:w-24 shrink-0"><Text weight="medium">Only in Figma</Text></dt>
            <dd className="flex-1 min-w-0"><Text tone="subtle" title={onlyInFigma.join(', ')}>{nameList(onlyInFigma)}</Text></dd>
          </div>
        )}
      </dl>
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
