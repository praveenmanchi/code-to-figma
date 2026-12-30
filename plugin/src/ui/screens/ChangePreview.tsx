// What the edits change, in the update dialog: every changed mode before and after, next to the code.
import { CodePreview, Select, Text } from '../components';
import { fitScale } from '../components/organisms/SpecPreview';
import type { ViewSize } from '../hooks/useViewSize';
import { plural } from '../lib/diffFormat';
import { matchStatus } from '../lib/matchStatus';
import type { MatchStatus } from '../lib/matchStatus';
import type { SpecBox } from '../lib/specRender';
import { realBox, usePictures } from '../render/pictures';
import type { RenderState } from '../render/pictures';
import { missingShort, missingVariantText } from '../workflow/variables/missingText';
import { RUNNING } from './columnStatus';
import { PictureNotes } from './PictureNotes';
import type { ChangedColumn, ChangePreview, VariableEdit } from '../workflow/types';
import { hasNoLayer } from '../workflow/variables/layerValue';

const SPACE: Record<ViewSize, { readonly width: number; readonly height: number }> = { L: { width: 150, height: 64 }, M: { width: 150, height: 64 }, S: { width: 76, height: 48 } };

function status({ differs, noLayer, after, code, notInCode, missingVariant, otherNames }: ChangedColumn, picture: RenderState | undefined): Pick<MatchStatus, 'tone' | 'text'> {
  if (differs > 0) return { tone: 'warning', text: `${plural(differs, 'difference')} left` };
  if (noLayer.length > 0) return { tone: 'warning', text: 'Not all of it has a Figma layer' };
  if (missingVariant.length > 0) return { tone: 'subtle', text: missingShort(missingVariant, otherNames) };
  return picture?.status === 'loading' ? RUNNING : matchStatus({ figma: after, code, notInCode, measured: picture?.status === 'ready' }, 'after');
}

function ModeRow({ column, scale, picture }: { column: ChangedColumn; scale: number; picture?: RenderState }) {
  const sides: readonly (readonly [string, SpecBox, RenderState?])[] = [['Before', column.before], ['After', column.after], [picture?.status === 'ready' ? 'Real component' : 'Code', column.code, picture]];
  const { tone, text } = status(column, picture);
  return (
    <li aria-label={column.modeName} className="flex flex-col gap-2 p-3 border-b border-default last:border-b-0">
      <span className="flex justify-between gap-2">
        <Text weight="medium">{column.modeName}</Text>
        <Text variant="caption" tone={tone}>{text}</Text>
      </span>
      <span className="flex gap-2">
        {sides.map(([name, box, real]) => (
          <span key={name} className="flex-1 min-w-0 flex flex-col items-center gap-1">
            <span className="w-full flex-1 min-h-20 flex items-center justify-center p-2 rounded-control bg-stage overflow-hidden"><CodePreview box={box} scale={scale} picture={real} /></span>
            <Text variant="caption" tone="subtle">{name}</Text>
          </span>
        ))}
      </span>
      {column.missingVariant.length > 0 && <Text variant="caption" tone="subtle">{missingVariantText(column.modeName, column.missingVariant, column.otherNames)}</Text>}
      {column.notInCode.length > 0 && <Text variant="caption" tone="subtle">Not found in the code: {column.notInCode.join(', ')}</Text>}
    </li>
  );
}

export interface ChangePreviewListProps {
  previews: readonly ChangePreview[];
  size: ViewSize;
  /** Id of the variant to show; the first one when it is not in the list. */
  chosen?: string;
  onChoose: (variantId: string) => void;
}

/** Edited variables that no layer uses: they are made, but the component looks the same. */
export function NoLayerNote({ edits }: { edits: readonly VariableEdit[] }): JSX.Element | null {
  const names = [...new Set(edits.filter((e) => hasNoLayer(e.slot)).map((e) => e.slot.name))];
  if (names.length === 0) return null;
  return <Text as="p" variant="caption" tone="subtle" className="break-words">No Figma layer uses {names.join(', ')} yet. The {names.length === 1 ? 'variable is' : 'variables are'} updated, but the component does not change until a layer uses {names.length === 1 ? 'it' : 'them'}.</Text>;
}

export function ChangePreviewList({ previews, size, chosen, onChoose }: ChangePreviewListProps): JSX.Element {
  const picture = usePictures();
  const preview = previews.find((p) => p.variant.id === chosen) ?? previews[0];
  if (!preview) return <Text as="p" tone="subtle">These changes cannot be seen in the drawing. They are listed below.</Text>;
  const columns = preview.columns.map((c) => ({ ...c, code: realBox(c.code, picture(c)) }));
  const scale = fitScale(columns.flatMap((c) => [c.before, c.after, c.code]), 1.5, SPACE[size]);
  return (
    <>
      {previews.length > 1 && (
        <Select aria-label="Variant to preview" value={preview.variant.id} onChange={(e) => onChoose(e.target.value)}>
          {previews.map((p) => <option key={p.variant.id} value={p.variant.id}>{p.variant.label}</option>)}
        </Select>
      )}
      <ul aria-label="Preview of the changes" className="rounded-control border border-default">
        {columns.map((c) => <ModeRow key={c.id} column={c} scale={scale} picture={picture(c)} />)}
      </ul>
      <PictureNotes columns={columns.map((c) => ({ ...c, sourceLabel: c.modeName }))} picture={picture} />
    </>
  );
}
