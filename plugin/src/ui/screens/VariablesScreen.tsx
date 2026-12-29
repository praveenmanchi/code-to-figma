import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import { plural } from '../lib/diffFormat';
import { Alert, Badge, Button, Card, CodePreview, FooterBar, LineIcon, PageTitle, Screen, SegmentedControl, Spinner, Text } from '../components';
import { fitScale } from '../components/organisms/SpecPreview';
import { realBox, usePictures } from '../render/pictures';
import type { RenderState } from '../render/pictures';
import { useViewSize } from '../hooks/useViewSize';
import { componentMatrix } from '../workflow/matrix';
import type { MappingBuilderApi, MappingView, ModeColumn, VariablesApi, VariablesView } from '../workflow/types';
import { columnStatus } from './columnStatus';
import { InventoryCard } from './InventoryCard';
import { CoverageCard } from './MatrixCard';
import { MasterPicker, PreviewCard } from './PreviewCard';
import { VariableStack, VariableTable } from './VariableLists';

export interface VariablesScreenProps {
  api: VariablesApi;
  builder: MappingBuilderApi;
  onBack: () => void;
  onSettings: () => void;
  onUpdate: () => void;
  /** Opens the report on this component. */
  onReport?: () => void;
}

const THUMB = { width: 64, height: 32 };

function ModeCards({ columns, active, thumbnails, onChange }: { columns: readonly ModeColumn[]; active: string; thumbnails: boolean; onChange: (id: string) => void }) {
  const picture = usePictures();
  return (
    <div role="group" aria-label="Mode to preview" className="flex gap-3">
      {columns.map((c) => (
        <button
          key={c.id} type="button" aria-pressed={c.id === active} onClick={() => onChange(c.id)}
          className={cn('flex-1 min-w-0 min-h-16 flex items-center justify-between gap-2 p-3 rounded-card border bg-surface text-left hover:border-hover', c.id === active ? 'border-focus' : 'border-default')}
        >
          <span className="min-w-0 flex flex-col">
            <Text weight="medium" truncate>{c.modeName}</Text>
            <Text variant="caption" tone={columnStatus(c, picture(c)).tone}>{columnStatus(c, picture(c)).short}</Text>
          </span>
          {thumbnails && <CodePreview box={c.code.box} scale={fitScale([realBox(c.code.box, picture(c))], 1, THUMB)} picture={picture(c)} />}
        </button>
      ))}
    </div>
  );
}

/** Links that are not compared, and why. */
function LeftOut({ mapping, onSettings }: { mapping: MappingView; onSettings: () => void }) {
  const issues = mapping.issues.filter((i) => i.linkIds.length > 0);
  if (issues.length === 0) return null;
  return (
    <Alert variant="warning" title="Some code is left out" action={<Button size="sm" onClick={onSettings}>Open settings</Button>}>
      {issues.map((i) => i.message).join(' ')}
    </Alert>
  );
}

/** The number of differences; "!" when all values match and the component still does not. */
function TabBadge({ column, picture }: { column: ModeColumn; picture: RenderState | undefined }) {
  const { tone, short } = columnStatus(column, picture);
  if (column.differs === 0 && tone === 'warning') return <Badge tone="amber"><span aria-hidden="true">!</span><span className="sr-only">{short}</span></Badge>;
  return <Badge tone={column.differs > 0 ? 'amber' : 'green'}>{column.differs}<span className="sr-only"> differences</span></Badge>;
}

interface LoadedProps extends VariablesScreenProps {
  mapping: MappingView;
  view: VariablesView;
}

function Loaded({ api, builder, mapping, view, onSettings }: LoadedProps) {
  const size = useViewSize();
  const [activeId, setActiveId] = useState<string>();
  const { columns } = view;
  const active = columns.find((c) => c.id === activeId) ?? columns.find((c) => c.differs > 0) ?? columns[0];
  const picture = usePictures();
  const tabs = columns.map((c) => ({ value: c.id, label: c.modeName, badge: <TabBadge column={c} picture={picture(c)} /> }));
  const inventory = api.inventory();
  const pick = (id: string): void => setActiveId(id);
  // Keeps the shown mode while its differences are being fixed.
  if (activeId === undefined) setActiveId(active.id);
  return (
    <>
      {size === 'S'
        ? <SegmentedControl label="Mode" value={active.id} onChange={pick} options={tabs} className="flex overflow-x-auto shrink-0" />
        : <ModeCards columns={columns} active={active.id} thumbnails={size === 'L'} onChange={pick} />}
      <PreviewCard api={api} builder={builder} mapping={mapping} view={view} column={active} size={size} />
      {size === 'S' ? <VariableStack api={api} view={view} column={active} onSettings={onSettings} /> : <VariableTable api={api} view={view} onSettings={onSettings} />}
      {inventory && <InventoryCard inventory={inventory} columns={columns} small={size === 'S'} />}
    </>
  );
}

function Message({ children }: { children: ReactNode }) {
  return <Card className="p-8"><div className="flex flex-col items-center gap-3 text-center">{children}</div></Card>;
}

function Body(props: VariablesScreenProps & { mapping: MappingView }) {
  const { api, builder, mapping, onSettings } = props;
  const { view } = api;
  if (view.status === 'ready') return <Loaded key={mapping.mapping.id} {...props} view={view.value} />;
  if (view.status === 'loading') return <Message><Spinner size={20} label="Loading" /><Text tone="subtle">Reading the variables from Figma…</Text></Message>;
  if (view.status === 'error') return <Alert variant="error" title="Figma could not be read" action={<Button size="sm" onClick={api.retry}>Try again</Button>}>{view.error}</Alert>;
  if (!mapping.mapping.figma) {
    return (
      <Message>
        <Text weight="medium">Choose the Figma component for {mapping.mapping.name}</Text>
        <Text tone="subtle">No component with a similar name was found.</Text>
        <div className="w-72 max-w-full"><MasterPicker builder={builder} mapping={mapping} /></div>
      </Message>
    );
  }
  return <Message><Text weight="medium">Nothing to compare yet</Text><Text tone="subtle">{mapping.issues.map((i) => i.message).join(' ') || 'Choose a file for at least one folder.'}</Text><Button onClick={onSettings}>Open settings</Button></Message>;
}

function Footer({ api, onUpdate, small }: { api: VariablesApi; onUpdate: () => void; small: boolean }) {
  if (api.view.status !== 'ready') return null;
  const { changed, differs } = api.view.value.counts;
  const text = small ? `All modes: ${plural(changed, 'value')} changed, ${differs} still ${differs === 1 ? 'differs' : 'differ'} from code.` : `${plural(changed, 'value')} changed. ${differs} still ${differs === 1 ? 'differs' : 'differ'} from code.`;
  return (
    <FooterBar message={<span role="status">{text}</span>}>
      <Button disabled={changed === 0} onClick={api.discard}>Discard</Button>
      <Button variant="primary" disabled={changed === 0} onClick={onUpdate}>Update variables</Button>
    </FooterBar>
  );
}

export function VariablesScreen(props: VariablesScreenProps): JSX.Element {
  const { api, builder, onBack, onSettings, onUpdate, onReport } = props;
  const matrix = useMemo(() => componentMatrix(builder.mappings, builder.sources, builder.figmaComponents), [builder.mappings, builder.sources, builder.figmaComponents]);
  const { mapping, view } = api;
  const small = useViewSize() === 'S';
  const matchable = view.status === 'ready' && view.value.rows.some((r) => !r.problem && r.cells.some((c) => c.status === 'differs' && !c.problem));
  return (
    <Screen footer={<Footer api={api} onUpdate={onUpdate} small={small} />}>
      <div className="flex flex-col gap-2">
        <button type="button" onClick={onBack} className="self-start flex items-center gap-1.5 text-body text-subtle hover:text-default"><LineIcon name="arrow-right" className="rotate-180" />All components</button>
        <PageTitle
          title={mapping?.mapping.name ?? 'Component'}
          subtitle={small ? 'Pick a mode, then choose a variable for each value.' : 'Choose a variable from your Figma libraries for each mode. Values that differ from code are marked.'}
          action={(
            <span className="flex gap-2">
              {onReport && <Button disabled={view.status !== 'ready'} onClick={onReport}>Create report</Button>}
              <Button disabled={!matchable} onClick={api.matchAll}>Match all to code</Button>
            </span>
          )}
        />
      </div>
      {mapping ? (
        <>
          <LeftOut mapping={mapping} onSettings={onSettings} />
          <Body {...props} mapping={mapping} />
          <CoverageCard matrix={matrix} mapping={mapping} />
        </>
      ) : <Message><Text tone="subtle">This component is no longer in the scanned code.</Text><Button onClick={onBack}>All components</Button></Message>}
    </Screen>
  );
}
