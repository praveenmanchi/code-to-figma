import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MiddleText } from '.';
import { splitName } from './MiddleText';

describe('splitName', () => {
  it.each([
    ['AcmeButton.swift', 'AcmeButt', 'on.swift'],
    ['btn_primary.xml', 'btn_prima', 'ry.xml'],
    ['Chip.tsx', 'Ch', 'ip.tsx'],
    ['Makefile', 'Makefi', 'le'],
    ['a.swift', 'a', '.swift'],
    ['.env', '', '.env'],
  ])('keeps the extension and the letters before it: %s', (text, start, end) => {
    expect(splitName(text)).toEqual({ start, end });
  });
});

describe('MiddleText', () => {
  it('is shortened between the start and the end, and holds the whole name', () => {
    render(<p data-testid="cell"><MiddleText text="AcmeButton.swift" /></p>);
    expect(screen.getByTestId('cell')).toHaveTextContent(/^AcmeButton\.swift$/);
    expect(screen.getByText('AcmeButt')).toHaveClass('truncate');
    expect(screen.getByText('on.swift')).toHaveClass('shrink-0');
  });
});
