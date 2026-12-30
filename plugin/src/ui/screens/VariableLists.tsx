// The component's variables: a table with a column per mode, or one mode at a time in a narrow window.
import { Fragment, useId } from 'react';
import { Badge, Card, CardHeader, Text, ValueText } from '../components';
import { needKey } from '../workflow/variables/clashes';
import { hasNoLayer } from '../workflow/variables/layerValue';
import type { ModeColumn, VariableCell, VariableRow, VariablesApi, VariablesView } from '../workflow/types';
import { VariableCellButton } from './VariableCellButton';

export interface VariableListProps {
  api: VariablesApi;
  view: VariablesView;
  onSettings: () => void;
}

const noteTone = (cell: VariableCell) => (cell.status === 'differs' ? 'warning' as const : cell.edited ? 'edited' as const : 'subtle' as const);

/** A long name breaks after a slash first, and inside a word only when there is no other way. */
function BreakName({ name }: { name: string }) {
  return <>{name.split(/(?<=\/)/).map((part, i) => <Fragment key={i}>{i > 0 && <wbr />}{part}</Fragment>)}</>;
}

function RowName({ row }: { row: VariableRow }) {
  return (
    <span className="min-w-0 flex flex-col items-start gap-0.5">
      <Text weight="medium">{row.label}</Text>
      <Text variant="caption" mono tone="subtle" className="[overflow-wrap:anywhere]"><BreakName name={row.slot.name} /></Text>
      {row.slot.kind === 'new' && (row.cells.some((c) => c.edited) ? <Badge tone="purple">New variable</Badge> : <Badge>No variable yet</Badge>)}
      {hasNoLayer(row.slot) && <Text variant="caption" tone="subtle">No Figma layer uses it yet</Text>}
    </span>
  );
}

function Cell({ api, row, cell, column, onSettings }: { api: VariablesApi; row: VariableRow; cell: VariableCell; column: ModeColumn; onSettings: () => void }) {
  const noteId = useId();
  const shared = api.coverage()?.needs[needKey(row, cell)];
  return (
    <div className="flex flex-col gap-1">
      <VariableCellButton api={api} row={row} cell={cell} modeName={column.modeName} onSettings={onSettings} describedBy={noteId} />
      <span id={noteId} className="flex flex-col">
        <Text variant="caption" tone={noteTone(cell)}>{cell.note}</Text>
        {shared && <Text variant="caption" tone="subtle">{shared.text}</Text>}
      </span>
    </div>
  );
}

export function VariableTable({ api, view, onSettings }: VariableListProps): JSX.Element {
  return (
    <Card className="shrink-0 overflow-x-auto">
      <table className="w-full table-fixed" style={{ minWidth: 150 + view.columns.length * 145 }}>
        <thead className="text-left">
          <tr>
            <th scope="col" className="w-[21%] max-lg:w-[22%] pl-4 py-2.5 align-top font-normal"><Text as="div" weight="medium">Component variable</Text><Text variant="caption" tone="subtle">{api.collectionName} collection</Text></th>
            {view.columns.map((c) => (
              <th key={c.id} scope="col" className="px-1.5 last:pr-4 max-lg:last:pr-2.5 py-2.5 align-top font-normal"><Text as="div" weight="medium">{c.modeName}</Text><Text variant="caption" mono tone="subtle" className="[overflow-wrap:anywhere]">{c.fileName}</Text>{c.modeText !== `${c.modeName} mode` && <Text as="div" variant="caption" tone="subtle">{c.modeText}</Text>}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {view.rows.map((row) => (
            <tr key={row.key} className="border-t border-default align-top">
              <th scope="row" className="pl-4 py-2.5 text-left font-normal"><RowName row={row} /></th>
              {row.cells.map((cell, i) => <td key={cell.columnId} className="px-1.5 last:pr-4 max-lg:last:pr-2.5 py-2.5"><Cell api={api} row={row} cell={cell} column={view.columns[i]} onSettings={onSettings} /></td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

const shortNote = (cell: VariableCell): string => (cell.status === 'differs' ? 'Differs from code' : cell.note);

export function VariableStack({ api, view, column, onSettings }: VariableListProps & { column: ModeColumn }): JSX.Element {
  const index = view.columns.indexOf(column);
  return (
    <Card className="shrink-0">
      <CardHeader title={column.modeText} action={<Text variant="caption" mono tone="subtle">{column.fileName}</Text>} />
      <ul>
        {view.rows.map((row) => {
          const cell = row.cells[index];
          return (
            <li key={row.key} className="flex flex-col gap-2 p-4 border-b border-default last:border-b-0">
              <RowName row={row} />
              <div className="grid grid-cols-2 gap-3">
                <div className="min-w-0 flex flex-col gap-1">
                  <Text variant="caption" tone="subtle">Figma variable</Text>
                  <Cell api={api} row={row} cell={{ ...cell, note: shortNote(cell) }} column={column} onSettings={onSettings} />
                </div>
                <div className="min-w-0 flex flex-col gap-1">
                  <Text variant="caption" tone="subtle">Code value</Text>
                  <span className="h-9 px-3 flex items-center rounded-control bg-subtle">{cell.code ? <ValueText text={cell.code.text} swatch={cell.code.swatch} /> : <Text tone="muted">None</Text>}</span>
                  <Text variant="caption" tone="subtle">{cell.code ? 'Read only' : 'Not in code'}</Text>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
