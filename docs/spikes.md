# P0 spike results (2026-12-24)

| # | Question | Result | Decision |
|---|---|---|---|
| S1 | Can the plugin UI (null origin) call the Figma REST API? | **Yes.** `api.figma.com` answers preflight with `Access-Control-Allow-Origin: *` and allows the `X-Figma-Token` header (checked with `Origin: null`). | Call REST directly from the UI iframe. `manifest.json` lists `https://api.figma.com` in `networkAccess.allowedDomains`. |
| S2 | Extended collections: create, override, read back | **Not verifiable in the wireframe file:** it is not on an Enterprise plan. `collection.extend()` threw `in extend: Cannot create extended collections outside of enterprise plan.` Verified docs (see `research-extended-collections-and-parsers.md`): overrides are written with `variable.setValueForMode(extendedModeId, value)`; `valuesByModeForCollectionAsync(ext)` returns merged values; REST create mapping is `{ parentModeId: tempModeId }`; extensions cannot add modes or variables. | The plugin's **Settings & checks → Plan probe** creates a temporary collection, tries `extend()`, then deletes both. **Run it once in your Enterprise library file** to confirm before Apply (screen 6) is built. |
| S3 | `addMode` copies values? | A new mode copied a value from an existing mode (not necessarily the default). | Never rely on copied values: always set every mode explicitly. |
| S4 | tree-sitter Swift in the browser | **Works.** A prebuilt `tree-sitter-swift.wasm` (tree-sitter-wasms 0.1.13, ABI 13) parses SwiftUI + UIKit without errors in `web-tree-sitter` 0.22.6. Size: 3.1 MB raw, **305 KB gzipped** (+ 189 KB runtime). | Ship the built-in Swift lexer first (no WASM). Add tree-sitter later as a lazily loaded upgrade, only where the in-Figma WASM check passes. |
| S5 | Tailwind v4 `compile()` in the browser | **Works.** It resolves `@theme` tokens and arbitrary values (`bg-[#ff0000]`). Browser bundle: 293 KB min / **76 KB gzipped**, plus 30 KB `index.css`. | Use it for Tailwind v4 value resolution when screen 4 needs computed styles. For screen 1, a static `@theme` read via PostCSS is enough. |
| S6 | Folder picking in every browser | `webkitdirectory` has been Baseline since Aug 2025 (Chrome, Edge, Firefox, Safari). Safari can return an empty list for some folders. | Picker + folder drag-and-drop + `.zip` + `component-index.json`, with clear errors. The Settings & checks drawer confirms support inside Figma on each browser. |

## Checks to run inside Figma (per browser)

Open **Settings & checks → Run checks** in Figma desktop and in each browser your team uses (Chrome, Edge, Firefox, Safari). It reports:

- folder picker and folder drop
- WebAssembly compile under Figma's iframe CSP
- Blob workers
- `DecompressionStream`
- REST reachability
- clientStorage round-trip
- `figma.fileKey`
- (optional) the Enterprise plan probe
