# Verified research: extended collections + parsers (2026-12-24)

## ext-api
CORRECTED BRIEF: FIGMA EXTENDED COLLECTIONS (re-checked 2026-12-24 against official Figma docs)

SUMMARY OF CORRECTIONS
- **1. Mapping direction reversed (most important).** The brief had `initialModeIdToParentModeIdMapping` backwards. Despite the field's name, the key is the PARENT mode ID and the value is the TEMP mode ID. Docs example: `{"1:0": "temp_light_mode"}`.
- **2. Full-seat claim unsupported.** "Help center says extended collections need Full seats" is not on the extend-collection help page. That page says only "Requires edit access to the file". A search summary said some help article mentions Full seats, but I could not reach any such page (the one tried returned 404).
- **3. Plan list differs by source.** The help article lists Enterprise, Education (K-12) and Government. The Plugin API pages say "limited to the Enterprise plan" only. Both statements are accurate quotes; they just disagree.
- **4. Exact error text.** The Plugin API error string is `in extend: Cannot create extended collections outside of enterprise plan.` (it starts with an "in extend:" prefix).
- **5. Doc inconsistencies about overrides.**
  - Signatures:
    - `removeOverrideForMode(extendedModeId)` is defined on `Variable`.
    - The working-with-variables guide wrongly says to call it "on the extended collection".
    - Update 121 lists `removeOverridesForVariable(variableId)`, but the type page signature is `removeOverridesForVariable(variableToClear: Variable)`.
    - For both methods, use the type-page signatures.
  - Unresolved aliases: `valuesByModeForCollectionAsync` returns values without resolving aliases. Use `resolveForConsumer` to get final values.
- **6. "Unlimited modes" claim.** It is partly confirmed. A search summary attributes "extend their design system into an unlimited amount of modes" to Figma's own release notes, but I could not open that entry directly. Figma's Schema 2025 blog confirms only the 10 (Professional) and 20 (Organization) mode limits; it says nothing about Enterprise or unlimited.
  - My reading (inference): "unlimited" most likely means you can keep adding extensions, not that one collection can exceed 40 modes. The REST docs still say 40 modes per collection.
- **7. Extended mode ID format is not formally defined.** The docs only give examples (`VariableCollectionId:2:5/1:0`). The pattern `<extendedCollectionId>/<parentModeId>` is my inference. Do not parse it; read `mode.parentModeId` instead.
- Everything else in the original brief checked out.

(1) WHAT EXTENDED COLLECTIONS ARE
- **Purpose:** they are built for multi-brand design systems. You extend a parent collection and override variable values in the extension.
  - The extension inherits parent updates for any variable it has not overridden. VERIFIED.
  - https://help.figma.com/hc/en-us/articles/36346281624471-Extend-a-variable-collection
- **Plans:**
  - Help article: Education (K-12), Government, Enterprise, plus edit access to the file.
  - Plugin API: Enterprise only.
  - Seat type: not stated on the help page (see correction 2).
  - https://developers.figma.com/docs/plugins/api/VariableCollection
- **What is inherited:** an extension's mode and variable names, settings and order come from the parent. VERIFIED.
- **What an extension cannot do:**
  - Help article, verbatim: "You cannot add additional variables or modes, or change a variable's description or scope from an extended collection."
  - Mode renaming is not possible because names are inherited. That is an inference from the article.
- **Plugin API mode handling:**
  - `ExtendedVariableCollection.modes` is readonly and each entry is `{modeId, name, parentModeId}`.
  - `removeMode` works only after the parent mode has been deleted. VERIFIED.
  - https://developers.figma.com/docs/plugins/api/ExtendedVariableCollection
- **REST restrictions:**
  - Verbatim: "Modes cannot be created or updated in extended collections."
  - Verbatim: "Variables cannot be created in extended collections."
  - VERIFIED. https://developers.figma.com/docs/rest-api/variables-endpoints
- **`localVariableIds` conflict:** the REST types page describes it as "The ids of variables created directly in this extended collection (not inherited)". That contradicts the endpoint rule above. Treat adding variables to an extension as unsupported. VERIFIED conflict.
  - https://developers.figma.com/docs/rest-api/variables-types
- **Color overrides:** "the color value and opacity are considered a single entity". Overriding either one stops parent color changes from flowing through. VERIFIED.
- **Publishing and consumers:**
  - Verbatim: "Accepting the library updates will remove any previously set variable modes from your designs." Designers must then set the modes again using the extension.
  - Migration steps: export each brand mode to JSON, delete it, extend the parent once per brand and rename each extension, import the JSON, publish.
  - The help article also gives a multi-collection variant and recommends migrating on the main branch.
  - VERIFIED.
- **Limits (REST):**
  - 40 modes per collection; mode names up to 40 characters.
  - 5000 variables per collection.
  - Request body up to 4MB (otherwise HTTP 413).
  - VERIFIED.
  - No published limit on how many extensions you can create. UNVERIFIED.
  - "Unlimited modes": see correction 6.
- **Naming:** `extend(name)` and `extendLibraryCollectionByKeyAsync(key, name)` set the name. No naming rules are documented.

(2) PLUGIN API (Update 121, 2025-11-20; date VERIFIED)
- https://developers.figma.com/docs/plugins/updates/2025/11/20/version-1-update-121
- **`collection.extend(name)`:** works only on local collections, Enterprise only. VERIFIED.
- **`figma.variables.extendLibraryCollectionByKeyAsync(collectionKey, name)`:**
  - Accepts "library or local variable collection" keys. VERIFIED.
  - Where the new extension lives (presumably the current file) is NOT documented. UNVERIFIED.
  - https://developers.figma.com/docs/plugins/api/properties/figma-variables-extendlibrarycollectionbykeyasync
- **`ExtendedVariableCollection` type:**
  - Readonly properties: `isExtension: true`, `parentVariableCollectionId`, `rootVariableCollectionId` ("top collection in the extension chain"), `variableIds` (includes inherited ones), `variableOverrides {varId: {extModeId: value}}`, `modes` (each with `parentModeId`).
  - Methods: `removeOverridesForVariable(variable: Variable)`, `removeMode(modeId)`, plus plugin-data methods (100kB cap).
  - No `extend()` method is listed. VERIFIED.
- **Writing an override:** `variable.setValueForMode(extendedModeId, value)`.
  - Docs: "If the modeId belongs to an extended collection, the value will be overridden on the extension."
  - Variables are not copied: "only exists in the parent collection". VERIFIED.
  - https://developers.figma.com/docs/plugins/working-with-variables
  - https://developers.figma.com/docs/plugins/api/Variable
- **Reading values:**
  - `variable.valuesByModeForCollectionAsync(ext)` returns overridden or inherited values per mode, with aliases unresolved.
  - `variable.valuesByMode` returns only the parent's values.
  - `ext.variableOverrides` returns only the overrides.
  - VERIFIED.
- **Removing overrides:**
  - `variable.removeOverrideForMode(extendedModeId)` removes one mode's override.
  - `ext.removeOverridesForVariable(variable)` removes all of that variable's overrides in the extension.
  - VERIFIED (doc wording inconsistent; see correction 5).
- **Still UNVERIFIED:**
  - Whether a consumer file can write overrides to an extension that is itself a remote (library) collection. Likely not.
  - How `setExplicitVariableModeForCollection` and `resolveForConsumer` behave with extensions. Not documented.

(3) REST API
- https://developers.figma.com/docs/rest-api/variables-endpoints
- **Creating an extension:** `POST /v1/files/:file_key/variables` with a `variableCollections[]` entry:
  - `{action:"CREATE", id:"<tempId>", name, parentVariableCollectionId:"<parentId>", initialModeIdToParentModeIdMapping:{"<PARENT modeId>":"<temp modeId>"}}`. CORRECTED direction.
  - `initialModeId` is not allowed when extending.
  - The mapping can be sparse.
  - The parent must be LOCAL: "Only local variable collections can be extended." So a token-based tool must target the library file that owns the parent. VERIFIED.
- **Writing an override:** `variableModeValues[{variableId, modeId:"<extended mode id>", value}]`. Using the original mode ID updates the root collection instead. VERIFIED.
- **Removing an override:** `value: null` with the extended mode ID; the value reverts to the parent's. Null with an original mode ID returns an error. VERIFIED.
- **Atomicity:** the request is atomic; a validation failure returns 400 and nothing is saved. Order of application: collections, modes, variables, mode values. VERIFIED.
- **GET local:** returns `isExtension`, `parentVariableCollectionId`, `rootVariableCollectionId`, `inheritedVariableIds`, `localVariableIds`, `variableOverrides`, and `parentModeId` on modes. VERIFIED.
- **GET published:** returns only `id`, `subscribed_id`, `name`, `key`, `updatedAt`. "Modes are omitted for published variable collections." No extension fields. VERIFIED.
- **Access:**
  - Scopes: `file_variables:read` for GET, `file_variables:write` for POST.
  - "available to full members of Enterprise orgs".
  - Edit access required; design files only.
  - GET is Tier 2, POST is Tier 3; the numbers are on the rate-limit page, not checked.
  - VERIFIED.

(4) CAN ONE EXTENSION EXTEND ANOTHER?
- Docs refer to an "extension chain". The Plugin docs give the example "if C extends B and B extends A", and REST says "root variable collection in the extension chain". This strongly suggests chaining works, but no page says outright how to create a chained extension. PARTIALLY VERIFIED.
- `extend()` is not listed on `ExtendedVariableCollection`. Calling `extendLibraryCollectionByKeyAsync` with an extension's key might work. UNVERIFIED.
- Maximum nesting depth. UNVERIFIED.
- A chain still cannot add modes or variables at any level. VERIFIED (follows from the rules above).

DESIGN IMPLICATIONS FOR THE PLUGIN (consistent with the docs)
- **Collection structure:** one parent "Brand" collection with 5 brand modes (one mode = one brand), plus extensions such as "Brand · iOS" and "Brand · Android" created in the library file. Each extension inherits the 5 brand modes and stores only platform overrides.
- **Diff and write flow:**
  - Compare code values against `valuesByModeForCollectionAsync(ext)`, then resolve aliases with `resolveForConsumer`.
  - Write mismatches with `setValueForMode(extModeId)`.
  - Reset to the parent with `variable.removeOverrideForMode`.
  - Map extended modes to brands by `mode.parentModeId`, never by parsing IDs.
- **REST/token mode:**
  - Run it against the library file key and write overrides with extended mode IDs.
  - Requires an Enterprise full member, edit access and `file_variables:write`.
  - Reading via the published endpoint is not enough; use `/variables/local`.
- **Plan check:** gate the feature on plan by catching the "in extend: Cannot create extended collections outside of enterprise plan." error.
- **New variables:** any variable that exists in code but not in Figma must be created in the PARENT collection.
- **Platform-only modes:** not possible (no new modes in extensions). A platform-only token must go in the parent and simply be left unused by other platforms.
- **Mode budget:** up to 40 modes per parent collection.

OPEN / UNVERIFIED
- Nesting depth, and how to create a nested extension.
- Where `extendLibraryCollectionByKeyAsync` creates the extension.
- Whether a consumer file can write overrides to a remote extension.
- `localVariableIds` versus the rule against adding variables.
- Limits on the number of extensions; the exact meaning of "unlimited modes".
- Seat-type requirement (the Full-seat claim could not be found on any page I could open).
- Numeric values of the Tier 2 and Tier 3 rate limits.

SOURCES
- https://help.figma.com/hc/en-us/articles/36346281624471-Extend-a-variable-collection
- https://developers.figma.com/docs/plugins/api/VariableCollection
- https://developers.figma.com/docs/plugins/api/ExtendedVariableCollection
- https://developers.figma.com/docs/plugins/api/Variable
- https://developers.figma.com/docs/plugins/api/properties/figma-variables-extendlibrarycollectionbykeyasync
- https://developers.figma.com/docs/plugins/working-with-variables
- https://developers.figma.com/docs/plugins/updates/2025/11/20/version-1-update-121
- https://developers.figma.com/docs/rest-api/variables-endpoints
- https://developers.figma.com/docs/rest-api/variables-types
- https://www.figma.com/blog/schema-2025-design-systems-recap/

## parsers
CORRECTED BRIEF: In-browser code-style extraction for the Figma plugin (iOS, Android XML, Web) plus browser compatibility

Legend:
- [V] verified this session against a source or by inspecting the npm tarball.
- [V-corrected] the original claim was wrong and has been fixed.
- [K] established knowledge, not re-checked this session.
- [SPIKE] must be tested in Figma desktop and in Figma web on each browser.

=== Corrections summary (read first) ===
1. Main thread "no fetch": WRONG. The plugin main thread now has a global `fetch(url, init)` (Figma's own Fetch API), restricted by manifest `networkAccess`. XHR, the DOM and setTimeout-style browser APIs are still absent. The "How plugins run" page still says fetch is unavailable, which looks outdated; the Global Objects reference and the network-requests guide document `fetch`.
   https://developers.figma.com/docs/plugins/api/global-objects
   https://developers.figma.com/docs/plugins/making-network-requests
2. "A JS VM written in C compiled to WASM": correct (QuickJS). The source is Figma's 2019 blog and Evan Wallace's post, not the "How plugins run" page.
   https://www.figma.com/blog/how-we-built-the-figma-plugin-system/
   https://madebyevan.com/figma/an-update-on-plugin-security/
3. Forum 31158: no Figma staff replied. The "not supported" answer came from a community Power Member, and the thread does not separate the main thread from the UI iframe. Do not cite it as evidence either way.
4. Forum 44319: the thread does NOT say WASM ran in the UI iframe. The author blamed the Apple Silicon "memory access out of bounds" crashes on their own TypeScript loader / build setup and fixed them by switching loaders. Downgrade it to anecdotal.
5. WebKit 271705 is iOS-only. It was fixed in iOS 18.4, and caniuse lists iOS Safari support from 18.4. It is not a macOS Safari bug. Only 284457 concerns macOS (Safari 17.5/18.0). That bug is still NEW/unresolved, and a WebKit engineer could select directories himself. The actual defect is that picking a single file yields an empty file list with no prompt.
6. tree-sitter-swift on npm ships native `.node` prebuilds (about 3.3 MB per OS/arch) and no `.wasm`. That is correct. However, a prebuilt `tree-sitter-swift.wasm` (3.15 MB) exists in the `tree-sitter-wasms` npm package (v0.1.13). Newer web-tree-sitter (0.25+) may refuse old prebuilt wasm because of the older dynamic-linking format. The README advice is to rebuild with a current CLI. `@vscode/tree-sitter-wasm` has no Swift grammar.
7. `Language.load` does accept `Uint8Array`. Signature in web-tree-sitter 0.27.3: `load(input: string | URL | Uint8Array)`. Separately, `Parser.init({ locateFile | wasmBinary })` must be told where the runtime `web-tree-sitter.wasm` is (212,756 bytes in 0.27.3). Pass the inlined bytes.
8. @babel/parser size: WRONG. It is about 334 KB minified and about 84 KB gzipped (measured: v7.29.21 bundled with esbuild --minify). The brief said 180–200 KB / 50–60 KB.
9. tailwindcss v4 measured (v4.3.5):
   - The package has zero dependencies, so lightningcss is not needed.
   - `compile` and `compileAst` are exported from "tailwindcss".
   - lib.mjs plus 3 chunks is about 294 KB minified and about 66 KB gzipped. The `theme.css` text adds about 20 KB.
   - `__unstable__loadDesignSystem` is also exported but unstable. Avoid it, as the brief says.
10. Tailwind v3 `resolveConfig` is NOT in the v4 package. The v4 exports are plugin, defaultTheme, colors and flattenColorPalette only. To support both v3 and v4 you need an npm alias, for example `"tailwindcss3": "npm:tailwindcss@3"`. Bundling the v3 resolveConfig plus defaultTheme in the browser is [K], untested.
11. postcss browser shims are mostly automatic. postcss's package.json "browser" field already sets fs, path, url, source-map-js and terminal-highlight to false, and Vite/esbuild with the browser platform honours it. A manual alias is only needed if that field is ignored. [V] postcss 8.5.35 package.json.

=== 0. Platform constraints ===
- Main thread (code.js):
  - QuickJS compiled to WASM. No DOM, XHR or setTimeout-style browser APIs. [V]
  - `fetch` IS available, governed by `networkAccess.allowedDomains`. [V-corrected]
  - Loading/running your own .wasm on the main thread is not supported (no WebAssembly global documented). [K]
  - Workers on the main thread are not documented. [K]
  - Parsing still belongs in the UI iframe (or a Worker started from it), because the parsers need WebAssembly, Workers and DOMParser.
  - https://developers.figma.com/docs/plugins/how-plugins-run
- UI iframe:
  - Full browser APIs. [V]
  - Null origin: "Plugin iframes have a null origin". CORS applies, so only APIs that send `Access-Control-Allow-Origin: *` work. [V]
  - Domains missing from allowedDomains are blocked with a CSP "Refused to connect" error. `["none"]` and `["*"]` are both supported. [V]
  - https://developers.figma.com/docs/plugins/making-network-requests
- SharedArrayBuffer and WASM threads are unavailable without cross-origin isolation. [K]. The levelup article was not re-checked.
- Single inlined HTML: load .wasm and grammars from inlined base64 bytes.
  - `Language.load(Uint8Array)` [V].
  - Runtime via `Parser.init({ wasmBinary })` or `locateFile`. [V README, K for wasmBinary]
  - Optional gzip of the base64 with DecompressionStream (Chrome 80, Firefox 113, Safari 16.4) or fflate. [K]
- Whether the Figma iframe CSP allows WASM compilation is undocumented. There is no reliable public evidence either way: forum 31158 and 44319 are inconclusive (see corrections 3 and 4). [SPIKE] in desktop, Chrome, Edge, Firefox and Safari.
- localStorage and IndexedDB in null-origin iframes throw or are unusable. Use figma.clientStorage over postMessage. [K]
- Heavy parsing goes in a Blob-URL Worker. [K] [SPIKE] in Firefox and Safari inside Figma.
  - DOMParser does not exist in Workers. There, use saxes, fast-xml-parser or txml. [K]
- Build target: ES2020 for the UI. Down-level the main thread (Figma templates target ES6/es2017). [K]

=== 1. iOS: SwiftUI and UIKit ===
- Parser: web-tree-sitter 0.27.3 (runtime wasm 212,756 bytes) plus the alex-pinkus tree-sitter-swift grammar. [V]
  - npm `tree-sitter-swift` 0.7.1 has native prebuilds only, so build the wasm yourself with `tree-sitter build --wasm` (emscripten or docker). [V]
  - Shortcut: `tree-sitter-wasms` ships `tree-sitter-swift.wasm` (3.15 MB uncompressed). It may fail on web-tree-sitter 0.25+ because of the old dylink format. Rebuild with the current CLI, or pin web-tree-sitter 0.24.x. [V size; compatibility per web-tree-sitter README, untested] [SPIKE]
  - Expect about 3 MB of Swift grammar wasm. Gzip-inline it and lazy-instantiate it only when .swift files are present. [V size]
- .scm queries for the SwiftUI modifiers and UIKit patterns are listed in the original brief, unchanged. [K]
- Cross-file symbol table for token enums and Color extensions. Values that cannot be resolved statically are marked "unresolved". [design choice]
- Dynamic Type default table at the Large size: body 17/22, headline 17 semibold, caption1 12/16, and so on. [K]. Source it from Apple HIG "Typography" before shipping.
- xcassets colorset Contents.json:
  - Components come as floats, hex "0x..", or integers 0–255.
  - Color spaces: srgb, display-p3, extended-srgb, gray-gamma-22, and so on.
  - Convert P3 to sRGB.
  - Appearances: luminosity light/dark plus contrast high.
  - [K]
- .storyboard and .xib files are XML: read them with DOMParser on the UI thread or saxes in a Worker. [K]
- Fallback if WASM is blocked: a regex/tokenizer path. [design choice]

=== 2. Android XML views ===
- Parsing:
  - DOMParser(text, "application/xml"); detect failures via `<parsererror>`.
  - Read attributes with getAttributeNS, using the android and res-auto namespace URIs.
  - In Workers, use saxes or fast-xml-parser.
  - [K]
- Resource table and resolution: keyed by type, name and qualifiers. Resolve in this order: @refs, then ?attr via the theme, then style inheritance (explicit parent= and implicit dotted names, with cycle detection), then view attribute > style > default style > theme. [K]
- Ship a pruned snapshot of the Material3 defaults. MaterialButton's insetTop/insetBottom of 6dp is [K]. Re-check it against material-components-android sources when building the snapshot: https://github.com/material-components/material-components-android
- Color state lists:
  - Items: state_pressed, state_enabled, state_focused, state_checked.
  - Values: android:color, alpha, and lStar (API 31+).
  - Order matters: first match wins.
  - [K]
- Drawables (shape, ripple, layer-list, selector, inset); units (dp = px at 1x; sp = px at fontScale 1); hex colors #RGB/#ARGB/#RRGGBB/#AARRGGBB with alpha first. [K]
- Out of scope, flagged "unresolved": colors set programmatically in Kotlin/Java, and Compose (would need tree-sitter-kotlin WASM).

=== 3. Web: Tailwind, CSS, SCSS, CSS Modules ===
- @babel/parser with ["typescript","jsx"]: about 334 KB minified, about 84 KB gzipped. [V-corrected]
  - Pure JS; works in every browser and in Workers. [K]
  - Alternatives: acorn plus acorn-jsx (no TypeScript); oxc-parser WASM. [K]
- AST walk targets: className, clsx/cn/twMerge, and cva/tv variant matrices mapped to Figma variant properties. [design]
  - tailwind-merge resolves class conflicts. Size about 20 KB gzipped is [K]; measure it.
  - @tailwindcss/oxide is native Rust and not usable in the browser. [K]
- Tailwind v4:
  - `import { compile } from "tailwindcss"` is pure JS with zero dependencies, about 294 KB minified / 66 KB gzipped. [V]
  - Supply `loadStylesheet` for "tailwindcss", theme.css and project imports.
  - `build(candidates)` emits CSS. [K for the opts shape]. Check the `CompileOptions` type in dist/lib.d.mts.
  - Read @theme tokens with postcss rather than through `__unstable__loadDesignSystem`. [V that it is marked unstable]
  - @tailwindcss/browser is a runtime only. [K, from greptile/Tailwind docs; not re-fetched]
  - The OKLCH default palette needs conversion to sRGB with culori or colorjs.io, flagging out-of-gamut values. [K]
- Tailwind v3:
  - Statically evaluate the config AST with stubs. [design]
  - `resolveConfig` comes from tailwindcss@3 under an npm alias; it is not in v4. [V-corrected]
  - Trusted-eval Blob Worker as an opt-in. Do not run the v3 JIT in the browser. [K]
- CSS, SCSS and CSS Modules:
  - postcss 8.5 has a browser field that auto-stubs fs, path, url and source-map-js. [V]
  - postcss-scss is syntax only. Write a simple $var/map resolver, and offer `sass` (dart-sass JS, several MB, compileString plus a custom importer) as an opt-in. [K]
  - Custom properties per selector context, with var() chains and cycle detection.
  - Each brand selector maps to one Figma mode (one mode = one brand), per the user. Each platform override maps to an extended collection/mode, per the user.

=== 4. Bundle and compatibility summary ===
- Pure JS, works in Electron desktop, Chrome, Edge, Firefox and Safari: @babel/parser, postcss, postcss-scss, the tailwindcss v4 compile, the v3 resolveConfig (aliased), tailwind-merge, culori, fflate and saxes. [K]
- Risky and heavy: web-tree-sitter (about 213 KB of wasm plus JS) plus the Swift grammar (about 3.15 MB of wasm). [V sizes] [SPIKE] for CSP/WASM in each browser.
- Revised budget for the core web/android path:
  - babel about 334 KB plus tailwind v4 about 294 KB plus postcss and the others is about 750–900 KB minified, roughly 200–250 KB gzipped. The brief's 400–600 KB was too low.
  - Swift adds about 3.4 MB raw (likely around 1 MB gzipped; measure it). sass, if enabled, adds several more MB.
- Alternative to inlining: fetch the heavy parsers from an allowedDomains CDN that sends ACAO `*`. [V requirement]

=== 5. Folder picking ===
- `<input webkitdirectory>` (caniuse): Chrome 7+, Edge 13+, Firefox 50+, Safari 11.1+, iOS Safari 18.4+. MDN lists it as "Baseline 2025, newly available" since August 2025. [V]
  - Safari macOS caveat: WebKit 284457 is open. Picking a single file can yield an empty FileList with no prompt. Validate that the list is non-empty and show guidance. [V-corrected]
  - Chrome and Firefox show an upload confirmation prompt. [V, via the bug thread]
  - webkitRelativePath preserves the folder structure. The selection cannot be pre-filtered, so filter node_modules, Pods, build/ and .git by path, then read lazily with File.text(). [K]
  - Inside the Figma plugin iframe: [SPIKE] per browser.
- showDirectoryPicker: Chromium-only, and rejected in sandboxed or cross-origin subframes, so unusable here. [K]. The web.dev, WPT and dethcode sources were not re-fetched; consistent with known behaviour.
- Fallbacks, in priority order:
  1. Folder drag-and-drop via webkitGetAsEntry, calling readEntries in a loop (Chrome returns batches of about 100). [K] [SPIKE]
  2. .zip upload read with fflate. The most robust option on every browser. [K]
  3. Git provider REST import with a user token (api.github.com sends ACAO `*`, which works with a null origin) [K]. Self-hosted GitLab must be in allowedDomains and send CORS headers. Store the token in clientStorage. The same pattern serves the Figma REST API token mode.
  4. Recommended for enterprise: a companion CLI/CI step (SwiftSyntax, the Android resource merger, @tailwindcss/node, sass) that emits a normalized style-manifest JSON for the plugin to import. Keep in-browser parsing as the zero-setup path.

=== 6. Spikes to run first ===
- A minimal inlined web-tree-sitter instance (runtime plus a small grammar) in desktop, Chrome, Edge, Firefox and Safari. Check whether WebAssembly compiles under Figma's iframe CSP.
- Load the `tree-sitter-wasms` Swift wasm against web-tree-sitter 0.27, against a 0.24 pin, and as a freshly built wasm.
- Blob Workers inside the plugin iframe in Firefox and Safari.
- webkitdirectory (including the Safari empty-list case) and folder drag-and-drop inside the plugin iframe.
- Measure tailwind-merge, culori, saxes and the gzipped Swift wasm. The tailwind v4 and babel sizes are already measured above.

Sources (verified this session):
- https://developers.figma.com/docs/plugins/how-plugins-run
- https://developers.figma.com/docs/plugins/making-network-requests
- https://developers.figma.com/docs/plugins/api/global-objects
- https://www.figma.com/blog/how-we-built-the-figma-plugin-system/
- https://madebyevan.com/figma/an-update-on-plugin-security/
- https://forum.figma.com/ask-the-community-7/does-the-plugin-environment-support-webassembly-31158 (inconclusive)
- https://forum.figma.com/ask-the-community-7/plugin-failing-with-runtimeerror-memory-access-out-of-bounds-in-webassembly-44319 (cause attributed to the author's build loader)
- https://raw.githubusercontent.com/tree-sitter/tree-sitter/master/lib/binding_web/README.md
- https://cdn.jsdelivr.net/npm/web-tree-sitter@0.27.0/README.md (old dylink format warning)
- https://tree-sitter.github.io/tree-sitter/using-parsers/7-abi-versions.html
- https://www.npmjs.com/package/web-tree-sitter (0.27.3 tarball inspected)
- https://www.npmjs.com/package/tree-sitter-swift (0.7.1 tarball: native prebuilds only)
- https://www.npmjs.com/package/tree-sitter-wasms (0.1.13: tree-sitter-swift.wasm, 3,147,876 bytes)
- https://www.npmjs.com/package/tailwindcss (4.3.5 tarball: zero dependencies, compile export, sizes)
- https://www.npmjs.com/package/@babel/parser (7.29.21, minified size measured)
- https://www.npmjs.com/package/postcss (8.5.35 browser field)
- https://caniuse.com/mdn-html_elements_input_webkitdirectory
- https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/webkitdirectory
- https://bugs.webkit.org/show_bug.cgi?id=284457
- https://bugs.webkit.org/show_bug.cgi?id=271705

Not re-fetched; kept as [K]:
- levelup WASM article
- greptile and mintlify Tailwind docs
- web.dev directory picker
- WPT opaque-origin test
- dethcode issue 47
- forum thread 39677

Scratch package inspection: /private/tmp/claude-501/s/020939348099/scratchpad/wts
