// The code of a component: a picture of the real one when it could be run, else the drawing from its values.
import type { CSSProperties } from 'react';
import type { SnapshotPart } from '../../../core/webrender/types';
import type { RenderState } from '../../render/renderer';
import { SpecPreview } from './SpecPreview';
import type { SpecPreviewProps } from './SpecPreview';

export interface CodePreviewProps extends SpecPreviewProps {
  picture?: RenderState;
}

export function CodePreview({ picture, ...drawing }: CodePreviewProps): JSX.Element {
  if (picture?.status !== 'ready') return <SpecPreview {...drawing} />;
  const { scale, outline } = drawing;
  const { width, height, pad, images } = picture.snapshot;
  const part: SnapshotPart = outline ? 'outline' : drawing.part ?? 'all';
  const image = `url("${images[part]}")`;
  const size = `${(Math.ceil(width) + 2 * pad) * scale}px ${(Math.ceil(height) + 2 * pad) * scale}px`;
  const style: CSSProperties = outline
    ? { backgroundColor: outline, maskImage: image, maskSize: size, maskRepeat: 'no-repeat', WebkitMaskImage: image, WebkitMaskSize: size, WebkitMaskRepeat: 'no-repeat' }
    : { backgroundImage: image, backgroundSize: size, backgroundRepeat: 'no-repeat' };
  return (
    <span aria-hidden="true" data-picture={part} className="relative inline-flex shrink-0" style={{ width: width * scale, height: height * scale }}>
      <span className="absolute" style={{ ...style, inset: -pad * scale }} />
    </span>
  );
}
