# Code → Figma (plugin)

For developers. How to install and use it is in [`../README.md`](../README.md).

Links production code components (SwiftUI / UIKit, Android XML, Tailwind / CSS) to one master Figma component each, audits the differences and writes the code values to variables. **Each code folder can be represented by one Figma mode** (optional; without one it is compared with the collection's first mode): the iOS, Android and web button, a button from a second website, or a second button of the same website all share the master's layer bindings, and each writes only to its own mode. The model is described in `../docs/multi-source-mapping.md`.

| Screen | What you do |
|---|---|
| Settings | Add code folders and, optionally, a Figma mode for each; connect the Figma files with components and variables |
| Scan | Read the code folders |
| Components | See what the folders have in common and what is missing; check which file was found in each folder, change it, open a component |
| Variables | See Figma next to the code, and one column per folder. Point a value at a library variable, type a value, or match everything to code. Lists all variables used, missing in Figma and not found in code |
| Create report | From Components or Variables: puts a detailed report with pictures on the canvas |
| Update | Choose a Figma branch and whether to add a report. Only variables change, never code |
| Report | Previews, updated values and what still differs |

**Not built yet:** listing and updating real Figma branches; the report option of the update dialog is a preview too. In Figma, the dialog says so and changes nothing. The browser preview uses sample branches (`src/ui/dev`). The report layout and the component export were checked in a real Figma file on 2026-12-29 by running the code there, not by running the whole plugin.

Design: Figma file `FftwSZfFjlWUHBr67TeYZb`, page "Code → Figma · Wireframes" (sizes L 1280, M 800, S 400).

## Develop

```bash
npm install
npm run build        # dist/code.js (main thread) + dist/ui.html (single inlined file)
npm test             # vitest
npm run coverage     # with 80% thresholds
npm run typecheck
npx vite              # browser preview at /ui.html, then "Use sample data"
```

Load it: Figma desktop → Plugins → Development → **Import plugin from manifest…** → `plugin/manifest.json`. Rebuild while editing:

```bash
npm run watch:main   # in one terminal
npm run watch:ui     # in another
```

## Layout

| Path | What |
|---|---|
| `src/main/` | Figma main thread: `code.ts` entry, typed router, handlers (clientStorage, setup per file, local library summary, create extension, diagnostics, resize) |
| `src/ui/` | React UI (Tailwind v4): shell, screens, state, bridge, REST services, in-iframe checks |
| `src/sandbox/` | Runs inside a locked, hidden frame: renders one web component and turns it into a picture |
| `src/core/` | Pure, tested logic: intake (folder, zip, index), stack detection, component discovery, token extraction, units (colour, ΔE2000, dimensions), Figma URL / REST / summaries, indexer, coverage, mappings and modes (`mapping/`), comparison, recommendations, change sets |
| `src/shared/` | Types and the message contract shared by both threads |
| `CONTRACTS.md` | Module signatures |

## Notes

- **What is kept in `figma.clientStorage`** (5 MB per plugin, per device): the token; the code folders (`c2f.sources`) with a compressed copy of each one (`c2f.code.<id>`); and per Figma file (`c2f.file.<file>`, 20 of them) the connection, library files, modes, links, edits and open component. At the start the copies are scanned again, so a new plugin version reads them with its own rules. See `src/ui/state/setupSaver.ts` and `savedSetup.ts`.
- The browser preview keeps the same things in `localStorage`. Clear the site data to start over.
- **Previews:** the Figma side is an export of the real component in the folder's mode, or a drawing when there are unsaved edits or the export fails. React components of web folders are really run, in a hidden frame without network access, and shown as still pictures. iOS and Android are drawn from the values found in the code. A web component that cannot run (for example because it uses an npm package the preview does not have) is drawn too, with the reason.
- The REST token is kept in `figma.clientStorage` on this device only, and only sent to `api.figma.com` in the `X-Figma-Token` header.
- REST lists **published** components only. The Variables REST API needs a full seat on Enterprise plus `file_variables:read/write` scopes.
- New modes can be created in a base collection only. On apply, every variable of the collection first gets a copy of the first mode's value, then the code values are written. The number of modes depends on the Figma plan.
- An existing extended collection can be chosen too. It can only override values: new variables are added to its parent collection.
- A layer property that has no variable yet gets one new variable for all links, not one per platform.
