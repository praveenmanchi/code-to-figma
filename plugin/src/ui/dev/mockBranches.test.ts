import { describe, expect, it, vi } from 'vitest';
import type { ChangeSet } from '../../shared/spec';
import { branchHandlers } from './mockBranches';

const changeSet: ChangeSet = { version: 1, createdAt: 'now', fileName: 'F', targets: [], pairs: [], ops: [] };

describe('sample branches', () => {
  it('says that they are simulated', async () => {
    const list = await branchHandlers(vi.fn())['branches:list']({});
    expect(list.simulated).toBe(true);
    expect(list.branches.map((b) => b.name)).toEqual(['button-code-sync', 'spring-refresh']);
  });

  it('applies to the sample catalog, only for a branch that exists', async () => {
    const apply = vi.fn(() => ({ applied: 0, skipped: [], createdIds: {} }));
    const update = branchHandlers(apply)['branches:update'];
    expect(await update({ branchId: 'branch-1', changeSet })).toMatchObject({ applied: 0, branch: { name: 'button-code-sync' } });
    expect(() => update({ branchId: 'gone', changeSet })).toThrow(/no longer exists/);
    expect(apply).toHaveBeenCalledTimes(1);
  });
});
