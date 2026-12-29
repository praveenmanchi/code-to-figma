// Updating variables on a Figma branch. Not built yet: the plugin API can neither list branches nor write to another file,
// so both requests fail with a message the update dialog shows. The UI runs against sample branches (ui/dev).
import type { Handlers } from '../router';

export const BRANCHES_UNAVAILABLE = 'Updating a Figma branch is not available in the plugin yet. Nothing was changed.';

const unavailable = async (): Promise<never> => {
  throw new Error(BRANCHES_UNAVAILABLE);
};

export const branchHandlers: Pick<Handlers, 'branches:list' | 'branches:update'> = {
  'branches:list': unavailable,
  'branches:update': unavailable,
};
