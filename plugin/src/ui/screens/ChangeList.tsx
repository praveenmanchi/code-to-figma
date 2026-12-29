import { LineIcon, Text, ValueText } from '../components';
import type { ShownValue, VariableEdit } from '../workflow/types';

const Value = ({ value, tone }: { value?: ShownValue; tone?: 'muted' }) => <ValueText text={value ? value.name ?? value.text : 'Not set'} swatch={value?.swatch} tone={tone} />;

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
            <Text variant="code" truncate title={e.slot.name} className="sm:flex-1">{e.slot.name}</Text>
            <Text tone="subtle" className="sm:w-20 shrink-0" truncate>{e.modeName}</Text>
          </span>
          <span className="flex-1 min-w-0 flex items-center gap-2 max-sm:flex-none max-sm:max-w-[55%] max-sm:flex-wrap max-sm:justify-end">
            <Value value={e.before} tone="muted" />
            <LineIcon name="arrow-right" size={12} className="text-muted" />
            <Value value={e.after} />
          </span>
        </li>
      ))}
    </ul>
  );
}
