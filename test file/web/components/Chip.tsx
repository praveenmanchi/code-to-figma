import type { ReactNode } from 'react';

export function Chip({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center h-8 px-3 rounded-[16px] bg-fill text-ink text-sm font-medium">{children}</span>;
}
