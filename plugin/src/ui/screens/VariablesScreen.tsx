import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode, RefObject } from 'react';
import { cn } from '../lib/cn';
import { focusScreenTitle } from '../lib/screenTitle';
import { Alert, BackLink, Badge, Button, Card, CodePreview, PageTitle, Screen, SegmentedControl, Spinner, Text } from '../components';
import { fitScale } from '../components/organisms/SpecPreview';
import { realBox, usePictures } from '../render/pictures';
import type { RenderState } from '../render/pictures';
import { useViewSize } from '../hooks/useViewSize';
import { componentMatrix } from '../workflow/matrix';
import type { MappingBuilderApi, MappingView, ModeColumn, VariablesApi, VariablesView } from '../workflow/types';
import { keptCells } from '../workflow/variables/coverage';
import { cellId } from '../workflow/variables/pending';
import { columnStatus } from './columnStatus';
import { InventoryCard } from './InventoryCard';
import { CoverageCard } from './MatrixCard';
import { MasterPicker, PreviewCard } from './PreviewCard';
import { VariablesFooter } from './VariablesFooter';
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
    <div role="group" aria-label="Mode to preview" className="shrink-0 flex gap-px overflow-hidden rounded-card border border-default bg-track">
      {columns.map((c) => (
        <button
          key={c.id} type="button" aria-pressed={c.id === active} onClick={() => onChange(c.id)}
          className={cn('relative flex-1 min-w-0 min-h-16 flex items-center justify-between gap-2 px-4 py-3 text-left focus-visible:-outline-offset-2', c.id === active ? "bg-header before:absolute before:inset-x-0 before:top-0 before:h-0.5 before:bg-brand before:content-['']" : 'bg-surface hover:bg-header')}
        >
          <span className="min-w-0 flex flex-col">
            <Text weight="medium" truncate>{c.modeName}</Text>
            <Text variant="caption" tone={columnStatus(c, picture(c)).tone}>{columnStatus(c, picture(c)).short}</Text>
          </span>
          {thumbnails && <span className="flex shrink-0 items-center justify-center p-2 rounded-control bg-stage"><CodePreview box={c.code.box} scale={fitScale([realBox(c.code.box, picture(c))], 1, THUMB)} picture={picture(c)} /></span>}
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
  if (column.differs === 0 && column.missingVariant.length > 0) return <Badge>0<span className="sr-only"> differences. {short}</span></Badge>;
  if (column.differs === 0 && tone === 'warning') return <Badge tone="amber"><span aria-hidden="true">!</span><span className="sr-only">{short}</span></Badge>;
  return <Badge tone={column.differs > 0 ? 'amber' : 'green'}>{column.differs}<span className="sr-only"> differences</span></Badge>;
}

interface BodyProps extends VariablesScreenProps {
  mapping: MappingView;
  variantRef: RefObject<HTMLLabelElement>;
  /** Goes up when another variant is opened to see its differences. */
  jumps: number;
}

interface LoadedProps extends BodyProps {
  view: VariablesView;
}

function Loaded({ api, builder, mapping, view, variantRef, jumps, onSettings }: LoadedProps) {
  const size = useViewSize();
  const [activeId, setActiveId] = useState<string>();
  const [seenJumps, setSeenJumps] = useState(jumps);
  const { columns } = view;
  const active = columns.find((c) => c.id === activeId) ?? columns.find((c) => c.differs > 0) ?? columns[0];
  const picture = usePictures();
  const tabs = columns.map((c) => ({ value: c.id, label: c.modeName, badge: <TabBadge column={c} picture={picture(c)} /> }));
  const inventory = api.inventory();
  const pick = (id: string): void => setActiveId(id);
  // Keeps the shown mode while its differences are being fixed.
  if (activeId === undefined) setActiveId(active.id);
  // Another variant was opened for its differences: a mode without any would not show them.
  if (jumps !== seenJumps) {
    setSeenJumps(jumps);
    if (active.differs === 0) setActiveId(undefined);
  }
  return (
    <>
      {size === 'S'
        ? <SegmentedControl label="Mode" value={active.id} onChange={pick} options={tabs} className="flex overflow-x-auto shrink-0" />
        : <ModeCards columns={columns} active={active.id} thumbnails={size === 'L'} onChange={pick} />}
      <PreviewCard api={api} builder={builder} mapping={mapping} view={view} column={active} size={size} variantRef={variantRef} />
      {size === 'S' ? <VariableStack api={api} view={view} column={active} onSettings={onSettings} /> : <VariableTable api={api} view={view} onSettings={onSettings} />}
      {inventory && <InventoryCard inventory={inventory} columns={columns} small={size === 'S'} changed={view.counts.changed > 0} />}
    </>
  );
}

function Message({ children }: { children: ReactNode }) {
  return <Card className="p-8"><div className="flex flex-col items-center gap-3 text-center">{children}</div></Card>;
}

function Body(props: BodyProps) {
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

type FocusTarget = 'undo' | 'update' | 'variant';

/** The button that was pressed can be gone or disabled afterwards, so the focus goes to what comes next, else to the title. */
function useFocusNext() {
  const undo = useRef<HTMLButtonElement>(null);
  const update = useRef<HTMLButtonElement>(null);
  const variant = useRef<HTMLLabelElement>(null);
  const [next, setNext] = useState<{ readonly to: FocusTarget }>();
  useEffect(() => {
    if (!next) return;
    const target = { undo: undo.current, update: update.current, variant: variant.current?.querySelector('select') }[next.to];
    if (target && !target.disabled) target.focus();
    else focusScreenTitle();
  }, [next]);
  return { undo, update, variant, focus: (to: FocusTarget): void => setNext({ to }) };
}

export function VariablesScreen(props: VariablesScreenProps): JSX.Element {
  const { api, builder, onBack, onSettings, onUpdate, onReport } = props;
  const matrix = useMemo(() => componentMatrix(builder.mappings, builder.sources, builder.figmaComponents), [builder.mappings, builder.sources, builder.figmaComponents]);
  const { mapping, view } = api;
  const small = useViewSize() === 'S';
  const kept = keptCells(api.coverage() ?? { needs: {} });
  // What is right for another variant is left alone, so it is nothing to match either.
  const matchable = view.status === 'ready' && view.value.rows.some((r) => !r.problem && r.cells.some((c) => c.status === 'differs' && !c.problem && !kept.has(cellId(c))));
  const { undo, update, variant, focus } = useFocusNext();
  const [jumps, setJumps] = useState(0);
  const footer = (
    <VariablesFooter
      api={api} undoRef={undo} updateRef={update} onUpdate={onUpdate}
      onDiscard={() => { api.discard(); focus('undo'); }} onUndo={() => { api.undo(); focus('update'); }}
      onVariant={(id) => { api.setVariant(id); setJumps((n) => n + 1); focus('variant'); }}
    />
  );
  return (
    <Screen footer={footer}>
      <div className="flex flex-col gap-2">
        <BackLink onClick={onBack}>All components</BackLink>
        <PageTitle
          title={mapping?.mapping.name ?? 'Component'}
          subtitle={small ? 'Pick a mode, then choose a variable for each value.' : 'Choose a variable from your Figma libraries for each mode. Values that differ from code are marked.'}
          action={(
            <span className="flex gap-2">
              {onReport && <Button disabled={view.status !== 'ready'} onClick={onReport}>Create report</Button>}
              <Button disabled={!matchable} onClick={() => { api.matchAll(); focus('update'); }}>Match all to code</Button>
            </span>
          )}
        />
      </div>
      {mapping ? (
        <>
          <LeftOut mapping={mapping} onSettings={onSettings} />
          <Body {...props} mapping={mapping} variantRef={variant} jumps={jumps} />
          <CoverageCard matrix={matrix} mapping={mapping} />
        </>
      ) : <Message><Text tone="subtle">This component is no longer in the scanned code.</Text><Button onClick={onBack}>All components</Button></Message>}
    </Screen>
  );
}
