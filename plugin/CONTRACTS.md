# Module contracts (read before implementing)

All domain types live in `src/shared/types.ts`, `src/shared/spec.ts` and `src/shared/mapping.ts` (re-exported by `spec.ts`); messages in `src/shared/messages.ts`. Do not change them without updating every user.
Rules: TypeScript strict, no `any`, no mutation of inputs (return new objects), no `console.log`, functions < 50 lines, files < 400 lines,
explicit return types on exports, every module has a colocated `*.test.ts` (vitest) with ≥ 85% line coverage. Pure modules must not touch `figma`, `window`, or the network directly.

## src/core/units
- `color.ts`
  - `type RGBA = { r: number; g: number; b: number; a: number }` (0–1 floats)
  - `parseCssColor(input: string): RGBA | null` — #RGB #RGBA #RRGGBB #RRGGBBAA, rgb()/rgba() (comma + space syntax, % alpha), hsl()/hsla(), oklch(), named `transparent`/`white`/`black`.
  - `parseAndroidColor(input: string): RGBA | null` — #RGB #ARGB #RRGGBB #AARRGGBB (alpha FIRST).
  - `displayP3ToSrgb(c: RGBA): RGBA`, `oklchToSrgb(l, c, h, alpha?): RGBA` (gamut-clipped).
  - `toHex(c: RGBA, withAlpha?: boolean): string` (uppercase `#RRGGBB` / `#RRGGBBAA`).
  - `deltaE2000(a: RGBA, b: RGBA): number`.
- `dimension.ts`
  - `parseDimension(input: string, fallbackUnit?: DimensionUnit): { value: number; unit: DimensionUnit } | null` — `16dp`, `14sp`, `12pt`, `1.5rem`, `4px`, `50%`, bare numbers.
  - `toPx(d, opts?: { remBase?: number }): number` — pt=dp=sp=px at 1×, rem×16.

## src/core/intake
- `files.ts`
  - `IGNORED_DIRS` (node_modules, .git, build, dist, Pods, DerivedData, .gradle, .idea, .next, coverage)
  - `isRelevantFile(path: string): boolean` — .swift .xml .json(.colorset Contents.json only + tokens json) .tsx .jsx .ts .js .css .scss .sass .module.css, and `tailwind.config.*`; size limit enforced by caller.
  - `readFileList(files: ReadonlyArray<{ path: string; size: number; text(): Promise<string> }>, opts?: { maxFileBytes?: number; maxFiles?: number }): Promise<{ files: SourceFile[]; skipped: number; rootLabel: string }>` — strips the common root folder, normalises `\` to `/`.
  - `readZip(bytes: Uint8Array, opts?): { files: SourceFile[]; skipped: number; rootLabel: string }` — uses `fflate.unzipSync`.
- `detect.ts`
  - `detectStacks(files: readonly SourceFile[]): Stack[]` — swiftui (`import SwiftUI` / `: View`), uikit (`import UIKit`), android-xml (res/layout or res/values xml), react (tsx/jsx with JSX), tailwind (tailwind.config.* or `@import "tailwindcss"` / `@tailwind`), css, scss, css-modules.
  - `detectPlatform(files): Platform | null` — majority vote.
- `codeIndex.ts`
  - `parseCodeIndex(json: unknown): { ok: true; index: CodeIndex } | { ok: false; error: string }` — validates shape (version 1) defensively.

## src/core/discovery
- `swift.ts`: `discoverSwiftComponents(file: SourceFile): DiscoveredComponent[]` — SwiftUI `struct X: View` (also `View,` in conformance lists), UIKit `class X: UIView|UIControl|UIButton|UILabel|UITextField|UITableViewCell|UICollectionViewCell|UISwitch|<Something>View` ; ignore comments/strings; `variantHints` from nested `enum Style/Variant/Size { case … }`; `tokenRefs` from `Color.x`, `Color("x")`, `UIColor(named: "x")`, `.foregroundColor(.x)`, `Spacing.x`, `Radius.x`, font refs.
- `androidXml.ts`: `discoverAndroidComponents(file: SourceFile): DiscoveredComponent[]` — one component per `res/layout*/x.xml` (name = file stem), plus styles named `Widget.*.X` in values xml; `tokenRefs` = `@color/…`, `@dimen/…`, `?attr/…`, `@style/…`; `variantHints` from `<selector>` states if a drawable/color file is referenced (best effort: list state attributes in the same file).
- `web.ts`: `discoverWebComponents(file: SourceFile): DiscoveredComponent[]` — PascalCase React components (`export function X`, `export const X = (…) =>`, `forwardRef`, `memo`, `export default function X`) in .tsx/.jsx; `variantHints` from `cva(…, { variants: { size: { sm, md } } })` and `tv()` (keys + values like `size=sm`); `tokenRefs` = Tailwind classes that reference theme tokens (`bg-*`, `text-*`, `rounded-*`, `p*-*`, `h-*`) and `var(--x)`. Use `@babel/parser` with `typescript`+`jsx` plugins; on parse error return [] and never throw.
- `group.ts`:
  - `normalizeComponentName(name: string): string` — snake/kebab→words, strip prefixes (`Acme`, `DS`, `App`, 2–3 letter uppercase prefixes like `AC`), strip suffixes (`View`, `Component`, `Cell`, `Layout`, `Widget`), drop leading `view_`/`layout_`/`item_`/`btn_`→`button`, lowercase, synonyms: toggle⇄switch, textfield⇄input⇄edittext⇄textinput, listrow⇄listitem, btn→button.
  - `groupComponents(components: readonly DiscoveredComponent[]): ComponentGroup[]` — sorted by number of platforms desc then name (used by `coverage.ts`).
  - `groupComponentsBySource(sources): SourceComponentGroup[]` — the same by code source; a source can hold several components of one key, and all are listed.
- `index.ts`: `discoverComponents(platform: Platform, files: readonly SourceFile[]): { components: DiscoveredComponent[]; issues: ParseIssue[] }` — dispatches by extension and catches per-file errors into issues. Only exact repeats (same name and file) are dropped: two components of one file with the same key are both listed.

## src/core/tokens
- `android.ts`: `parseAndroidValues(file: SourceFile): CodeToken[]` — `<color>`, `<dimen>`, `<item type="dimen">`, references `@color/x` kept as `{type:'alias'}`; qualifiers from folder (`values-night` → ["night"]); `<style>` entries → kind 'other', source 'android-styles' with rawValue = parent.
  `resolveAndroidAliases(tokens: readonly CodeToken[]): CodeToken[]` — resolves `@color/x` chains (cycle-safe).
- `ios.ts`: `parseColorset(file: SourceFile): CodeToken[]` — `X.colorset/Contents.json`: components as float strings, `0xFF` hex, or 0–255 ints; color-space srgb / display-p3 (convert) / extended-srgb / gray-gamma-22; `appearances` luminosity dark → qualifier "dark". Name = colorset folder name.
  `parseSwiftTokens(file: SourceFile): CodeToken[]` — `static let x: CGFloat = 16`, `static let x = 16.0`, `static let x = Color(red:green:blue:opacity:)`, `Color(hex: 0x1F5EFF)`/`Color(hex: "#…")`, `UIColor(red:green:blue:alpha:)`, `static let x = Color("Name")` → alias; name = `Enclosing.x` (e.g. `Spacing.md`, `Color.brandPrimary`).
- `web.ts`: `parseCssTokens(file: SourceFile): CodeToken[]` — custom properties in any rule (qualifiers from selector: `:root`→[], `.dark`/`[data-theme=dark]`→["dark"], media prefers-color-scheme dark→["dark"]); Tailwind v4 `@theme { --color-x: … }` → source 'tailwind-v4-theme'; SCSS `$x: …;` → 'scss-vars'. Use `postcss` (and `postcss-scss` syntax for .scss) — add the dependency if missing.
  `parseTailwindV3Config(file: SourceFile): CodeToken[]` — static Babel AST read of `theme` / `theme.extend` object literals for colors (nested objects flatten `brand.primary` → `brand-primary`), spacing, borderRadius, fontSize, fontFamily, opacity; never execute code.
- `index.ts`: `extractTokens(platform, files): { tokens: CodeToken[]; tokenFiles: TokenFileSummary[]; issues: ParseIssue[] }`.

## src/core/indexer.ts (owned by the integrator — not a workflow module)
`buildPlatformIndex(platform, files, rootLabel): PlatformIndex` composes detect + discovery + tokens.

## src/core/figma
- `url.ts`: `parseFigmaUrl(input: string): { fileKey: string; nodeId?: string; kind: 'design'|'file'|'board'|'proto'|'make' } | null` — handles `/design/:key/…`, `/file/:key`, `/design/:key/branch/:branchKey/…` (use branchKey), `node-id=1-2` → `1:2`, bare 22–128 char keys.
- `rest.ts`: `class FigmaRestError extends Error { status: number; kind: 'auth'|'forbidden'|'not-found'|'rate-limit'|'network'|'server'|'bad-request'; retryAfterSec?: number; planTier?: string }`;
  `createRestClient(opts: { token: string; fetch?: typeof fetch; baseUrl?: string; maxRetries?: number; sleep?: (ms: number) => Promise<void> })` returning
  `{ me(), file(key, { depth?: number }), components(key), componentSets(key), localVariables(key), postVariables(key, body) }` with typed minimal response interfaces exported from `rest.ts`. Header `X-Figma-Token`. 429 → honour `Retry-After` (seconds) up to `maxRetries` (default 2). Expose `X-Figma-Plan-Tier` on errors.
- `summaries.ts`:
  - `summarizeLocalVariables(resp: LocalVariablesResponse): CollectionSummary[]` — includes extension fields (`isExtension`, `parentVariableCollectionId`, `rootVariableCollectionId`, `variableOverrides` count, mode `parentModeId`), sorts parents before their extensions.
  - `inferRole(file: { componentCount: number; componentSetCount: number; collections: readonly CollectionSummary[] }): LibraryRole`.
  - `buildCreateExtensionBody(parent: CollectionSummary, name: string): PostVariablesBody` — `variableCollections: [{ action:'CREATE', id:'tmp_ext', name, parentVariableCollectionId: parent.id, initialModeIdToParentModeIdMapping: { [parentModeId]: 'tmp_mode_<i>' } }]` — NOTE: key = PARENT mode id, value = temp mode id (verified).
  - `findPlatformExtensions(collections, platformNames = ['iOS','Android']): Array<{ parent: CollectionSummary; platform: string; extension?: CollectionSummary }>` — matches extension names containing the platform name (case-insensitive), for every non-extension collection that has ≥2 modes or already has extensions.

## src/core/mapping (many code components → one Figma component, one mode each)
Rules and types: `../docs/multi-source-mapping.md`. Import from `core/mapping`.
- `sources.ts`: `MappingSource`, `componentId(ref)` (name + file), `componentRef`, `componentsOf(source)`, `findComponent(source, ref)`, `nextSourceId(sources, platform)`.
- `suggest.ts`: `suggestMappings(sources)` (one unselected mapping per name; Android layouts before styles), `mergeMappings(existing, sources, known?)` after a re-scan, `withoutSource`, `newMapping`, `newLink`.
- `masters.ts`: `suggestMasters(mappings, figma, sources, opts?)`, `masterCandidates(mapping, figma, sources, opts?)`, `releaseTakenMasters`.
- `modes.ts`: `modeChoiceForName`, `suggestSourceModes` (only on a name match, never one mode for two sources), `defaultModeCollection`, `modeKey`, `sameMode`, `newModeTempId`, `appliedChoice`, `withCreatedModes`.
- `target.ts`: `targetFor(choice, collections, platform): CompareTarget | undefined` — scope is always `this-brand`: a write reaches the link's own mode only.
- `validate.ts`: `validateMapping(mapping, ctx): MappingIssue[]`, `resolveLinks`, `issuesOfLink`.
- `pairs.ts`: `pairsOf(mappings, ctx): ComponentPair[]` — one pair per valid link of a selected mapping, id `<mappingId>/<linkId>`.

## src/core/changeset
- `build.ts`: `buildChangeSet({ catalog, fileName, fileKey?, now, pairs }): { changeSet, conflicts, rejected, rows }`; every pair brings its own `target`. `previewRows(catalog, pairs)` is the same run for the table: pass ALL pairs.
- Rows are grouped by Figma node + field over all pairs, so an unbound property gets one variable. Modes without a code value keep the Figma value.
- A property the Figma layer lacks gets a variable but no binding. Later runs find it by name and update it; they never create a second one.
- Conflicts include kind `appearance`: binding a layer to an existing variable would change what a mode shows although nothing is written there. Its row has effect `changed`; `PlannedRow.was` is the value being replaced.
- `set-value` / `set-override` carry `field: 'opacity'` when the value is a layer opacity, so apply and REST scale it to 0–100.
- Op order: create-extension → create-mode → create-variable → value writes → bind → code syntax.
- `ChangeSet.targets` lists every target. Parsers turn an old file's `target` into `targets: [target]`; the `all-brands` scope and `createExtensionName` exist only for such files.

## src/ui
- `App.tsx`: header, the current screen, and Settings, Help and the update dialog on top of it. `state.step`: 1 Start, 2 Scan, 3 Components, 4 Variables, 5 Updated (and the report preview).
- `state/`: `reducer` with `sources: CodeSource[]`, `mappings`, `modeCollectionId`, `sourceModes`. `settings-restore` puts back everything Settings can change (Cancel).
- Saved setup: `packed.ts` (compressed JSON as text), `savedCode.ts` (copy of a code folder), `savedSetup.ts` (what is kept, checked when read), `setupSaver.ts` (writes one after the other, only what changed). `useSavedSetup` saves, but not while Settings are open or the last setup is being put back; `useRestore` scans the copies and opens the last component. Storage that could not be read is never written over. The folder list is shared by all Figma files, so `mergeSources` only writes what changed here. The connection and library files are kept per Figma file too; the shared keys are the start values for a new file.
- `workflow/useWorkflow.ts`: `useWorkflow(deps?): { builder, variables }`. Call it once, above the screens. Contracts: `workflow/builderTypes.ts` and `workflow/variables/types.ts`.
- `workflow/variables/`: pure modules `rows` (comparison with edits applied), `variants`, `picker` (closest library variables), `edits` (edits → change set), `pending` (catalog with unsaved edits), `attach` (unsaved edits joined to the library as it is now), `values`; plus `useVariablesApi`.
- iOS and Android previews are drawn from scanned values (`lib/specRender.ts`, `SpecPreview`); that code is never run. React components of web folders are run for real (see `src/core/webrender` + `src/sandbox`); when one cannot run, the drawing is shown with the reason (`screens/PictureNotes.tsx`). `screens/PreviewCard.tsx` has four layouts (one mode, side by side, layered, by part). `screens/ChangePreview.tsx` shows before, after and code in the update dialog, from the pure `workflow/variables/changes.ts`.
- `FigmaSpecProp.hugs` marks a measured size of a layer that hugs its content. The drawing (`workflow/variables/drawing.ts`) starts from it and adds only what edited padding and text change. `PreviewSide.unset` and `ModeColumn.notInCode` name values the code does not set: sizes and text styles are drawn as in Figma and must not be shown as code values. Edits without a Figma layer are not drawn.
- Sizes: S below 640 px, M below 1024 px, else L (`hooks/useViewSize.ts`, same limits as `sm:` and `lg:`). Every screen works in all three.
- `dev/`: sample library, code and branches. Never imported by the plugin build. `App.test.tsx` runs the whole flow on them.

## Matrix, inventory, Figma pictures and the detailed report
- `workflow/matrix.ts` `componentMatrix(views, sources, figmaComponents)`: which folders have which component, and what is missing (pure). Shown by `screens/MatrixCard.tsx`.
- `workflow/variables/inventory.ts` `inventoryOf(input): Inventory`: variables used in Figma, values of the code without a variable, variables not found in code; all variants, without unsaved edits (pure). Shown by `screens/InventoryCard.tsx`.
- `ui/render/figmaPictures.tsx` `createFigmaPictures(run)`: exports real Figma components through `figma:render`, one at a time, and keeps them up to a size (`keep.ts`). Over REST only the first mode of a collection can be exported, so other modes are drawn. `RenderResult.bounds` is the drawn area when it differs from the box (shadows).
- `workflow/report/*`: `frames.ts` compares every component first, `useReport` then makes the pictures (`pictures.ts`) of one component at a time and sends its frame in its own `report:place`; `main/report/frames.ts` draws it. Later frames name the page (`options.pageId`) and the earlier ones (`options.placedIds`), which are selected with them; `options.more` marks all but the last, so the report is one undo step. Variables, components and pictures are read from Figma again for every report. `options.currentPage` uses the open page, `options.reusePage` a page with the same name. `simulated` in the answer means that nothing was placed (browser preview).

## src/core/webrender + src/sandbox + src/ui/render (running web components)
- `core/webrender/bundle.ts` `bundleComponent(files, entry): Bundle` collects a component, its imports and style sheets, and compiles them with sucrase. It never runs them. Throws `RenderProblem` with a sentence for the user.
- `ui/render/frame.ts` `runInFrame(job): Promise<SandboxReply>` runs one job in a hidden `<iframe sandbox="allow-scripts">` whose CSP blocks requests; `frame-src 'none'` in `ui.html` stops it from navigating and `sandbox/main.ts` removes WebRTC. Meant for the user's own code, not for hostile code. No eval. User code must never run in the plugin window.
- `sandbox/*` is bundled into a string by `scripts/sandbox-plugin.mjs` (`virtual:c2f-sandbox`). It renders with React, compiles Tailwind, forces the state and answers with SVG pictures. Replies are untrusted: `readReply` checks them, and `bridge.ts` accepts messages only from the windows around the plugin. `ui/screens/columnStatus.ts` is the one place that decides whether a mode matches, using the real height once a picture is ready.
- `ui/render/renderer.ts` runs two frames at a time and keeps pictures per file list and request. `App` gets the runner as the prop `runCode`; without it everything is drawn.
- Only the npm packages in `SANDBOX_PACKAGES` exist in the frame.

## src/main (Figma main thread)
- `code.ts`: entry; `figma.showUI(__html__, { width, height, themeColors: true })`, posts `init`, routes `UiRequest`s to handlers, replies with `response`.
- `router.ts`: `createRouter(handlers: { [K in RequestType]: (payload) => Promise<RequestMap[K]['res']> }): (msg: unknown) => Promise<MainMessage | null>` — validates the message, catches handler errors into `{ ok:false, error }`.
- `handlers/setup.ts`: `setup:get` / `setup:set` for the open file, by `figma.fileKey` or else its name; keeps the last 20 files.
- `handlers/storage.ts`, `handlers/library.ts` (`localSummary()` uses `figma.loadAllPagesAsync()` then `figma.root.findAllWithCriteria({ types: ['COMPONENT','COMPONENT_SET'] })`, counts standalone components (parent not a set) separately; collections via `figma.variables.getLocalVariableCollectionsAsync()` including extension fields when present; `createExtension(parentId, name)` via `collection.extend(name)` and maps errors like "outside of enterprise plan" to a friendly message), `handlers/diagnostics.ts` (see below), `handlers/ui.ts` (resize clamped to UI_SIZE).
- `apply/modeOps.ts`: `createMode(op)` creates the mode and copies every variable's stored value before any other write; if a copy fails, the mode is removed again. Plan limits get a friendly message, and only ops that need the mode are skipped.
- Diagnostics (`runDiagnostics({ includeExtendProbe })`): main-thread `typeof fetch` check; clientStorage round-trip of a 256 KB string (then delete); `figma.fileKey` availability; editorType; plan probe — only if `includeExtendProbe`: create temp collection `__c2f_probe__`, try `.extend('__c2f_probe_ext__')`, record pass/fail, ALWAYS remove both in `finally`. UI-only checks (webkitdirectory, WASM, Worker, max size) are run in the UI, not here.
- Tests mock the `figma` global (write a small fake in `src/main/testing/fakeFigma.ts`).
