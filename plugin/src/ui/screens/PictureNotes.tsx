// Says which code is really run in the preview, which is drawn, and why.
import { Text } from '../components';
import type { PictureOf } from '../render/pictures';
import type { CodeRun } from '../workflow/types';

export interface NotedCode {
  readonly id: string;
  readonly sourceLabel: string;
  readonly run?: CodeRun;
}

const list = (names: readonly string[]): string => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

/** One sentence per component that could not be run or is not complete, and one for the rest. */
export function pictureNotes(columns: readonly NotedCode[], picture: PictureOf): string[] {
  const states = columns.map((c) => ({ name: c.sourceLabel, state: picture(c) }));
  const named = (status: string): string[] => states.filter((s) => s.state?.status === status).map((s) => s.name);
  const [ready, loading] = [named('ready'), named('loading')];
  const drawn = states.filter((s) => s.state === undefined).map((s) => s.name);
  return [
    ...(loading.length > 0 ? [`Running the ${list(loading)} code…`] : []),
    ...(ready.length > 0 ? [`${list(ready)}: your real ${ready.length > 1 ? 'components' : 'component'}, run from the code folder.`] : []),
    ...(drawn.length > 0 ? [`${list(drawn)}: drawn from the values found in the code, which is not run.`] : []),
    ...states.flatMap(({ name, state }) => {
      if (state?.status === 'failed') return [`${name}: could not be run, so it is drawn from its values. ${state.reason}`];
      return state?.status === 'ready' ? state.snapshot.notes.map((n) => `${name}: ${n}`) : [];
    }),
  ];
}

export function PictureNotes({ columns, picture }: { columns: readonly NotedCode[]; picture: PictureOf }): JSX.Element {
  return (
    <div aria-live="polite" className="flex flex-col">
      {pictureNotes(columns, picture).map((n) => <Text key={n} as="p" variant="caption" tone="subtle" className="[overflow-wrap:anywhere]">{n}</Text>)}
    </div>
  );
}
