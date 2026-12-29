// What to say about Figma next to the code, once all compared values match (pure).
import type { SpecBox } from './specRender';

export interface MatchStatus {
  readonly tone: 'success' | 'warning' | 'subtle';
  readonly text: string;
  /** For badges and small cards. */
  readonly short: string;
}

export interface Matched {
  readonly figma: SpecBox;
  readonly code: SpecBox;
  /** Values Figma has and the code does not. */
  readonly notInCode: readonly string[];
  /** The code was run, so its height is known and not worked out from its values. */
  readonly measured?: boolean;
}

/** Heights are worked out from the padding and text when they are not set, so a pixel says nothing. */
const HEIGHT_SLACK = 2;
const px = (n: number): string => String(Math.round(n * 10) / 10);

export function matchStatus({ figma, code, notInCode, measured = false }: Matched, when: 'now' | 'after'): MatchStatus {
  if (Math.abs(figma.height - code.height) >= HEIGHT_SLACK) {
    return measured
      ? { tone: 'warning', text: `Height differs: ${px(figma.height)} in Figma, ${px(code.height)} when run`, short: 'Height differs' }
      : { tone: 'warning', text: 'Values match, but the height may differ', short: 'Height may differ' };
  }
  const matches = when === 'after' ? 'Will match' : 'Matches';
  return notInCode.length > 0
    ? { tone: 'subtle', text: `${matches} the values found in code`, short: `${matches} values found` }
    : { tone: 'success', text: `${matches} code`, short: `${matches} code` };
}
