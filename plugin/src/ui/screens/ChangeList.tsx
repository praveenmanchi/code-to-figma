import { EndText, LineIcon, Text, textVariants, ValueText } from '../components';
import { useViewSize } from '../hooks/useViewSize';
import { cn } from '../lib/cn';
import type { ShownValue, VariableEdit } from '../workflow/types';

const Value = ({ value, tone }: { value?: ShownValue; tone?: 'muted' }) => <ValueText text={value ? value.name ?? value.text : 'Not set'} swatch={value?.swatch} tone={tone} />;

/** Wraps in a small window; else one line that keeps its end, which tells the names apart. */
function Name({ text }: { text: string }) {
  const small = useViewSize() === 'S';
  if (small) return <Text variant="code" className="[overflow-wrap:anywhere]">{text}</Text>;
  return <EndText text={text} className={cn(textVariants({ variant: 'code' }), 'flex-1')} />;
}

export interface ChangeListProps {
  edits: readonly VariableEdit[];
  label: string;
}

/** Variable, mode, and old → new value. */
export function ChangeList({ edits, label }: ChangeListProps): JSX.Element {
  return (
    <ul aria-label={label}>
      {edits.map((e) => (
        <li key={e.key} className="flex items-center gap-3 px-4 py-2.5 border-b border-default last:border-b-0">
          <span className="flex-1 min-w-0 flex items-center gap-3 max-sm:flex-col max-sm:items-start max-sm:gap-0">
            <Name text={e.slot.name} />
            <Text tone="subtle" className="sm:w-20 shrink-0" truncate>{e.modeName}</Text>
          </span>
          <span className="flex-1 min-w-0 flex items-center gap-2 max-sm:flex-none max-sm:max-w-[55%] max-sm:flex-col max-sm:items-end max-sm:gap-0.5">
            <Value value={e.before} tone="muted" />
            <span className="min-w-0 flex items-center gap-2">
              <LineIcon name="arrow-right" size={12} className="text-muted" />
              <Value value={e.after} />
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
