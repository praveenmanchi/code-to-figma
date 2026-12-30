// Large drawings of a component from its measured values: Figma and code are drawn at the same scale.
import type { CSSProperties } from 'react';
import { fontStack, labelFit } from '../../lib/specRender';
import type { SpecBox } from '../../lib/specRender';

/** One layer of the drawing. */
export type SpecPart = 'shape' | 'border' | 'text';

export interface SpecPreviewProps {
  box: SpecBox;
  scale: number;
  /** Draws only this layer; the others keep their space. */
  part?: SpecPart;
  /** CSS colour: draws the edges and the label in it, without any fill. */
  outline?: string;
}

function paint(box: SpecBox, px: (n: number) => number, part: SpecPart | undefined, outline: string | undefined): CSSProperties {
  if (outline) return { color: outline, border: `1px solid ${outline}` };
  const width = box.borderColor && box.borderWidth > 0 ? px(box.borderWidth) : 0;
  const shows = (p: SpecPart): boolean => part === undefined || part === p;
  return {
    backgroundColor: shows('shape') ? box.background : undefined,
    color: shows('text') ? box.foreground : 'transparent',
    opacity: box.opacity,
    border: width > 0 ? `${width}px solid ${shows('border') ? box.borderColor : 'transparent'}` : undefined,
  };
}

export function SpecPreview({ box, scale, part, outline }: SpecPreviewProps): JSX.Element {
  const px = (n: number): number => Math.round(n * scale * 100) / 100;
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center shrink-0 overflow-hidden whitespace-nowrap forced-color-adjust-none"
      style={{
        height: px(box.height), width: px(box.width), borderRadius: px(box.radius),
        ...paint(box, px, part, outline),
        fontFamily: fontStack(box.fontFamily), fontSize: px(box.fontSize), fontWeight: box.fontWeight, lineHeight: 1,
      }}
    >
      {labelFit(box) !== 'none' && <span className={labelFit(box) === 'cut' ? 'min-w-0 truncate' : undefined}>{box.label}</span>}
    </span>
  );
}

/** Largest scale up to `max` at which every box fits the space. */
export function fitScale(boxes: readonly SpecBox[], max: number, space: { readonly width: number; readonly height: number }): number {
  return Math.min(max, ...boxes.flatMap((b) => [space.width / Math.max(1, b.width), space.height / Math.max(1, b.height)]));
}
