// New variables get a value in every mode. The ones nobody chose are listed, so that none is written unseen.
import { Text } from '../components';
import type { FilledValue } from '../workflow/types';
import { listed } from './PictureNotes';

/** Why, for one mode or for several. */
const REASON: Readonly<Record<FilledValue['source'], (many: boolean) => string>> = {
  edit: (many) => (many ? 'because their code has no value' : 'because its code has no value'),
  own: (many) => (many ? 'as in their code' : 'as in its code'),
  code: () => 'as in the default variant of the code',
  layer: () => 'as the layer looks now',
};
const ORDER: readonly FilledValue['source'][] = ['edit', 'own', 'code', 'layer'];

/** "Android gets blue/700, Shop gets orange/700, as in the default variant of the code" */
function fillText(source: FilledValue['source'], fills: readonly FilledValue[]): string {
  const text = ({ value }: FilledValue): string => value.name ?? value.text;
  const parts = [...new Set(fills.map(text))].map((t) => {
    const modes = fills.filter((f) => text(f) === t).map((f) => f.modeName);
    return `${listed(modes)} ${modes.length > 1 ? 'get' : 'gets'} ${t}`;
  });
  return `${parts.join(', ')}, ${REASON[source](fills.length > 1)}`;
}

export function FilledModes({ fills = [] }: { fills?: readonly FilledValue[] }): JSX.Element | null {
  if (fills.length === 0) return null;
  const variables = [...new Map(fills.map((f) => [f.slotKey, f.name]))];
  return (
    <div className="flex flex-col gap-2 px-4 py-3 border-t border-default">
      <Text as="p" variant="caption" tone="subtle">A new variable needs a value in every mode, so these are filled too.</Text>
      <ul aria-label="Also filled" className="flex flex-col gap-2">
        {variables.map(([key, name]) => (
          <li key={key} className="flex flex-col [overflow-wrap:anywhere]">
            <Text variant="code">{name}</Text>
            {ORDER.map((source) => ({ source, own: fills.filter((f) => f.slotKey === key && f.source === source) })).filter(({ own }) => own.length > 0).map(({ source, own }) => (
              <Text key={source} variant="caption" tone="subtle">{fillText(source, own)}</Text>
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
}
