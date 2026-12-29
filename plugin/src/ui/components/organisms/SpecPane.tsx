// One side of the comparison: a large preview with its title and its values.
import { cn } from '../../lib/cn';
import type { SpecBox } from '../../lib/specRender';
import type { RenderState } from '../../render/renderer';
import type { SpecItem } from '../../workflow/types';
import { Swatch, Text } from '../atoms';
import { CodePreview } from './CodePreview';

export interface SpecPaneProps {
  title: string;
  subtitle: string;
  box: SpecBox;
  items: readonly SpecItem[];
  scale: number;
  /** The real component, when the box stands for code that was run. */
  picture?: RenderState;
  className?: string;
}

export function SpecPane({ title, subtitle, box, items, scale, picture, className }: SpecPaneProps): JSX.Element {
  return (
    <figure aria-label={`${title}, ${subtitle}`} className={cn('flex-1 min-w-0 flex flex-col rounded-card bg-subtle overflow-hidden', className)}>
      <figcaption className="flex flex-wrap justify-between gap-x-3 px-4 pt-3">
        <Text weight="medium">{title}</Text>
        <Text variant="caption" tone="subtle" className="leading-body">{subtitle}</Text>
      </figcaption>
      <div className="flex-1 flex items-center justify-center p-4 min-h-[220px] max-sm:min-h-[140px]"><CodePreview box={box} scale={scale} picture={picture} /></div>
      <dl className="flex flex-wrap gap-x-4 gap-y-1 px-4 pb-3">
        {items.map((i) => (
          <div key={i.label} className="flex items-center gap-1.5">
            <dt><Text variant="caption" tone="subtle">{i.label}</Text></dt>
            <dd className="flex items-center gap-1.5">
              {i.swatch && <Swatch color={i.swatch} className="w-3 h-3" />}
              <Text variant="caption" mono weight={i.differs ? 'medium' : 'regular'} tone={i.differs ? 'warning' : 'default'}>{i.text}</Text>
              {i.differs && <span className="sr-only">differs</span>}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
