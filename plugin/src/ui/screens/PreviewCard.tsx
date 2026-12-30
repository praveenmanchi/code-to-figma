// Figma component and variant selects above the preview, which has four layouts.
import { missingReason } from '../workflow/variables/missingText';
import type { ReactNode, RefObject } from 'react';
import { Alert, Card, LineIcon, OptionPicker, SegmentedControl, Select, SpecPane, Text } from '../components';
import { fitScale } from '../components/organisms/SpecPreview';
import type { ViewSize } from '../hooks/useViewSize';
import { useFigmaPictures } from '../render/figmaPictures';
import { realBox, usePictures } from '../render/pictures';
import type { PictureState } from '../render/pictures';
import { figmaName } from '../workflow/selectors';
import type { MappingBuilderApi, MappingView, ModeColumn, PreviewLayout, VariablesApi, VariablesView } from '../workflow/types';
import { codeItems } from './columnStatus';
import { menuText } from './coverageText';
import { FigmaNotes, listed, PictureProblems, PictureSources } from './PictureNotes';
import { ByPart, Layered, SideBySide } from './PreviewLayouts';

const SPACE: Record<ViewSize, { readonly max: number; readonly width: number; readonly height: number }> = {
  L: { max: 2.75, width: 440, height: 190 },
  M: { max: 2.75, width: 290, height: 190 },
  S: { max: 2, width: 270, height: 120 },
};

export interface MasterPickerProps {
  builder: MappingBuilderApi;
  mapping: MappingView;
}

/** The Figma component the code belongs to; likely ones first. */
export function MasterPicker({ builder, mapping }: MasterPickerProps): JSX.Element {
  const { id, name, figma } = mapping.mapping;
  const options = () => {
    const likely = builder.masterCandidates(id);
    const first = new Set(likely.map((c) => c.figma.key));
    return [
      ...likely.map((c) => ({ id: c.figma.key, label: figmaName(c.figma), detail: c.reasons.join(', ') })),
      ...builder.figmaComponents.filter((c) => !first.has(c.key)).map((c) => ({ id: c.key, label: figmaName(c) })),
    ];
  };
  return (
    <OptionPicker
      label={`Figma component for ${name}`} placeholder="Choose a component" value={figma ? { id: figma.key, label: figmaName(figma) } : undefined}
      options={options} onPick={(key) => builder.chooseMaster(id, builder.figmaComponents.find((c) => c.key === key))}
      emptyText="This Figma file has no components."
    />
  );
}

export interface PreviewCardProps extends MasterPickerProps {
  api: VariablesApi;
  view: VariablesView;
  column: ModeColumn;
  size: ViewSize;
  /** The variant field, to give it the focus. */
  variantRef?: RefObject<HTMLLabelElement>;
}

const LAYOUTS: readonly { readonly value: PreviewLayout; readonly label: string }[] = [
  { value: 'mode', label: 'One mode' }, { value: 'all', label: 'Side by side' }, { value: 'layers', label: 'Layered' }, { value: 'parts', label: 'By part' },
];

function LayoutPicker({ api, size }: { api: VariablesApi; size: ViewSize }) {
  if (size !== 'S') return <SegmentedControl label="Preview layout" value={api.layout} onChange={api.setLayout} options={LAYOUTS} className="self-start" />;
  return (
    <Select aria-label="Preview layout" value={api.layout} onChange={(e) => { const next = LAYOUTS.find((l) => l.value === e.target.value); if (next) api.setLayout(next.value); }} className="w-full">
      {LAYOUTS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
    </Select>
  );
}

/** Whether a picture is the component itself or was made from values. */
const isReal = (picture: PictureState | undefined): boolean => picture?.status === 'ready' || picture?.status === 'loading';

/** Figma and the code of the chosen mode, as large as they fit. */
function OneMode({ column, size }: { column: ModeColumn; size: ViewSize }) {
  const { max, ...space } = SPACE[size];
  const picture = usePictures()(column);
  const code = realBox(column.code.box, picture);
  const exported = useFigmaPictures()(column);
  const figma = realBox(column.figma.box, exported);
  const scale = fitScale([figma, code], max, space);
  return (
    <div className="flex gap-4 max-sm:flex-col">
      <SpecPane title="Figma" subtitle={column.figmaPicture ? `${isReal(exported) ? 'Real component' : 'Drawn from values'}, ${column.modeText}` : 'Drawn with your edits'} box={figma} items={column.figma.items} scale={scale} picture={exported} />
      <SpecPane title={`${column.sourceLabel} code`} subtitle={`${isReal(picture) ? 'Real component' : 'Drawn from code'}, ${column.fileName}`} box={code} items={codeItems(column, picture)} scale={scale} picture={picture} />
    </div>
  );
}

/** The code that has no such variant; folders that lack the same one share a line. */
function MissingVariants({ columns }: { columns: readonly ModeColumn[] }) {
  const missing = columns.filter((c) => c.missingVariant.length > 0);
  if (missing.length === 0) return null;
  const reasonOf = (codes: string, c: ModeColumn): string => missingReason(codes, c.missingVariant, c.otherNames);
  const groups = [...new Map(missing.map((c) => [reasonOf('', c), c])).entries()];
  return (
    <Alert variant="info">
      {groups.map(([reason, c]) => `${reasonOf(listed(missing.filter((m) => reasonOf('', m) === reason).map((m) => m.sourceLabel)), c)} Its default is shown, and values that belong to ${c.missingVariant.join(' or ')} are not compared.`).join(' ')}
    </Alert>
  );
}

/** How the pictures were made: worth knowing once, so it stays folded. */
function AboutPictures({ children }: { children: ReactNode }) {
  return (
    <details className="group">
      <summary className="w-fit min-h-6 flex items-center gap-1 cursor-pointer list-none text-caption text-subtle hover:text-default [&::-webkit-details-marker]:hidden">
        <LineIcon name="caret-right" size={12} className="group-open:rotate-90" />About these pictures
      </summary>
      <div className="flex flex-col pt-1 pl-4">{children}</div>
    </details>
  );
}

/** `figma`: the modes whose Figma picture is shown; none when it is only drawn in parts. */
function PreviewNotes({ columns, figma }: { columns: readonly ModeColumn[]; figma: readonly ModeColumn[] }) {
  const parts = figma.length === 0;
  const picture = usePictures();
  const partial = columns.filter((c) => c.notInCode.length > 0);
  const guessed = partial.some((c) => picture(c)?.status !== 'ready');
  return (
    <div className="flex flex-col gap-1">
      {!parts && <FigmaNotes only="problems" columns={figma} />}
      <PictureProblems columns={columns} picture={picture} />
      <AboutPictures>
        {parts ? <Text as="p" variant="caption" tone="subtle">Figma: each part is drawn from its values.</Text> : <FigmaNotes only="standing" columns={figma} />}
        <PictureSources columns={columns} picture={picture} />
        {partial.map((c) => (
          <Text key={c.id} as="p" variant="caption" tone="subtle">Not found in the {c.sourceLabel} code: {c.notInCode.join(', ')}.</Text>
        ))}
        {guessed && <Text as="p" variant="caption" tone="subtle">In drawings, sizes and text styles that were not found are taken from Figma.</Text>}
      </AboutPictures>
    </div>
  );
}

export function PreviewCard({ builder, mapping, api, view, column, size, variantRef }: PreviewCardProps): JSX.Element {
  const { layout } = api;
  const shown = layout === 'mode' ? [column] : view.columns;
  const coverage = api.coverage() ?? { differs: {}, shared: {} };
  return (
    <Card label="Preview" className="shrink-0">
      <div className="flex gap-4 p-4 border-b border-default max-sm:flex-col">
        <div className="flex-1 min-w-0 flex flex-col gap-1.5"><Text weight="medium">Figma component</Text><MasterPicker builder={builder} mapping={mapping} /></div>
        <label ref={variantRef} className="flex-1 min-w-0 flex flex-col gap-1.5">
          <Text weight="medium">Variant</Text>
          <Select value={view.variant.id} onChange={(e) => api.setVariant(e.target.value)} className="w-full">
            {view.variants.map((v) => <option key={v.id} value={v.id}>{menuText(v, coverage)}</option>)}
          </Select>
        </label>
      </div>
      <div className="flex flex-col gap-4 p-4">
        <LayoutPicker api={api} size={size} />
        <MissingVariants columns={shown} />
        {layout === 'mode' && <OneMode column={column} size={size} />}
        {layout === 'all' && <SideBySide columns={view.columns} rows={view.rows} size={size} />}
        {layout === 'layers' && <Layered columns={view.columns} active={column} size={size} />}
        {layout === 'parts' && <ByPart columns={view.columns} active={column} size={size} />}
        <PreviewNotes columns={shown} figma={layout === 'parts' ? [] : layout === 'all' ? view.columns : [column]} />
      </div>
    </Card>
  );
}
