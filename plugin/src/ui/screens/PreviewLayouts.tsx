// The ways to look at Figma and the code of every mode next to the "one mode" preview: side by side, layered and by part.
import { useState } from 'react';
import type { ReactNode } from 'react';
import { Checkbox, CodePreview, Text } from '../components';
import type { SpecPart } from '../components';
import { fitScale } from '../components/organisms/SpecPreview';
import type { ViewSize } from '../hooks/useViewSize';
import type { MatchStatus } from '../lib/matchStatus';
import type { SpecBox } from '../lib/specRender';
import { useFigmaPictures } from '../render/figmaPictures';
import type { FigmaPictureOf } from '../render/figmaPictures';
import { realBox, usePictures } from '../render/pictures';
import type { PictureOf, PictureState, RenderState } from '../render/pictures';
import { columnStatus, hiddenHeight } from './columnStatus';
import type { SpecField } from '../../shared/spec';
import type { ModeColumn, PreviewSide, VariableRow } from '../workflow/types';

export interface LayoutProps {
  columns: readonly ModeColumn[];
  /** The chosen mode: which Figma values the layered and by-part views show. */
  active: ModeColumn;
  size: ViewSize;
}

const codeName = (c: ModeColumn): string => `${c.sourceLabel} code`;
const figmaTitle = (c: ModeColumn): string => `Figma, ${c.modeText}`;

/** The narrowest a preview gets at each size. */
const ROW_WIDTH: Readonly<Record<ViewSize, number>> = { L: 900, M: 540, S: 300 };

/** Room for one drawing when `count` of them share a row. */
const cellSpace = (size: ViewSize, count: number, height: number): { readonly width: number; readonly height: number } => {
  return { width: Math.max(56, ROW_WIDTH[size] / count - 32), height };
};

/** The table scrolls sideways once its columns no longer fit, so that no drawing is cut off. */
const PART_COLUMN = 80;
const MIN_SIDE_COLUMN = 104;
const tableWidth = (size: ViewSize, sides: number): number => Math.max(ROW_WIDTH[size], PART_COLUMN + MIN_SIDE_COLUMN * sides);


function Drawing({ label, height, children }: { label: string; height: number; children: ReactNode }) {
  return (
    <figure className="flex-auto basis-0 min-w-0 flex flex-col gap-1">
      <div className="flex items-center justify-center min-h-20 p-2 rounded-control bg-stage overflow-hidden" style={{ height }}>{children}</div>
      <figcaption><Text variant="caption" tone="subtle">{label}</Text></figcaption>
    </figure>
  );
}

function status(column: ModeColumn, picture: RenderState | undefined, rows: readonly VariableRow[], index: number): Pick<MatchStatus, 'tone' | 'text'> {
  const labels = rows.filter((r) => r.cells[index].status === 'differs').map((r) => r.label);
  const height = hiddenHeight(column, picture);
  if (labels.length > 0) return { tone: 'warning', text: `Differs: ${[...labels, ...(height ? [`Height (${height} when run)`] : [])].join(', ')}` };
  return columnStatus(column, picture);
}

/** Every mode at once, all at the same scale. */
export function SideBySide({ columns, rows, size }: Omit<LayoutProps, 'active'> & { rows: readonly VariableRow[] }): JSX.Element {
  const small = size === 'S';
  const picture = usePictures();
  const code = columns.map((c) => realBox(c.code.box, picture(c)));
  const exported = useFigmaPictures();
  const figma = columns.map((c) => realBox(c.figma.box, exported(c)));
  const scale = fitScale([...figma, ...code], 2, cellSpace(size, small ? 2 : columns.length, small ? 72 : 96));
  // The same height for every drawing, so that the rows line up across the modes.
  const height = Math.ceil(Math.max(0, ...[...figma, ...code].map((b) => b.height)) * scale) + 24;
  return (
    <div className={small ? 'flex flex-col gap-5' : 'flex gap-4'}>
      {columns.map((c, i) => (
        <section key={c.id} aria-label={c.modeName} className="flex-1 min-w-0 flex flex-col gap-2">
          <div className="flex flex-col">
            <Text weight="medium" truncate>{c.modeName}</Text>
            <Text variant="caption" tone="subtle" truncate title={c.fileName}>{c.fileName}</Text>
          </div>
          <div className={small ? 'flex gap-2' : 'flex flex-col gap-3'}>
            <Drawing label="Figma" height={height}><CodePreview box={figma[i]} scale={scale} picture={exported(c)} /></Drawing>
            <Drawing label={picture(c)?.status === 'ready' ? 'Real component' : 'Code'} height={height}><CodePreview box={code[i]} scale={scale} picture={picture(c)} /></Drawing>
          </div>
          <Text variant="caption" tone={status(c, picture(c), rows, i).tone}>{status(c, picture(c), rows, i).text}</Text>
        </section>
      ))}
    </div>
  );
}

const FIGMA_LAYER = 'figma';
const LAYER_COLORS = ['var(--c2f-layer-1)', 'var(--c2f-layer-2)', 'var(--c2f-layer-3)', 'var(--c2f-layer-4)', 'var(--c2f-layer-5)'];

interface Layer {
  readonly id: string;
  readonly label: string;
  readonly box: SpecBox;
  readonly picture?: PictureState;
  readonly color: string;
}

function layersOf(columns: readonly ModeColumn[], active: ModeColumn, picture: PictureOf, exported: FigmaPictureOf): Layer[] {
  const code = columns.map((c, i) => ({ id: c.id, label: codeName(c), box: realBox(c.code.box, picture(c)), picture: picture(c), color: LAYER_COLORS[1 + (i % (LAYER_COLORS.length - 1))] }));
  return [{ id: FIGMA_LAYER, label: figmaTitle(active), box: realBox(active.figma.box, exported(active)), picture: exported(active), color: LAYER_COLORS[0] }, ...code];
}

interface PickedLayers {
  /** The mode that was chosen then. */
  readonly mode: string;
  readonly ids: ReadonlySet<string>;
}

/** With another mode chosen, its code takes the place of the earlier one: Figma always shows the chosen mode. */
function shownLayers(picked: PickedLayers | undefined, mode: string): ReadonlySet<string> {
  if (!picked) return new Set([FIGMA_LAYER, mode]);
  if (picked.mode === mode || !picked.ids.has(picked.mode)) return picked.ids;
  return new Set([...[...picked.ids].filter((id) => id !== picked.mode), mode]);
}

/** Figma at the bottom and the chosen code on top of it, centred. */
export function Layered({ columns, active, size }: LayoutProps): JSX.Element {
  // Until a layer is switched by hand, the chosen mode decides which code is on top.
  const [picked, setPicked] = useState<PickedLayers>();
  const [opacity, setOpacity] = useState(50);
  const [outlines, setOutlines] = useState(false);
  const shown = shownLayers(picked, active.id);
  const layers = layersOf(columns, active, usePictures(), useFigmaPictures());
  const visible = layers.filter((l) => shown.has(l.id));
  const space = { L: { width: 640, height: 200 }, M: { width: 440, height: 200 }, S: { width: 280, height: 130 } }[size];
  const scale = fitScale(layers.map((l) => l.box), 3.5, space);
  const toggle = (id: string, on: boolean): void => setPicked({ mode: active.id, ids: new Set(on ? [...shown, id] : [...shown].filter((s) => s !== id)) });
  return (
    <div className="flex flex-col gap-4">
      <div role="img" aria-label={visible.length > 0 ? `On top of each other: ${visible.map((l) => l.label).join(', ')}` : 'No layer is shown'} className="grid place-items-center min-h-[240px] max-sm:min-h-[160px] p-4 rounded-control bg-stage overflow-hidden">
        {visible.length === 0 && <Text tone="inherit" className="text-on-stage">Turn on a layer below.</Text>}
        {visible.map((l) => (
          <span key={l.id} className="col-start-1 row-start-1 flex" style={{ opacity: outlines || l.id === FIGMA_LAYER ? 1 : opacity / 100 }}>
            <CodePreview box={l.box} scale={scale} picture={l.picture} outline={outlines ? l.color : undefined} />
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        {layers.map((l) => (
          <span key={l.id} className="flex items-center gap-2">
            <Checkbox checked={shown.has(l.id)} onChange={(on) => toggle(l.id, on)} label={`Show ${l.label}`} />
            <span aria-hidden="true" className="flex items-center gap-1.5 cursor-pointer" onClick={() => toggle(l.id, !shown.has(l.id))}>
              {outlines && <span className="w-2.5 h-2.5 rounded-round" style={{ backgroundColor: l.color }} />}
              <Text>{l.label}</Text>
            </span>
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <label className="flex items-center gap-3">
          <Text tone="subtle">Code opacity</Text>
          <input type="range" min={0} max={100} step={5} value={opacity} disabled={outlines} onChange={(e) => setOpacity(Number(e.target.value))} className="w-40 accent-(--c2f-accent) disabled:opacity-55" />
          <Text variant="caption" mono className="w-10">{opacity}%</Text>
        </label>
        <span className="flex items-center gap-2">
          <Checkbox checked={outlines} onChange={setOutlines} label="Outlines only" />
          <span aria-hidden="true" className="cursor-pointer" onClick={() => setOutlines(!outlines)}><Text>Outlines only</Text></span>
        </span>
      </div>
    </div>
  );
}

/** The padding as shaded strips inside the edges of the component. */
function Spacing({ box, scale }: { box: SpecBox; scale: number }): JSX.Element {
  const px = (n: number): number => Math.round(n * scale * 100) / 100;
  const strip = 'absolute bg-spacing opacity-20';
  return (
    <span aria-hidden="true" className="relative inline-flex shrink-0 overflow-hidden border border-spacing" style={{ width: px(box.width), height: px(box.height), borderRadius: px(box.radius) }}>
      <span className={`${strip} inset-y-0 left-0`} style={{ width: px(box.paddingX) }} />
      <span className={`${strip} inset-y-0 right-0`} style={{ width: px(box.paddingX) }} />
      {box.paddingY !== undefined && <span className={`${strip} top-0`} style={{ left: px(box.paddingX), right: px(box.paddingX), height: px(box.paddingY) }} />}
      {box.paddingY !== undefined && <span className={`${strip} bottom-0`} style={{ left: px(box.paddingX), right: px(box.paddingX), height: px(box.paddingY) }} />}
    </span>
  );
}

const number = (n: number): string => String(Math.round(n * 100) / 100);

interface PartRow {
  readonly label: string;
  readonly part?: SpecPart;
  readonly detail: (box: SpecBox, value: (field: SpecField, n: number) => string) => string;
}

const PARTS: readonly PartRow[] = [
  { label: 'Shape', part: 'shape', detail: (b, value) => `Height ${value('height', b.height)}, radius ${value('radius', b.radius)}` },
  { label: 'Border', part: 'border', detail: (b) => (b.borderColor && b.borderWidth > 0 ? `Width ${number(b.borderWidth)}` : 'None') },
  { label: 'Text', part: 'text', detail: (b, value) => `Size ${value('font-size', b.fontSize)}, weight ${value('font-weight', b.fontWeight)}` },
  { label: 'Spacing', detail: (b, value) => `Sides ${value('padding-x', b.paddingX)}${b.paddingY === undefined ? '' : `, top and bottom ${number(b.paddingY)}`}` },
];

const detailOf = ({ detail }: PartRow, { box, unset }: PreviewSide): string => detail(box, (field, n) => (unset.has(field) ? 'not set' : number(n)));

interface Side {
  readonly id: string;
  readonly label: string;
  readonly side: PreviewSide;
  readonly picture?: RenderState;
}

/** A component that was run has a real height, also when its code does not set one. */
const realSide = (side: PreviewSide, picture: RenderState | undefined): PreviewSide => (picture?.status !== 'ready' ? side
  : { ...side, box: realBox(side.box, picture), unset: new Set([...side.unset].filter((f) => f !== 'height')) });

/** Shape, border, text and spacing apart: one row per part, one column per side. */
export function ByPart({ columns, active, size }: LayoutProps): JSX.Element {
  const picture = usePictures();
  const sides: readonly Side[] = [{ id: FIGMA_LAYER, label: figmaTitle(active), side: active.figma }, ...columns.map((c) => ({ id: c.id, label: codeName(c), side: realSide(c.code, picture(c)), picture: picture(c) }))];
  const parts = PARTS.filter((p) => p.part !== 'border' || sides.some((s) => s.side.box.borderColor && s.side.box.borderWidth > 0));
  const width = tableWidth(size, sides.length);
  const scale = fitScale(sides.map((s) => s.side.box), 1.75, { width: (width - PART_COLUMN) / sides.length - 32, height: 88 });
  return (
    <div role="region" aria-label="Parts" tabIndex={0} className="overflow-x-auto">
      <table className="w-full table-fixed border-collapse" style={{ minWidth: width }}>
        <caption className="sr-only">Parts of the component in Figma and in code</caption>
        <thead>
          <tr className="border-b border-default text-left">
            <th scope="col" className="w-20 px-3 py-2 text-caption font-medium">Part</th>
            {sides.map((s) => <th key={s.id} scope="col" className="px-3 py-2 text-caption font-medium [overflow-wrap:anywhere]">{s.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {parts.map((p) => (
            <tr key={p.label} className="border-b border-default last:border-b-0">
              <th scope="row" className="px-3 text-left text-body font-medium">{p.label}</th>
              {sides.map((s) => (
                <td key={s.id} className="p-2">
                  {/* A white label is only readable on its own background. */}
                  <span className="flex items-center justify-center min-h-20 p-2 rounded-control bg-stage overflow-hidden" style={p.part === 'text' ? { backgroundColor: s.side.box.background } : undefined}>
                    {p.part ? <CodePreview box={s.side.box} scale={scale} part={p.part} picture={s.picture} /> : <Spacing box={s.side.box} scale={scale} />}
                  </span>
                  <Text variant="caption" tone="subtle" className="block pt-1 text-center">{detailOf(p, s.side)}</Text>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
