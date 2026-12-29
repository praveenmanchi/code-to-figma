// Dev-only sample branches. An update changes the mock catalog in memory; nothing reaches Figma.
import type { FigmaBranch } from '../../shared/messages';
import type { ApplyResult, ChangeSet } from '../../shared/spec';
import type { MockHandlers } from './mockMain';

const DAY_MS = 86_400_000;

const sampleBranches = (now: number): readonly FigmaBranch[] => [
  { id: 'branch-1', name: 'button-code-sync', createdAt: new Date(now).toISOString() },
  { id: 'branch-2', name: 'spring-refresh', createdAt: new Date(now - 17 * DAY_MS).toISOString() },
];

export function branchHandlers(apply: (changeSet: ChangeSet) => ApplyResult): Pick<MockHandlers, 'branches:list' | 'branches:update'> {
  return {
    'branches:list': () => ({ branches: sampleBranches(Date.now()), simulated: true }),
    'branches:update': ({ branchId, changeSet }) => {
      const branch = sampleBranches(Date.now()).find((b) => b.id === branchId);
      if (!branch) throw new Error('That branch no longer exists. Refresh the list and choose another.');
      return { ...apply(changeSet), branch };
    },
  };
}
