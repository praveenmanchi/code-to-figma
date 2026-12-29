// Regression tests for review findings 6 (em resolves against the element font-size) and 9/37 (one weight table).
import { describe, expect, it } from 'vitest';
import { extractSpec } from './index';
import { FONT_WEIGHTS } from './props';
import { weightOf } from './swiftValues';
import { comp, find, numOf } from './testUtils';

function css(content: string): ReturnType<typeof extractSpec> {
  const sheet = { path: 'src/Btn.module.css', content };
  const file = { path: 'src/Btn.tsx', content: `import s from './Btn.module.css';\nexport const Btn = () => <button className={s.btn} />;` };
  return extractSpec(comp('Btn', 'web', 'react', file.path), file, [], [file, sheet]);
}

describe('finding 6 — CSS em', () => {
  it('resolves em against the element font-size, not 16', () => {
    const s = css('.btn { font-size: 14px; line-height: 1.5em; padding: 0.5em; }');
    expect(numOf(find(s, 'line-height'))).toBe(21);
    expect(numOf(find(s, 'padding-y'))).toBe(7);
    expect(numOf(find(s, 'padding-x'))).toBe(7);
    expect(find(s, 'line-height')?.confidence).toBe(1);
  });

  it('falls back to 16 with lower confidence when no font-size is known', () => {
    const s = css('.btn { padding: 0.5em; }');
    expect(numOf(find(s, 'padding-y'))).toBe(8);
    expect(find(s, 'padding-y')?.confidence).toBeLessThan(1);
  });
});

describe('findings 9 / 37 — font-weight keywords', () => {
  it('code keywords use the canonical table (heavy 800, ultralight 200, black 900)', () => {
    expect(FONT_WEIGHTS.heavy).toBe(800);
    expect(FONT_WEIGHTS.ultralight).toBe(200);
    expect(weightOf('.heavy')).toBe(800);
    expect(weightOf('.ultraLight')).toBe(200);
    expect(weightOf('Font.Weight.black')).toBe(900);
  });
});
