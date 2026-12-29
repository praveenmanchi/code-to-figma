// One answer to "does this mode match its code?", used wherever a mode is shown (pure).
import { plural } from '../lib/diffFormat';
import { matchStatus } from '../lib/matchStatus';
import type { MatchStatus } from '../lib/matchStatus';
import { realBox } from '../render/pictures';
import type { RenderState } from '../render/pictures';
import type { ModeColumn, SpecItem } from '../workflow/types';

const HEIGHT = 'Height';
const SLACK = 2;
const px = (n: number): string => String(Math.round(n * 10) / 10);

/** The real height when it is another one than in Figma and no compared value says so. */
export function hiddenHeight(column: ModeColumn, picture: RenderState | undefined): string | undefined {
  if (picture?.status !== 'ready' || Math.abs(picture.snapshot.height - column.figma.box.height) < SLACK) return undefined;
  return column.code.items.some((i) => i.label === HEIGHT && i.differs) ? undefined : px(picture.snapshot.height);
}

export const RUNNING: MatchStatus = { tone: 'subtle', text: 'Running the code…', short: 'Running…' };

export function columnStatus(column: ModeColumn, picture: RenderState | undefined): MatchStatus {
  if (column.differs > 0) {
    const text = `${plural(column.differs, 'difference')}${hiddenHeight(column, picture) ? ', height differs' : ''}`;
    return { tone: 'warning', text, short: text };
  }
  if (picture?.status === 'loading') return RUNNING;
  return matchStatus({ figma: column.figma.box, code: realBox(column.code.box, picture), notInCode: column.notInCode, measured: picture?.status === 'ready' }, 'now');
}

/** The values of the code, with the height the component really has when it was run. */
export function codeItems(column: ModeColumn, picture: RenderState | undefined): readonly SpecItem[] {
  const { items } = column.code;
  if (picture?.status !== 'ready') return items;
  const { height } = picture.snapshot;
  const differs = Math.abs(height - column.figma.box.height) >= SLACK;
  const set = items.find((i) => i.label === HEIGHT);
  if (!set) return differs ? [...items, { label: HEIGHT, text: `${px(height)} when run`, differs }] : items;
  if (Math.abs(parseFloat(set.text) - height) < SLACK) return items;
  return items.map((i) => (i === set ? { ...i, text: `${i.text} in code, ${px(height)} when run`, differs: differs || i.differs } : i));
}

export const missingVariantText = (name: string, missing: readonly string[]): string => `The ${name} code has no ${missing.join(', ')} variant, so its default is shown.`;
