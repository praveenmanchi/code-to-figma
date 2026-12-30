// The title of a screen takes the keyboard focus when the screen opens, so that keyboard and screen reader users start there.

/** Spread on the h1 of every screen. */
export const SCREEN_TITLE = { tabIndex: -1, 'data-screen-title': '' } as const;

/** The title has the focus in a window that is in use, so it is being read. */
export const titleIsRead = (): boolean => document.hasFocus() && document.activeElement?.matches('[data-screen-title]') === true;

export function focusScreenTitle(root: ParentNode = document): void {
  root.querySelector<HTMLElement>('[data-screen-title]')?.focus({ preventScroll: true });
}
