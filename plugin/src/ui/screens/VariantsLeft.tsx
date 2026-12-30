// What an update leaves: in the variants that were not on screen, and in the one that was when it is asked for.
import { Button, Card, CardHeader, Text } from '../components';
import type { VariantCoverage, VariantRest } from '../workflow/types';
import { variantName } from '../workflow/variables/variants';
import { leftNotes, restText } from './coverageText';

export interface VariantsLeftProps {
  coverage?: VariantCoverage;
  /** The variant that was on screen, for a screen that does not show its values. */
  shown?: VariantRest;
  /** Opens a variant; without it they are only named. */
  onVariant?: (id: string) => void;
}

export function VariantsLeft({ coverage, shown, onVariant }: VariantsLeftProps): JSX.Element | null {
  if (!coverage) return null;
  const { rest, others } = coverage;
  const here = shown && shown.differs > 0 ? [shown] : [];
  const twice = rest.reduce((sum, r) => sum + r.differs, 0) > others;
  const notes = [...(twice ? ['Variants share some of these values. The number above counts each value once.'] : []), ...leftNotes(coverage)];
  if (here.length + rest.length + notes.length === 0) return null;
  const title = here.length > 0 ? 'Still different' : 'Other variants';
  return (
    <Card label={title} className="shrink-0">
      <CardHeader title={title} />
      <ul>
        {[...here, ...rest].map((r) => (
          <li key={r.variant.id} className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-default last:border-b-0">
            <Text tone="warning">{restText(r)}</Text>
            {onVariant && <Button size="sm" aria-label={`Open ${variantName(r.variant) || r.variant.label}`} onClick={() => onVariant(r.variant.id)}>Open</Button>}
          </li>
        ))}
        {notes.map((n) => <li key={n} className="[overflow-wrap:anywhere] px-4 py-2.5 border-b border-default last:border-b-0"><Text tone="subtle">{n}</Text></li>)}
      </ul>
    </Card>
  );
}
