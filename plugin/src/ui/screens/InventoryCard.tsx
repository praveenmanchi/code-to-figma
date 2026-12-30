// Every variable of the component: used in Figma, missing in Figma, and not found in code.
import { useId, useState } from 'react';
import { cn } from '../lib/cn';
import { Badge, Card, CardHeader, CardNote, Disclosure, SegmentedControl, Text, ValueText } from '../components';
import type { Inventory, InventoryGroup, InventoryItem, InventoryValue, ModeColumn } from '../workflow/types';
import { variantsText } from '../workflow/variables/variantsText';

type Group = InventoryGroup;

export const GROUPS: Readonly<Record<Group, { readonly label: string; readonly short: string; readonly hint: string; readonly none: string }>> = {
  used: { label: 'Used in Figma', short: 'Used', hint: 'Variables the Figma component uses, next to the code value.', none: 'The Figma component uses no variable that has a value in code.' },
  missing: { label: 'Missing in Figma', short: 'Missing', hint: 'The code sets these values, but the Figma layer has no variable for them yet.', none: 'Every value in code has a variable in Figma.' },
  notInCode: { label: 'Not found in code', short: 'Not in code', hint: 'The Figma component uses these variables, but no value was found in your code.', none: 'Every variable in Figma has a value in code.' },
};
const ORDER: readonly Group[] = ['used', 'missing', 'notInCode'];

function Value({ value }: { value: InventoryValue }) {
  const { shown, code, status, edited, changedIn, left } = value;
  const token = code?.token && <Text variant="caption" mono tone="subtle" className="[overflow-wrap:anywhere]">{code.token}</Text>;
  if (!shown && !code) return <Text tone="muted">None</Text>;
  if (!shown && code) return <span className="min-w-0 flex flex-col items-start gap-0.5"><ValueText text={code.text} swatch={code.swatch} />{token}</span>;
  return (
    <span className="min-w-0 flex flex-col items-start gap-0.5">
      {shown && <ValueText text={shown.name ?? shown.text} swatch={shown.swatch} />}
      {edited && <Text variant="caption" tone="edited">{changedIn ? `Changed in ${changedIn}` : 'Changed'}</Text>}
      {left && <Text variant="caption" tone="warning">{left}</Text>}
      {code && !left && <Text variant="caption" tone={status === 'differs' ? 'warning' : 'subtle'} className="[overflow-wrap:anywhere]">{status === 'match' ? 'Same in code' : `Code: ${code.text}`}</Text>}
      {!left && token}
      {!code && <Text variant="caption" tone="subtle">{value.noVariant ? 'Variant not in code' : 'Not in code'}</Text>}
    </span>
  );
}

function Name({ item, group, total }: { item: InventoryItem; group: Group; total: number }) {
  return (
    <span className="min-w-0 flex flex-col items-start gap-0.5">
      <Text weight="medium">{item.uses.join(', ')}</Text>
      <Text variant="caption" mono tone="subtle" className="[overflow-wrap:anywhere]">{group === 'missing' && !item.note ? `Suggested name: ${item.name}` : item.name}</Text>
      {item.variants.length > 0 && <Text variant="caption" tone="subtle">{variantsText(item.variants, total)}</Text>}
      {item.suggestion && <Badge tone="blue" className="max-w-full whitespace-normal [overflow-wrap:anywhere]">{`${item.suggestion} has this value`}</Badge>}
      {item.settled && !item.note && <Badge tone="purple">Will be added</Badge>}
      {item.note && <Text variant="caption" tone="subtle">{item.note}</Text>}
    </span>
  );
}

interface ListProps {
  items: readonly InventoryItem[];
  group: Group;
  columns: readonly ModeColumn[];
  /** Number of variants of the component. */
  total: number;
}

function Table({ items, group, columns, total }: ListProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full table-fixed" style={{ minWidth: 190 + columns.length * 120 }}>
        <thead className="text-left">
          <tr>
            <th scope="col" className="w-[26%] pl-4 py-2.5"><Text weight="medium">Used for</Text></th>
            {columns.map((c) => <th key={c.id} scope="col" className="px-1.5 last:pr-4 py-2.5"><Text weight="medium">{c.modeName}</Text></th>)}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.key} className="border-t border-default align-top">
              <th scope="row" className="pl-4 pr-3 py-2.5 text-left font-normal"><Name item={item} group={group} total={total} /></th>
              {item.values.map((v, i) => <td key={columns[i].id} className="px-1.5 last:pr-4 py-2.5"><Value value={v} /></td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Stack({ items, group, columns, total }: ListProps) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.key} className="flex flex-col gap-2 p-4 border-b border-default last:border-b-0">
          <Name item={item} group={group} total={total} />
          <dl className="flex flex-col gap-1.5">
            {item.values.map((v, i) => (
              <div key={columns[i].id} className="flex gap-3">
                <dt className="w-24 shrink-0"><Text tone="subtle">{columns[i].modeName}</Text></dt>
                <dd className="flex-1 min-w-0"><Value value={v} /></dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ul>
  );
}

/** Without those that need nothing more. */
const openCount = (items: readonly InventoryItem[]): number => items.filter((i) => !i.settled).length;
/** What is left to do comes first. */
const inOrder = (items: readonly InventoryItem[]): readonly InventoryItem[] => [...items.filter((i) => !i.settled), ...items.filter((i) => i.settled)];

function countsText({ used, missing, notInCode }: Inventory): string {
  const added = missing.filter((i) => i.settled && !i.note).length;
  return `${used.length} used, ${openCount(missing)} missing, ${added > 0 ? `${added} to be added, ` : ''}${notInCode.length} not in code`;
}

interface HeaderProps {
  inventory: Inventory;
  open: boolean;
  onToggle: () => void;
  /** Id of the list. */
  controls: string;
}

/** In a narrow window the list is long, and most of it is in the table above, so it opens on demand. */
function FoldedHeader({ inventory, ...fold }: HeaderProps) {
  return (
    <h2>
      <Disclosure {...fold}>
        <span className="flex-1 min-w-0 flex flex-col">
          <Text weight="medium">All variables</Text>
          <Text variant="caption" tone="subtle">{countsText(inventory)}</Text>
        </span>
      </Disclosure>
    </h2>
  );
}

export interface InventoryCardProps {
  inventory: Inventory;
  columns: readonly ModeColumn[];
  small: boolean;
  /** There are unsaved changes; the values include them. */
  changed: boolean;
}

export function InventoryCard({ inventory, columns, small, changed }: InventoryCardProps): JSX.Element {
  const [chosen, setChosen] = useState<Group>();
  const [open, setOpen] = useState(false);
  const listId = useId();
  // Opened on demand it starts with what the table does not show well.
  const group = chosen ?? (small && inventory.missing.length > 0 ? 'missing' : 'used');
  const items = inOrder(inventory[group]);
  const List = small ? Stack : Table;
  const options = ORDER.map((g) => ({ value: g, label: small ? GROUPS[g].short : GROUPS[g].label, badge: <Badge tone={g === 'missing' && openCount(inventory[g]) > 0 ? 'amber' : 'neutral'}>{openCount(inventory[g])}</Badge> }));
  return (
    <Card label="All variables of this component" className="shrink-0">
      {small ? <FoldedHeader inventory={inventory} open={open} onToggle={() => setOpen(!open)} controls={listId} /> : <CardHeader title="All variables of this component" />}
      {(open || !small) && (
        <div id={listId}>
          <div className={cn('flex flex-col gap-2 p-4 border-b border-default', small && 'border-t')}>
            <SegmentedControl label="Variables to list" value={group} onChange={setChosen} options={options} className={small ? 'flex overflow-x-auto' : 'self-start'} />
            <Text tone="subtle">{`${GROUPS[group].hint} All variants and states are included, ${changed ? 'with your changes' : 'as they are in Figma now'}.`}</Text>
          </div>
          {items.length > 0 ? <List items={items} group={group} columns={columns} total={inventory.variants} /> : <CardNote>{GROUPS[group].none}</CardNote>}
        </div>
      )}
    </Card>
  );
}
