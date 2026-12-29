// Shows a state without a pointer: ":hover" and the like become classes that can be put on the component.
import type { SpecState } from '../shared/spec';

/** Longest names first, so that ":focus" does not take a part of ":focus-visible". */
const PSEUDO: readonly (readonly [string, string])[] = [
  ['focus-visible', 'c2f-focus'], ['focus-within', 'c2f-focus'], ['focus', 'c2f-focus'], ['hover', 'c2f-hover'], ['active', 'c2f-active'],
];

/** Class names such as ".active\:bg-x" keep their escaped colon. */
export function forceableStates(css: string): string {
  return PSEUDO.reduce((text, [name, cls]) => text.replace(new RegExp(`(?<![\\\\:]):${name}(?![\\w-])`, 'g'), `.${cls}`), css);
}

/** Pressing with a mouse also hovers. */
const CLASSES: Partial<Record<SpecState, readonly string[]>> = {
  hover: ['c2f-hover'], pressed: ['c2f-hover', 'c2f-active'], focused: ['c2f-focus'],
};

const INTERACTIVE = 'button, a, input, select, textarea, [role="button"], [tabindex]';

/** The component itself and the control inside it, e.g. a button in a wrapper. */
export function forceState(root: Element, state: SpecState): void {
  const classes = CLASSES[state] ?? [];
  if (classes.length === 0) return;
  const control = root.matches(INTERACTIVE) ? null : root.querySelector(INTERACTIVE);
  [root, control].forEach((el) => el?.classList.add(...classes));
}
