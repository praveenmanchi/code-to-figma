// Figma component and variant selects above the preview, which has four layouts.
import { Card, OptionPicker, SegmentedControl, Select, SpecPane, Text } from '../components';
import { fitScale } from '../components/organisms/SpecPreview';
import type { ViewSize } from '../hooks/useViewSize';
import { useFigmaPictures } from '../render/figmaPictures';
import { realBox, usePictures } from '../render/pictures';
import { figmaName } from '../workflow/selectors';
import type { MappingBuilderApi, MappingView, ModeColumn, PreviewLayout, VariablesApi, VariablesView } from '../workflow/types';
import { codeItems, missingVariantText } from './columnStatus';
import { FigmaNotes, PictureNotes } from './PictureNotes';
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
      <SpecPane title="Figma" subtitle={column.figmaPicture ? column.modeText : 'Drawn with your edits'} box={figma} items={column.figma.items} scale={scale} picture={exported} />
      <SpecPane title={`${column.sourceLabel} code`} subtitle={column.fileName} box={code} items={codeItems(column, picture)} scale={scale} picture={picture} />
    </div>
  );
}

export function PreviewCard({ builder, mapping, api, view, column, size }: PreviewCardProps): JSX.Element {
  const { layout } = api;
  const shown = layout === 'mode' ? [column] : view.columns;
  const missing = shown.filter((c) => c.missingVariant.length > 0);
  const partial = shown.filter((c) => c.notInCode.length > 0);
  const picture = usePictures();
  const guessed = partial.some((c) => picture(c)?.status !== 'ready');
  return (
    <Card label="Preview" className="shrink-0">
      <div className="flex gap-4 p-4 border-b border-default max-sm:flex-col">
        <div className="flex-1 min-w-0 flex flex-col gap-1.5"><Text weight="medium">Figma component</Text><MasterPicker builder={builder} mapping={mapping} /></div>
        <label className="flex-1 min-w-0 flex flex-col gap-1.5">
          <Text weight="medium">Variant</Text>
          <Select value={view.variant.id} onChange={(e) => api.setVariant(e.target.value)} className="w-full">
            {view.variants.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
          </Select>
        </label>
      </div>
      <div className="flex flex-col gap-4 p-4">
        <LayoutPicker api={api} size={size} />
        {layout === 'mode' && <OneMode column={column} size={size} />}
        {layout === 'all' && <SideBySide columns={view.columns} rows={view.rows} size={size} />}
        {layout === 'layers' && <Layered columns={view.columns} active={column} size={size} />}
        {layout === 'parts' && <ByPart columns={view.columns} active={column} size={size} />}
        <div className="flex flex-col">
          {missing.map((c) => (
            <Text key={c.id} as="p" variant="caption" tone="subtle">{missingVariantText(c.sourceLabel, c.missingVariant)}</Text>
          ))}
          {partial.map((c) => (
            <Text key={c.id} as="p" variant="caption" tone="subtle">Not found in the {c.sourceLabel} code: {c.notInCode.join(', ')}.</Text>
          ))}
          {layout === 'parts' ? <Text as="p" variant="caption" tone="subtle">Figma: each part is drawn from its values.</Text> : <FigmaNotes columns={layout === 'all' ? view.columns : [column]} />}
          <PictureNotes columns={shown} picture={picture} />
          {guessed && <Text as="p" variant="caption" tone="subtle">In drawings, sizes and text styles that were not found are taken from Figma.</Text>}
        </div>
      </div>
    </Card>
  );
}
