import type { ReactNode } from 'react';

export function Card({ children }: { children: ReactNode }) {
  return <div className="px-6 py-6 rounded-[12px] bg-surface text-ink text-base font-semibold">{children}</div>;
}
