// A component in Figma or in code: a picture of the real one when there is one, else the drawing from its values.
import type { CSSProperties } from 'react';
import type { SnapshotPart } from '../../../core/webrender/types';
import type { PictureState } from '../../render/picture';
import { SpecPreview } from './SpecPreview';
import type { SpecPreviewProps } from './SpecPreview';

export interface CodePreviewProps extends SpecPreviewProps {
  picture?: PictureState;
}

export function CodePreview({ picture, ...drawing }: CodePreviewProps): JSX.Element {
  if (picture?.status !== 'ready') return <SpecPreview {...drawing} />;
  const { scale, outline } = drawing;
  const part: SnapshotPart = outline ? 'outline' : drawing.part ?? 'all';
  const { width, height, pad, images, bounds } = picture.snapshot;
  const source = images[part];
  if (!source) return <SpecPreview {...drawing} />;
  const image = `url("${source}")`;
  const area = bounds ?? { left: -pad, top: -pad, width: Math.ceil(width) + 2 * pad, height: Math.ceil(height) + 2 * pad };
  const size = `${area.width * scale}px ${area.height * scale}px`;
  const style: CSSProperties = outline
    ? { backgroundColor: outline, maskImage: image, maskSize: size, maskRepeat: 'no-repeat', WebkitMaskImage: image, WebkitMaskSize: size, WebkitMaskRepeat: 'no-repeat' }
    : { backgroundImage: image, backgroundSize: size, backgroundRepeat: 'no-repeat' };
  return (
    <span aria-hidden="true" data-picture={part} className="relative inline-flex shrink-0 forced-color-adjust-none" style={{ width: width * scale, height: height * scale }}>
      <span className="absolute" style={{ ...style, left: area.left * scale, top: area.top * scale, width: area.width * scale, height: area.height * scale }} />
    </span>
  );
}
