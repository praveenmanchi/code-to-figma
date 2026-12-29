// Shows a state without a pointer: ":hover" and the like become classes that can be put on the component.
import type { SpecState } from '../shared/spec';

/** Longest names first, so that ":focus" does not take a part of ":focus-visible". */
const PSEUDO: readonly (readonly [string, string])[] = [
  ['focus-visible', 'c2f-focus'], ['focus-within', 'c2f-within'], ['focus', 'c2f-focus'], ['hover', 'c2f-hover'], ['active', 'c2f-active'],
];

/** Class names such as ".active\:bg-x" keep their escaped colon. */
export function forceableStates(css: string): string {
  return PSEUDO.reduce((text, [name, cls]) => text.replace(new RegExp(`(?<![\\\\:]):${name}(?![\\w-])`, 'g'), `.${cls}`), css);
}

/** In a browser a hovered or pressed element passes the state on to everything around it; focus only shows as ":focus-within". */
const CLASSES: Partial<Record<SpecState, { readonly control: readonly string[]; readonly around: readonly string[] }>> = {
  hover: { control: ['c2f-hover'], around: ['c2f-hover'] },
  // Pressing with a mouse also hovers.
  pressed: { control: ['c2f-hover', 'c2f-active'], around: ['c2f-hover', 'c2f-active'] },
  focused: { control: ['c2f-focus', 'c2f-within'], around: ['c2f-within'] },
};

const INTERACTIVE = 'button, a, input:not([type="hidden"]), select, textarea, [role="button"], [tabindex]';

/** The element that has the state: the component itself, or the control inside it. */
function controlOf(root: Element): Element {
  return root.matches(INTERACTIVE) ? root : root.querySelector(INTERACTIVE) ?? root;
}

function ancestors(from: Element, root: Element): Element[] {
  return from === root || !from.parentElement ? [] : [from.parentElement, ...ancestors(from.parentElement, root)];
}

export function forceState(root: Element, state: SpecState): void {
  const classes = CLASSES[state];
  if (!classes) return;
  const control = controlOf(root);
  control.classList.add(...classes.control);
  ancestors(control, root).forEach((el) => el.classList.add(...classes.around));
}
