import { describe, expect, it } from 'vitest';
import { isNamed, newVariableName } from './naming';

describe('variable names', () => {
  it('keep variants apart in any script', () => {
    const name = (size: string) => newVariableName({ componentName: '按钮', fieldSlug: 'bg', state: 'pressed', variant: { Size: size } });
    expect(name('中')).toBe('按钮/中/bg/pressed');
    expect(name('小')).not.toBe(name('中'));
  });
  it.each([['a/bg', true], ['A/Bg', true], ['a/bg-2', true], ['a/bg-x', false], ['a/bg-', false], ['a/bgs', false]])('%s stands for a/bg: %s', (name, expected) => {
    expect(isNamed(name, 'a/bg')).toBe(expected);
  });
});
