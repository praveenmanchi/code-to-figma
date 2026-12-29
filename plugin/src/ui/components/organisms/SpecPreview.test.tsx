import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { specBox } from '../../lib/specRender';
import { SpecPreview } from './SpecPreview';

const box = (width: number, label: string) => specBox([{ field: 'width', state: 'default', value: { type: 'number', value: width, unit: 'px' }, nodePath: '', nodeId: '' }], 'default', { label });
const draw = (width: number, label: string): HTMLElement => render(<SpecPreview box={box(width, label)} scale={2} />).container.firstElementChild as HTMLElement;

describe('SpecPreview', () => {
  it('is exactly as wide as the component, with the label only where it fits', () => {
    const square = draw(44, 'IconButton');
    expect([square.style.width, square.textContent]).toEqual(['88px', '']);
    expect(draw(200, 'Button').textContent).toBe('Button');
    expect(draw(80, 'PrimaryNavigationItem').querySelector('.truncate')).toHaveTextContent('PrimaryNavigationItem');
  });
});
