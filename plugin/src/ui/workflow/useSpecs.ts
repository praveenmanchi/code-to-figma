// Figma component specs per (component, mode target), loaded on demand and shared by screens 3–5.
// Every load is tagged with a generation: changing the data source or calling reset() starts a new one,
// clears the entries and ignores loads that settle from an older generation.
import { useCallback, useMemo, useRef, useState } from 'react';
import type { ModeTarget } from '../../shared/messages';
import type { FigmaComponentSpec } from '../../shared/spec';
import type { FigmaComponentSummary } from '../../shared/types';
import type { FigmaData } from '../services/figmaData';
import { errorText, failed, IDLE, LOADING, ready } from './loadable';
import { modeTargetKey } from './target';
import type { Loadable } from './types';

export interface SpecCache {
  get(figmaKey: string, target: ModeTarget | undefined): Loadable<FigmaComponentSpec>;
  /** Loads once per component and target; asks again after a failure. */
  ensure(figma: FigmaComponentSummary, target: ModeTarget): Promise<FigmaComponentSpec>;
  /** Drops every spec (after apply, values and bindings changed). */
  reset(): void;
}

interface Entries {
  readonly gen: number;
  readonly map: Readonly<Record<string, Loadable<FigmaComponentSpec>>>;
}

const keyOf = (figmaKey: string, target: ModeTarget): string => `${figmaKey}|${modeTargetKey(target)}`;

/** Adds `value` for `key` when it belongs to the stored generation; a newer generation starts from empty. */
export function withEntry(entries: Entries, gen: number, key: string, value: Loadable<FigmaComponentSpec>): Entries {
  if (gen < entries.gen) return entries;
  const map = gen === entries.gen ? entries.map : {};
  return { gen, map: { ...map, [key]: value } };
}

export function useSpecs(figmaData: FigmaData): SpecCache {
  const [entries, setEntries] = useState<Entries>({ gen: 0, map: {} });
  // Pending and successful loads per key. A failed load is forgotten, so the next ensure() tries again.
  const inflight = useRef(new Map<string, Promise<FigmaComponentSpec>>());
  const generation = useRef(0);
  const source = useRef(figmaData);
  if (source.current !== figmaData) {
    source.current = figmaData;
    generation.current += 1;
    inflight.current = new Map();
  }

  const ensure = useCallback(
    (figma: FigmaComponentSummary, target: ModeTarget): Promise<FigmaComponentSpec> => {
      const key = keyOf(figma.key, target);
      const existing = inflight.current.get(key);
      if (existing) return existing;
      const gen = generation.current;
      const set = (l: Loadable<FigmaComponentSpec>) => {
        if (gen === generation.current) setEntries((e) => withEntry(e, gen, key, l));
      };
      set(LOADING);
      const work = figmaData.inspect(figma, target);
      inflight.current = new Map([...inflight.current, [key, work]]);
      work.then((spec) => set(ready(spec))).catch((e: unknown) => {
        if (inflight.current.get(key) === work) inflight.current = new Map([...inflight.current].filter(([k]) => k !== key));
        set(failed(errorText(e)));
      });
      return work;
    },
    [figmaData],
  );

  const reset = useCallback(() => {
    generation.current += 1;
    inflight.current = new Map();
    setEntries({ gen: generation.current, map: {} });
  }, []);

  const get = useCallback(
    (figmaKey: string, target: ModeTarget | undefined): Loadable<FigmaComponentSpec> =>
      target && entries.gen === generation.current ? entries.map[keyOf(figmaKey, target)] ?? IDLE : IDLE,
    [entries, figmaData],
  );
  return useMemo(() => ({ get, ensure, reset }), [get, ensure, reset]);
}
