import type { ReactNode } from 'react';
import { LineIcon } from '../atoms';

/** The way back, above the title of a screen. */
export function BackLink({ onClick, children }: { onClick: () => void; children: ReactNode }): JSX.Element {
  return (
    <button type="button" onClick={onClick} className="self-start min-h-6 flex items-center gap-1.5 text-body text-subtle hover:text-default">
      <LineIcon name="arrow-right" className="rotate-180" />{children}
    </button>
  );
}
