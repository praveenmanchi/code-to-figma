// The report as it will look on the Figma page.
import { Badge, Button, Card, CardHeader, LineIcon, Screen, SpecPane, Text, ValueText } from '../components';
import { fitScale } from '../components/organisms/SpecPreview';
import { realBox, usePictures } from '../render/pictures';
import type { ModeColumn, UpdateSummary } from '../workflow/types';
import { codeItems, columnStatus, missingVariantText } from './columnStatus';
import { PictureNotes } from './PictureNotes';
import { ChangeList } from './ChangeList';
import { NoLayerNote } from './ChangePreview';
import { Stats } from './UpdatedScreen';

const BADGE_TONE = { success: 'green', warning: 'amber', subtle: 'neutral' } as const;

const PANE = { width: 190, height: 130 };
/** Two modes next to each other in a dialog. */
const NARROW_PANE = { width: 150, height: 130 };

function ModeCard({ column, space }: { column: ModeColumn; space: typeof PANE }) {
  const picture = usePictures()(column);
  const code = realBox(column.code.box, picture);
  const status = columnStatus(column, picture);
  const scale = fitScale([column.figma.box, code], 2, space);
  return (
    <Card label={column.modeName}>
      <CardHeader title={column.modeName} badge={<Badge tone={BADGE_TONE[status.tone]}>{status.short}</Badge>} />
      <div className="flex gap-3 p-3 max-sm:flex-col">
        <SpecPane title="Figma" subtitle="Updated" box={column.figma.box} items={column.figma.items} scale={scale} />
        <SpecPane title={picture?.status === 'ready' ? 'Real component' : 'Code'} subtitle={column.fileName} box={code} items={codeItems(column, picture)} scale={scale} picture={picture} />
      </div>
      {(column.missingVariant.length > 0 || column.notInCode.length > 0) && (
        <div className="flex flex-col px-4 pb-3">
          {column.missingVariant.length > 0 && <Text as="p" variant="caption" tone="subtle">{missingVariantText(column.sourceLabel, column.missingVariant)}</Text>}
          {column.notInCode.length > 0 && <Text as="p" variant="caption" tone="subtle">Not found in the code: {column.notInCode.join(', ')}</Text>}
        </div>
      )}
    </Card>
  );
}

function StillDifferent({ summary }: { summary: UpdateSummary }) {
  const { rows, columns, counts } = summary.view;
  if (counts.differs === 0) return null;
  return (
    <Card label="Still different" className="shrink-0">
      <CardHeader title="Still different" badge={<Badge tone="amber">{counts.differs} to review</Badge>} />
      <ul>
        {rows.flatMap((row) => row.cells.flatMap((cell, i) => (cell.status === 'differs' ? [(
          <li key={`${cell.key} ${cell.columnId}`} className="flex items-center gap-3 px-4 py-2.5 border-b border-default last:border-b-0">
            <Text variant="code" truncate className="flex-1 min-w-0">{row.slot.name}</Text>
            <Text tone="subtle" className="w-20 shrink-0" truncate>{columns[i].modeName}</Text>
            <ValueText className="flex-1" text={cell.shown ? cell.shown.name ?? cell.shown.text : 'Not set'} swatch={cell.shown?.swatch} />
            <Text variant="caption" mono tone="warning">Code {cell.code?.text}</Text>
          </li>
        )] : [])))}
      </ul>
    </Card>
  );
}

const names = (list: readonly string[]): string => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`);

/** Everything on the report. `note` says whether it is in Figma yet. */
export function ReportBody({ summary, note, narrow = false }: { summary: UpdateSummary; note?: string; narrow?: boolean }): JSX.Element {
  const picture = usePictures();
  const { view, componentName, figmaName, branch, updatedAt, edits } = summary;
  return (
    <>
      <div className="flex justify-between gap-4 max-sm:flex-col">
        <div className="flex flex-col gap-1"><Text as="h1" variant="heading">{componentName}</Text><Text tone="subtle">{figmaName}, compared with {names(view.columns.map((c) => c.sourceLabel))} code</Text></div>
        <div className="flex flex-col items-end max-sm:items-start"><Text weight="medium">{branch}</Text><Text variant="caption" tone="subtle">{new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(new Date(updatedAt))}</Text></div>
      </div>
      {note && <Text as="p" variant="caption" tone="subtle">{note}</Text>}
      <Stats summary={summary} />
      <div className="grid gap-4 lg:grid-cols-2">{view.columns.map((c) => <ModeCard key={c.id} column={c} space={narrow ? NARROW_PANE : PANE} />)}</div>
      <PictureNotes columns={view.columns} picture={picture} />
      <Card label="Updated variables" className="shrink-0"><CardHeader title="Updated variables" badge={<Badge>{edits.length}</Badge>} /><ChangeList label="Updated variables" edits={edits} /></Card>
      <NoLayerNote edits={edits} />
      <StillDifferent summary={summary} />
    </>
  );
}

export function ReportScreen({ summary, onBack }: { summary: UpdateSummary; onBack: () => void }): JSX.Element {
  return (
    <Screen>
      <button type="button" onClick={onBack} className="self-start flex items-center gap-1.5 text-body text-subtle hover:text-default"><LineIcon name="arrow-right" className="rotate-180" />Back to the update</button>
      <ReportBody summary={summary} note={summary.simulated ? 'Preview of the report. It was not added to Figma.' : undefined} />
      <div><Button onClick={onBack}>Back</Button></div>
    </Screen>
  );
}
