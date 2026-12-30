import { useRef } from 'react';
import type { PointerEvent } from 'react';

/** Corner grip: Figma gives plugin windows no resize control of their own. SizeButton does the same without dragging. */
export function ResizeHandle({ onResize }: { onResize: (width: number, height: number) => void }): JSX.Element {
  const offset = useRef<{ readonly x: number; readonly y: number }>();
  const start = (e: PointerEvent<HTMLDivElement>): void => {
    e.currentTarget.setPointerCapture(e.pointerId);
    offset.current = { x: window.innerWidth - e.clientX, y: window.innerHeight - e.clientY };
  };
  const move = (e: PointerEvent<HTMLDivElement>): void => {
    if (offset.current) onResize(Math.round(e.clientX + offset.current.x), Math.round(e.clientY + offset.current.y));
  };
  const end = (): void => { offset.current = undefined; };
  return (
    <div
      data-testid="resize-handle" title="Drag to resize" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={end}
      // In a small window the corner of the main button is under it, so that part is cut out.
      className="fixed bottom-0 right-0 z-30 w-6 h-6 flex items-end justify-end max-sm:[clip-path:polygon(8px_0,100%_0,100%_100%,0_100%,0_12px,8px_12px)] cursor-nwse-resize touch-none text-muted opacity-60 hover:opacity-100"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M14 6 6 14M14 11l-3 3" stroke="currentColor" strokeLinecap="round" /></svg>
    </div>
  );
}
