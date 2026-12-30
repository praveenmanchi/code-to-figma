// Says which code is really run in the preview, which is drawn, and why.
import { useEffect, useState } from 'react';
import { Text } from '../components';
import { useFigmaPictures } from '../render/figmaPictures';
import type { FigmaPictureOf } from '../render/figmaPictures';
import type { PictureOf } from '../render/pictures';
import type { CodeRun, FigmaPictureRequest } from '../workflow/types';

export interface NotedCode {
  readonly id: string;
  readonly sourceLabel: string;
  readonly run?: CodeRun;
}

/** "iOS, Android and Web". */
export const listed = (names: readonly string[]): string => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);

export interface Notes {
  /** Always there; the number of lines stays the same while pictures are made. */
  readonly standing: readonly string[];
  /** Worth announcing: what could not be run, and what a picture leaves out. */
  readonly problems: readonly string[];
}

const messagesOf = (state: ReturnType<PictureOf>): readonly string[] => {
  if (state?.status === 'failed') return [`could not be run, so it is drawn from its values. ${state.reason}`];
  return state?.status === 'ready' ? state.snapshot.notes : [];
};

/** The same message for several folders is one line. */
function grouped(messages: readonly { readonly name: string; readonly text: string }[]): string[] {
  return [...new Set(messages.map((m) => m.text))].map((text) => `${listed(messages.filter((m) => m.text === text).map((m) => m.name))}: ${text}`);
}

/** `slow`: pictures are taking long enough to say so. */
export function pictureNotes(columns: readonly NotedCode[], picture: PictureOf, slow: boolean): Notes {
  const states = columns.map((c) => ({ name: c.sourceLabel, state: picture(c) }));
  const run = states.filter((s) => s.state?.status === 'ready' || s.state?.status === 'loading').map((s) => s.name);
  const loading = states.filter((s) => s.state?.status === 'loading').map((s) => s.name);
  const drawn = states.filter((s) => s.state === undefined).map((s) => s.name);
  const real = `${listed(run)}: your real ${run.length > 1 ? 'components' : 'component'}, run from the code folder.`;
  return {
    standing: [
      ...(run.length > 0 ? [slow && loading.length > 0 ? `${real} Still running: ${listed(loading)}…` : real] : []),
      ...(drawn.length > 0 ? [`${listed(drawn)}: drawn from the values found in the code, which is not run.`] : []),
    ],
    problems: grouped(states.flatMap(({ name, state }) => messagesOf(state).map((text) => ({ name, text })))),
  };
}

const SLOW_MS = 300;

/** True once something has been loading for a while. */
function useSlow(loading: boolean): boolean {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!loading) return undefined;
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => { clearTimeout(timer); setSlow(false); };
  }, [loading]);
  return loading && slow;
}

const Line = ({ children }: { children: string }): JSX.Element => <Text as="p" variant="caption" tone="subtle" className="[overflow-wrap:anywhere]">{children}</Text>;

interface PictureNotesProps {
  columns: readonly NotedCode[];
  picture: PictureOf;
}

/** Where the pictures of the code come from. */
export function PictureSources({ columns, picture }: PictureNotesProps): JSX.Element {
  const slow = useSlow(columns.some((c) => picture(c)?.status === 'loading'));
  return <>{pictureNotes(columns, picture, slow).standing.map((n) => <Line key={n}>{n}</Line>)}</>;
}

export function PictureProblems({ columns, picture }: PictureNotesProps): JSX.Element {
  return <div aria-live="polite" className="flex flex-col">{pictureNotes(columns, picture, false).problems.map((n) => <Line key={n}>{n}</Line>)}</div>;
}

export function PictureNotes(props: PictureNotesProps): JSX.Element {
  return <div className="flex flex-col"><PictureSources {...props} /><PictureProblems {...props} /></div>;
}

type FigmaColumns = readonly { readonly modeName?: string; readonly figmaPicture?: FigmaPictureRequest }[];

/** Where the Figma side comes from: exported by Figma, or drawn, and then why. */
function figmaParts(columns: FigmaColumns, exported: FigmaPictureOf): Notes {
  const states = columns.map((c) => ({ name: c.modeName ?? '', edited: c.figmaPicture === undefined, state: exported(c) }));
  const notes = states.flatMap(({ state }) => (state?.status === 'ready' ? state.snapshot.notes : []));
  const failed = states.flatMap(({ name, state }) => (state?.status === 'failed' ? [{ name, reason: state.reason }] : []));
  // Only when some of several modes failed is it worth saying which.
  const which = (reason: string): string => (failed.length === states.length ? '' : ` for ${listed([...new Set(failed.filter((f) => f.reason === reason).map((f) => f.name))])}`);
  const standing = [
    ...(states.some((s) => s.state !== undefined && s.state.status !== 'failed') ? ['Figma: your real component, exported from the file.'] : []),
    ...(states.some((s) => s.edited) ? ['Figma with your edits is drawn from the values, because they are not in the file yet.'] : []),
  ];
  const problems = [
    ...[...new Set(failed.map((f) => f.reason))].map((r) => `Figma${which(r)}: could not be exported, so it is drawn from its values. ${r}`),
    ...new Set(notes),
  ];
  return { standing, problems };
}

export function figmaNotes(columns: FigmaColumns, exported: FigmaPictureOf): string[] {
  const { standing, problems } = figmaParts(columns, exported);
  return [...standing, ...problems];
}

/** `only`: the lines that say where the picture is from, or those about what went wrong. */
export function FigmaNotes({ columns, only }: { columns: FigmaColumns; only?: keyof Notes }): JSX.Element {
  const exported = useFigmaPictures();
  const notes = only ? figmaParts(columns, exported)[only] : figmaNotes(columns, exported);
  return <div className="flex flex-col">{notes.map((n) => <Line key={n}>{n}</Line>)}</div>;
}
