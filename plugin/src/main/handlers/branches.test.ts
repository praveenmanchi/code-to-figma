import { describe, expect, it } from 'vitest';
import { branchHandlers, BRANCHES_UNAVAILABLE } from './branches';

describe('branch handlers', () => {
  it('refuse instead of pretending to update', async () => {
    await expect(branchHandlers['branches:list']({})).rejects.toThrow(BRANCHES_UNAVAILABLE);
    const changeSet = { version: 1, createdAt: '', fileName: '', targets: [], pairs: [], ops: [] } as const;
    await expect(branchHandlers['branches:update']({ branchId: 'b', changeSet })).rejects.toThrow('Nothing was changed');
  });
});
