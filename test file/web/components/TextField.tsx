import type { InputHTMLAttributes } from 'react';

export function TextField(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input className="h-11 px-3 rounded-[8px] border border-line bg-surface text-ink text-base font-normal" {...props} />;
}
