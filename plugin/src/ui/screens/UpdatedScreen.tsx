import { plural } from '../lib/diffFormat';
import { Alert, Badge, Button, Card, CardHeader, LineIcon, Screen, StatCard, Text } from '../components';
import type { UpdateSummary } from '../workflow/types';
import { ChangeList } from './ChangeList';

export function Stats({ summary }: { summary: UpdateSummary }): JSX.Element {
  const { counts, variant, variants } = summary.view;
  return (
    <div className="flex flex-col gap-2">
    <div className="flex gap-4 max-sm:gap-3 max-sm:flex-col">
      <StatCard value={summary.edits.length} label={`${summary.edits.length === 1 ? 'value' : 'values'} updated`} tone="info" />
      <StatCard value={counts.matches} label={`${counts.matches === 1 ? 'value matches' : 'values match'} code`} tone="success" />
      <StatCard value={counts.differs} label={`${counts.differs === 1 ? 'value still differs' : 'values still differ'}`} tone="warning" />
    </div>
    {variants.length > 1 && <Text as="p" variant="caption" tone="subtle">Updated values are for all variants. Matches and differences are for the variant “{variant.label}”.</Text>}
    </div>
  );
}

export interface UpdatedScreenProps {
  summary: UpdateSummary;
  onReport: () => void;
  onAnother: () => void;
}

export function UpdatedScreen({ summary, onReport, onAnother }: UpdatedScreenProps): JSX.Element {
  const { branch, reportPage, fileName, edits, simulated, componentName } = summary;
  const where = reportPage === 'Current page' ? 'on the current page' : `on its ${reportPage} page`;
  return (
    <Screen>
      <section className="flex flex-col items-center gap-3 py-6 text-center">
        <LineIcon name="check-circle" size={24} className="text-success w-10 h-10" />
        <Text as="h1" variant="heading">{reportPage ? 'Variables updated and report created' : 'Variables updated'}</Text>
        <Text as="p" tone="subtle" className="max-w-[560px]">{plural(edits.length, 'value')} changed in {fileName}, on the branch {branch}.{reportPage ? ` The report is ${where}.` : ''}</Text>
        <div className="flex justify-center gap-2 mt-2 max-sm:w-full max-sm:flex-col">
          {reportPage && <Button variant="primary" onClick={onReport}>Open report</Button>}
          <Button icon={<LineIcon name="branch" />} disabled title={simulated ? 'This is a sample branch, so there is nothing to open.' : 'Open the branch from Figma’s own menu.'}>Open branch</Button>
          <Button variant="ghost" onClick={onAnother}>Choose another component</Button>
        </div>
      </section>
      {simulated && <Alert title="Simulated update">This used sample branches. Nothing was changed in Figma.</Alert>}
      <Stats summary={summary} />
      <Card label="Updated variables" className="shrink-0">
        <CardHeader title="Updated variables" badge={<Badge>{componentName}</Badge>} />
        <ChangeList label="Updated variables" edits={edits} />
      </Card>
    </Screen>
  );
}
