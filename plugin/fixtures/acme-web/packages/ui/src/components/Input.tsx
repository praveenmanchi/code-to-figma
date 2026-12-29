import { forwardRef } from 'react';
export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input(props, ref) {
  return <input ref={ref} className="h-11 px-3 rounded-lg border border-line bg-[var(--color-surface)]" {...props} />;
});
