import { cva } from 'class-variance-authority';
import { useId } from 'react';
import { cn } from '../../lib/cn';

/** checked=true|false, plus a mixed (indeterminate) state for select-all. */
const box = cva('w-4 h-4 rounded-checkbox border inline-flex items-center justify-center shrink-0 disabled:opacity-55 disabled:cursor-not-allowed', {
  variants: { filled: { true: 'bg-strong border-transparent', false: 'bg-surface border-strong hover:border-hover' } },
});

export type CheckboxValue = boolean | 'mixed';

export interface CheckboxProps {
  /** `'mixed'` renders a dash and announces aria-checked="mixed"; clicking it selects (onChange(true)). */
  checked: CheckboxValue;
  onChange: (next: boolean) => void;
  /** Accessible name (required: the box has no visible text). */
  label: string;
  disabled?: boolean;
  /** Accessible description, e.g. why the box is disabled; also shown as a tooltip. */
  description?: string;
  className?: string;
}

function Mark({ checked }: { checked: CheckboxValue }) {
  if (checked === false) return null;
  const d = checked === 'mixed' ? 'M3 6h6' : 'M2.5 6.5l2.2 2.2L9.5 3.8';
  return (
    <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true">
      <path d={d} stroke="currentColor" className="text-on-strong" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Checkbox({ checked, onChange, label, disabled, description, className }: CheckboxProps): JSX.Element {
  const descriptionId = useId();
  return (
    <>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={label}
        aria-describedby={description ? descriptionId : undefined}
        title={description}
        disabled={disabled}
        onClick={() => onChange(checked !== true)}
        className={cn(box({ filled: checked !== false }), className)}
      >
        <Mark checked={checked} />
      </button>
      {description && <span id={descriptionId} className="sr-only">{description}</span>}
    </>
  );
}
