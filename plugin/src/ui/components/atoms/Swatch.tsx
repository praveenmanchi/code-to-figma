import { parseCssColor } from '../../../core/units/color';
import { srgbToLinear } from '../../../core/units/rgba';
import { cn } from '../../lib/cn';

export interface SwatchProps {
  /** CSS colour from the user's code or library, so it is the one style that cannot be a token. */
  color: string;
  className?: string;
}

/** Below this luminance a colour cannot be told from the panel, and the swatch looks empty. */
const DARK = 0.05;

function isDark(color: string): boolean {
  const c = parseCssColor(color);
  return c !== null && c.a > 0.5 && 0.2126 * srgbToLinear(c.r) + 0.7152 * srgbToLinear(c.g) + 0.0722 * srgbToLinear(c.b) < DARK;
}

/** A dark colour stands on a light rim, so that it reads as filled. High contrast mode must not repaint it: the colour is the content. */
export function Swatch({ color, className }: SwatchProps): JSX.Element {
  return <span aria-hidden="true" style={{ backgroundColor: color }} className={cn('inline-block w-4 h-4 shrink-0 rounded-checkbox forced-color-adjust-none', isDark(color) ? 'border-2 border-(--c2f-stage)' : 'border border-strong', className)} />;
}
