// @vitest-environment node
// High contrast mode removes background colours, so what the keyboard is on needs a mark of its own. Read from the file: jsdom
// does not know forced colours.
import { describe, expect, it } from 'vitest';

type ReadFileSync = (path: URL, encoding: 'utf8') => string;
const NODE_FS: string = 'node:fs';
const { readFileSync } = (await import(/* @vite-ignore */ NODE_FS)) as { readFileSync: ReadFileSync };
const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8');
const forced = css.slice(css.indexOf('@media (forced-colors: active)'), css.indexOf('@media (prefers-reduced-motion'));
const ruleFor = (selector: string): string => forced.split('\n').find((l) => l.trim().startsWith(selector)) ?? '';

describe('lists in forced colours', () => {
  it('outline the row that Enter picks', () => {
    expect(ruleFor('[role="option"][data-active]')).toMatch(/outline: 2px solid Highlight; outline-offset: -2px/);
  });

  it('do not fill the row in use, which has a check', () => {
    expect(forced).not.toContain('[role="option"][aria-selected');
  });
});
