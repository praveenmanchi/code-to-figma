import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Header } from './Header';
import { ResizeHandle } from './ResizeHandle';

const WIDTH = window.innerWidth;
const resize = (width: number): void => act(() => {
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: width });
  window.dispatchEvent(new Event('resize'));
});
afterEach(() => resize(WIDTH));

const nothing = (): void => undefined;
const header = (onSize?: (width: number, height: number) => void): JSX.Element => <Header onStep={nothing} onHome={nothing} onSettings={nothing} onHelp={nothing} onSize={onSize} />;

describe('Header', () => {
  it('names the logo button with its visible text', () => {
    render(header());
    const logo = screen.getByRole('button', { name: 'Code to Figma, start' });
    expect(logo).not.toHaveAttribute('aria-label');
    expect(logo).toHaveTextContent('Code →');
  });

  it('has no size control where the window has one of its own', () => {
    render(header());
    expect(screen.queryByRole('button', { name: /^Window size/ })).toBeNull();
  });

  it('steps through the three window sizes', () => {
    const onSize = vi.fn();
    render(header(onSize));
    const press = (width: number, name: string): void => {
      resize(width);
      fireEvent.click(screen.getByRole('button', { name }));
    };
    press(400, 'Window size: compact. Make it medium');
    press(800, 'Window size: medium. Make it large');
    press(1280, 'Window size: large. Make it compact');
    expect(onSize.mock.calls.map(([width]) => width)).toEqual([800, 1280, 400]);
    expect(onSize.mock.calls.every(([, height]) => height >= 480 && height <= 1200)).toBe(true);
  });
});

describe('the grip', () => {
  it.each(['pointercancel', 'lostpointercapture'])('lets go after %s', (end) => {
    const onResize = vi.fn();
    render(<ResizeHandle onResize={onResize} />);
    const grip = screen.getByTestId('resize-handle');
    grip.setPointerCapture = vi.fn();
    const at = (type: string, x: number): unknown => fireEvent(grip, new MouseEvent(type, { bubbles: true, clientX: x, clientY: x }));
    at('pointerdown', 700);
    at(end, 700);
    at('pointermove', 720);
    expect(onResize).not.toHaveBeenCalled();
    expect(grip).toHaveClass('w-6', 'h-6');
  });
});
