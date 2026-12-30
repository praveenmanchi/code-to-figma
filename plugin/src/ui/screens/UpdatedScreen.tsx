import { plural } from '../lib/diffFormat';
import { Alert, Badge, Button, Card, CardHeader, LineIcon, Screen, StatCard, Text } from '../components';
import { ScreenTitle } from '../components/molecules/Page';
import type { UpdateSummary } from '../workflow/types';
import { ChangeList } from './ChangeList';
import { FilledModes } from './FilledModes';
import { VariantsLeft } from './VariantsLeft';

export function Stats({ summary }: { summary: UpdateSummary }): JSX.Element {
  const { counts, variant, variants } = summary.view;
  const { coverage } = summary;
  const differs = coverage?.total ?? counts.differs;
  return (
    <div className="shrink-0 flex flex-col gap-2">
    <div className="flex max-sm:flex-col gap-px overflow-hidden rounded-card border border-default bg-track">
      <StatCard value={summary.edits.length} label={`${summary.edits.length === 1 ? 'value' : 'values'} updated`} tone="info" />
      <StatCard value={counts.matches} label={`${counts.matches === 1 ? 'value matches' : 'values match'} code`} tone="success" />
      <StatCard value={differs} label={`${differs === 1 ? 'value still differs' : 'values still differ'}`} tone="warning" />
    </div>
    {variants.length > 1 && <Text as="p" variant="caption" tone="subtle">{coverage ? 'Updated values and differences are for all variants. Matches are' : 'Updated values are for all variants. Matches and differences are'} for the variant “{variant.label}”.</Text>}
    </div>
  );
}

export interface UpdatedScreenProps {
  summary: UpdateSummary;
  onReport: () => void;
  onAnother: () => void;
  /** Opens another variant of the component, to go on with it. */
  onVariant?: (id: string) => void;
}

export function UpdatedScreen({ summary, onReport, onAnother, onVariant }: UpdatedScreenProps): JSX.Element {
  const { branch, reportPage, fileName, edits, simulated, componentName } = summary;
  const where = reportPage === 'Current page' ? 'on the current page' : `on its ${reportPage} page`;
  return (
    <Screen>
      <section className="flex flex-col items-start gap-3 py-4">
        <LineIcon name="check-circle" size={24} className="text-success w-8 h-8" />
        <ScreenTitle>{reportPage ? 'Variables updated and report created' : 'Variables updated'}</ScreenTitle>
        <Text as="p" tone="subtle" className="max-w-[560px]">{plural(edits.length, 'value')} changed in {fileName}, on the branch {branch}.{reportPage ? ` The report is ${where}.` : ''}</Text>
        {!simulated && <Text as="p" tone="subtle" className="max-w-[560px]">Open {branch} from Figma’s branch menu to review and merge.</Text>}
        <div className="flex gap-2 mt-2 max-sm:w-full max-sm:flex-col">
          {reportPage && <Button variant="primary" onClick={onReport}>Open report</Button>}
          <Button variant="ghost" onClick={onAnother}>Choose another component</Button>
        </div>
      </section>
      {simulated && <Alert title="Simulated update">This used sample branches. Nothing was changed in Figma. A real branch opens from Figma’s branch menu, where you review and merge it.</Alert>}
      <Stats summary={summary} />
      <VariantsLeft coverage={summary.coverage} shown={{ variant: summary.view.variant, differs: summary.view.counts.differs }} onVariant={onVariant} />
      <Card label="Updated variables" className="shrink-0">
        <CardHeader title="Updated variables" badge={<Badge>{componentName}</Badge>} />
        <ChangeList label="Updated variables" edits={edits} />
        <FilledModes fills={summary.fills} />
      </Card>
    </Screen>
  );
}
