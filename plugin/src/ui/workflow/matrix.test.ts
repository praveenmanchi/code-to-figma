import { describe, expect, it } from 'vitest';
import type { DiscoveredComponent, FigmaComponentSummary } from '../../shared/types';
import { componentMatrix, tierLabel } from './matrix';
import type { MappingView, SourceView } from './types';
import { filterOptions, matchesFilter, nameList } from '../screens/MatrixCard';

const source = (id: string, status: SourceView['status'] = 'ready') => ({ id, label: id.toUpperCase(), platform: 'web', status, stacks: '', options: [] }) as SourceView;
const figma = (key: string): FigmaComponentSummary => ({ key, name: key, nodeId: key, fileKey: 'f' });
const view = (name: string, folders: readonly string[], figmaKey?: string) => ({
  mapping: { id: name, name, selected: true, links: [], ...(figmaKey ? { figma: figma(figmaKey) } : {}) },
  links: folders.map((f) => ({ source: { id: f }, component: { name, file: `${f}/${name}.tsx` } as DiscoveredComponent })),
  issues: [], validLinks: folders.length,
}) as unknown as MappingView;

const matrix = componentMatrix(
  [view('Button', ['a', 'b', 'c'], 'Button'), view('Chip', ['a', 'b']), view('Badge', ['a'], 'Gone'), view('Empty', [])],
  [source('a'), source('b'), source('c'), source('d', 'error')],
  [figma('Button'), figma('Tabs')],
);

describe('componentMatrix', () => {
  it('groups components by the number of folders that have them', () => {
    expect(matrix.folders.map((f) => f.label)).toEqual(['A', 'B', 'C']);
    expect(matrix.tiers).toEqual([{ count: 3, names: ['Button'] }, { count: 2, names: ['Chip'] }, { count: 1, names: ['Badge'] }]);
    expect(matrix.rows.map((r) => r.found)).toEqual([3, 2, 1]);
  });
  it('names what is missing per folder and in Figma', () => {
    expect(matrix.missing.map((m) => m.names)).toEqual([[], ['Badge'], ['Chip', 'Badge']]);
    // "Gone" was matched before but is no longer in the file.
    expect(matrix.notInFigma).toEqual(['Chip', 'Badge']);
    expect(matrix.onlyInFigma).toEqual(['Tabs']);
  });
  it('writes the groups in words', () => {
    expect([tierLabel(3, 3), tierLabel(2, 3), tierLabel(1, 3), tierLabel(1, 1)]).toEqual(['In all 3 folders', 'In 2 folders', 'In 1 folder', 'In 1 folder']);
    expect(nameList(['a', 'b', 'c'], 2)).toBe('a, b and 1 more');
  });
  it('filters by group, by folder and by Figma', () => {
    const shown = (filter: string) => matrix.rows.filter((r) => matchesFilter(r, filter, matrix)).map((r) => r.name);
    expect(shown('all')).toHaveLength(3);
    expect(shown('in-2')).toEqual(['Chip']);
    expect(shown('incomplete')).toEqual(['Chip', 'Badge']);
    expect(shown('without-c')).toEqual(['Chip', 'Badge']);
    expect(shown('no-figma')).toEqual(['Chip', 'Badge']);
    expect(matchesFilter(undefined, 'in-1', matrix)).toBe(false);
    expect(filterOptions(matrix).map((o) => o.value)).toEqual(['all', 'in-3', 'in-2', 'in-1', 'incomplete', 'without-a', 'without-b', 'without-c', 'no-figma']);
  });
});
