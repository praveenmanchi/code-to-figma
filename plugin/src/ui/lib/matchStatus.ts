// What to say about a drawing of Figma next to one of the code, once all compared values match (pure).
import type { SpecBox } from './specRender';

export interface MatchStatus {
  readonly tone: 'success' | 'warning' | 'subtle';
  readonly text: string;
}

export interface Matched {
  readonly figma: SpecBox;
  readonly code: SpecBox;
  /** Values Figma has and the code does not. */
  readonly notInCode: readonly string[];
}

/** Heights are worked out from the padding and text when they are not set, so a pixel says nothing. */
const HEIGHT_SLACK = 2;

export function matchStatus({ figma, code, notInCode }: Matched, when: 'now' | 'after'): MatchStatus {
  if (Math.abs(figma.height - code.height) >= HEIGHT_SLACK) return { tone: 'warning', text: 'Values match, but the height may differ' };
  const matches = when === 'after' ? 'Will match' : 'Matches';
  return notInCode.length > 0 ? { tone: 'subtle', text: `${matches} the values found in code` } : { tone: 'success', text: `${matches} code` };
}
