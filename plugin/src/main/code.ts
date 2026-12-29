// Figma main-thread entry. Shows the UI, announces file context, and routes UI requests.
import { UI_SIZE } from '../shared/messages';
import type { MainMessage } from '../shared/messages';
import { createRouter } from './router';
import { createStorageHandlers } from './handlers/storage';
import { createSetupHandlers } from './handlers/setup';
import { createLibraryHandlers } from './handlers/library';
import { runDiagnostics } from './handlers/diagnostics';
import { resizeUi } from './handlers/ui';
import { createInspectHandlers } from './handlers/inspect';
import { applyChangeSet } from './handlers/apply';
import { placeReport } from './handlers/report';
import { branchHandlers } from './handlers/branches';
import { createCatalogCache, invalidating } from './inspect/catalogCache';

figma.showUI(__html__, { width: UI_SIZE.default.width, height: UI_SIZE.default.height, themeColors: true });

const storage = createStorageHandlers(figma.clientStorage);
const setup = createSetupHandlers(figma.clientStorage, () => ({ key: figma.fileKey, name: figma.root.name }));
const library = createLibraryHandlers();
const catalogCache = createCatalogCache();
const inspect = createInspectHandlers(catalogCache);

const route = createRouter({
  ...storage,
  ...setup,
  'library:local-summary': () => library.localSummary(),
  'library:create-extension': (p) => invalidating(catalogCache, () => library.createExtension(p.parentCollectionId, p.name)),
  'diagnostics:run': (p) => runDiagnostics(p),
  'ui:resize': (p) => resizeUi(p),
  ...inspect,
  'changeset:apply': (p) => invalidating(catalogCache, () => applyChangeSet(p.changeSet)),
  'report:place': (p) => placeReport(p),
  ...branchHandlers,
});

function post(message: MainMessage): void {
  figma.ui.postMessage(message);
}

figma.ui.onmessage = async (msg: unknown) => {
  const response = await route(msg);
  if (response) post(response);
};

post({
  type: 'init',
  data: {
    fileName: figma.root.name,
    fileKey: figma.fileKey,
    editorType: figma.editorType,
    userName: figma.currentUser?.name,
    pages: (figma.root.children ?? []).map((p) => ({ id: p.id, name: p.name })),
  },
});
