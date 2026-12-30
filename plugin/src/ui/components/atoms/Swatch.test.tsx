import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Swatch } from './Swatch';

const classOf = (color: string): string => (render(<Swatch color={color} />).container.firstElementChild as HTMLElement).className;

describe('Swatch', () => {
  it.each(['#111111', 'rgb(17, 24, 39)', '#1a1a1a'])('puts %s on a light rim, so that it does not look empty', (color) => {
    expect(classOf(color)).toContain('border-2');
  });

  it.each(['#0066ff', '#ffffff', 'transparent', 'not a colour'])('leaves %s with the usual border', (color) => {
    expect(classOf(color)).toContain('border-strong');
  });
});
