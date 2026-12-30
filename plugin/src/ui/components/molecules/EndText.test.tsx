import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EndText } from './EndText';
import { ValueText } from './ValueText';

const NAME = 'theme/component/surface/interactive/emphasis/412';

describe('EndText', () => {
  it('is shortened after its first letters, so it starts at the left edge and keeps its end', () => {
    render(<EndText text={NAME} />);
    const [whole, start, end] = [...screen.getByTitle(NAME).children];
    expect(start).toHaveTextContent(/^the$/);
    expect(start).toHaveClass('shrink-0');
    expect(end).toHaveTextContent(/^me\/component\/surface\/interactive\/emphasis\/412$/);
    expect(end).toHaveClass('truncate', '[direction:rtl]');
    expect(end.firstElementChild).toHaveAttribute('dir', 'ltr');
    expect(whole).toHaveTextContent(NAME);
  });

  it('is read out in one piece', () => {
    render(<EndText text={NAME} />);
    expect(screen.getByText(NAME)).toHaveClass('sr-only');
    expect([...screen.getByTitle(NAME).children].map((c) => c.getAttribute('aria-hidden'))).toEqual([null, 'true', 'true']);
  });
});

describe('ValueText', () => {
  it('keeps the end of a variable name but the start of a plain value', () => {
    render(<><ValueText text={NAME} /><ValueText text="Inter Display" /></>);
    expect(screen.getByTitle(NAME).lastElementChild).toHaveClass('[direction:rtl]');
    expect(screen.getByTitle('Inter Display')).toHaveClass('truncate');
    expect(screen.getByTitle('Inter Display')).not.toHaveClass('[direction:rtl]');
  });
});
