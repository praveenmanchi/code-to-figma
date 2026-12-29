import type { ReactNode } from 'react';

export function Badge({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center h-6 px-2 rounded-[12px] bg-success text-white text-xs font-semibold">{children}</span>;
}
