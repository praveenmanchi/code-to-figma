import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface KeyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** The one thing to do next. */
  primary?: boolean;
  icon?: ReactNode;
}

/** Button of the Start banner, shaped like a key. Its looks are in styles/cobalt.css. */
export function KeyButton({ primary = false, icon, className, children, type = 'button', ...rest }: KeyButtonProps): JSX.Element {
  return <button type={type} {...rest} className={cn('key', primary && 'key-primary', className)}>{icon}{children}</button>;
}
